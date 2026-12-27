import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

// Sharp's bundled font stack falls back silently for the site's WOFF fonts.
const serifFont = fileURLToPath(
  new URL('../src/assets/fonts/bree-serif.ttf', import.meta.url),
);
const sansFont = fileURLToPath(
  new URL('../src/assets/fonts/inter.ttf', import.meta.url),
);

const entities = {
  amp: '&',
  quot: '"',
  apos: "'",
  '#39': "'",
  lt: '<',
  gt: '>',
};

export function readMeta(html, key) {
  // Reads only the meta tag shape that BaseLayout writes.
  const value = html.match(
    new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`),
  )?.[1];
  if (value === undefined) throw new Error(`Missing ${key} metadata`);
  return value.replace(
    /&(amp|quot|apos|#39|lt|gt);/g,
    (_, entity) => entities[entity],
  );
}

function escapeMarkup(value) {
  return value.replace(
    /[&<>]/g,
    (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[character],
  );
}

async function textLayer(
  text,
  { serif = false, size, width, height, color = '#252525' },
) {
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}">${escapeMarkup(text)}</span>`,
      font: `${serif ? 'Bree Serif' : 'Inter'} ${size}`,
      fontfile: serif ? serifFont : sansFont,
      width,
      wrap: 'word-char',
      rgba: true,
      dpi: 72,
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  if (info.height <= height) return { data, height: info.height };
  const fitted = await sharp(data)
    .resize({ height })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { data: fitted.data, height: fitted.info.height };
}

export async function renderOgImage({ title, description, name, canonical }) {
  const url = new URL(canonical);
  const section = url.pathname.split('/').filter(Boolean)[0];
  const label = section === 'blog' ? 'writing' : section || 'portfolio';
  const suffix = ` | ${name}`;
  const heading = title.endsWith(suffix)
    ? title.slice(0, -suffix.length)
    : title.replace(' | ', '\n');
  const titleLayer = await textLayer(heading, {
    serif: true,
    size: 68,
    width: 1040,
    height: 210,
  });
  const descriptionLayer = await textLayer(description, {
    size: 25,
    width: 940,
    height: 94,
    color: '#666666',
  });
  const labelLayer = await textLayer(label.toUpperCase(), {
    size: 18,
    width: 700,
    height: 24,
    color: '#666666',
  });
  const nameLayer = await textLayer(name, { size: 21, width: 600, height: 28 });
  const hostLayer = await textLayer(url.host, {
    size: 21,
    width: 200,
    height: 28,
    color: '#666666',
  });
  const canvas =
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M24 0H0V24" fill="none" stroke="#e9e7e2" stroke-width="0.5"/>
      </pattern>
    </defs>
    <rect width="1200" height="630" fill="#faf9f6"/>
    <rect x="940" y="32" width="228" height="88" fill="url(#grid)"/>
    <rect x="32" y="32" width="1136" height="566" fill="none" stroke="#d8d6d0"/>
    <path d="M80 120H1120 M80 530H1120" stroke="#d8d6d0"/>
    <path d="M992 94c-35-30 15-40 30-21s-25 45-13 10c11-26 34-19 53-8l39 10m-13-13 13 13-18 5"
      fill="none" stroke="#77746e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`);
  return sharp(canvas)
    .composite([
      { input: labelLayer.data, left: 80, top: 78 },
      { input: titleLayer.data, left: 80, top: 163 },
      {
        input: descriptionLayer.data,
        left: 80,
        top: 163 + titleLayer.height + 34,
      },
      { input: nameLayer.data, left: 80, top: 555 },
      { input: hostLayer.data, left: 920, top: 555 },
    ])
    .png()
    .toBuffer();
}

export default {
  name: 'og-images',
  hooks: {
    'astro:build:done': async ({ dir, logger }) => {
      const files = await readdir(dir, { recursive: true });
      const pages = files.filter((file) => file.endsWith('.html'));
      for (const page of pages) {
        const html = await readFile(new URL(page, dir), 'utf8');
        const imagePath = new URL(readMeta(html, 'og:image')).pathname;
        if (!imagePath.startsWith('/og/'))
          throw new Error(`Expected generated OG image for ${page}`);
        const output = new URL(`.${imagePath}`, dir);
        const image =
          page === 'index.html'
            ? await readFile(new URL('og.png', dir))
            : await renderOgImage({
                title: readMeta(html, 'og:title'),
                description: readMeta(html, 'og:description'),
                name: readMeta(html, 'og:site_name'),
                canonical: readMeta(html, 'og:url'),
              });
        await mkdir(dirname(fileURLToPath(output)), { recursive: true });
        await writeFile(output, image);
      }
      logger.info(`Wrote ${pages.length} Open Graph images (1200×630 PNG).`);
    },
  },
};
