import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';
import sharp from 'sharp';
import { readMeta, renderOgImage } from './og-images.mjs';

const dist = new URL('../dist/', import.meta.url);

test('metadata escaping and long titles render safely at 1200×630', async () => {
  assert.equal(
    readMeta(
      '<meta property="og:title" content="AI &amp; &lt;systems&gt; &quot;notes&quot; &#39;test&#39;">',
      'og:title',
    ),
    'AI & <systems> "notes" \'test\'',
  );
  assert.equal(
    readMeta(
      '<meta name="description" content="Literal &amp;amp;">',
      'description',
    ),
    'Literal &amp;',
  );
  assert.throws(() => readMeta('', 'og:image'), /Missing og:image/);
  const image = await renderOgImage({
    title: 'Long title with <markup>, "quotes", AI & systems — '.repeat(3),
    description:
      'Literal <span> &amp; text, apostrophes, and descriptions. '.repeat(6),
    name: 'Your Name',
    canonical: 'https://example.com/blog/Long-Title',
  });
  const { width, height, format } = await sharp(image).metadata();
  assert.deepEqual(
    { width, height, format },
    { width: 1200, height: 630, format: 'png' },
  );
});

test('every built HTML page has a distinct local OG image and matching Twitter metadata', async () => {
  const files = await readdir(dist, { recursive: true });
  const pages = files.filter((file) => file.endsWith('.html'));
  assert.ok(pages.length > 0, 'Run pnpm build first');
  const paths = new Set();
  const hashes = new Set();
  for (const page of pages) {
    const html = await readFile(new URL(page, dist), 'utf8');
    const url = new URL(readMeta(html, 'og:image'));
    assert.equal(url.origin, new URL(readMeta(html, 'og:url')).origin, page);
    assert.ok(url.pathname.startsWith('/og/'), page);
    assert.equal(readMeta(html, 'twitter:image'), url.href, page);
    assert.equal(readMeta(html, 'og:image:width'), '1200', page);
    assert.equal(readMeta(html, 'og:image:height'), '630', page);
    assert.equal(readMeta(html, 'og:image:type'), 'image/png', page);
    const image = await readFile(new URL(`.${url.pathname}`, dist));
    if (page === 'index.html') {
      const source = await readFile(
        new URL('../public/og.png', import.meta.url),
      );
      const hash = createHash('sha256').update(source).digest('hex');
      assert.equal(url.pathname, `/og/home-${hash}.png`);
      assert.deepEqual(image, source, 'Homepage must use the committed image');
    }
    const { width, height, format } = await sharp(image).metadata();
    assert.deepEqual(
      { width, height, format },
      { width: 1200, height: 630, format: 'png' },
      page,
    );
    if (url.pathname.startsWith('/og/blog/')) {
      const scripts = [
        ...html.matchAll(
          /<script type="application\/ld\+json">(.*?)<\/script>/gs,
        ),
      ];
      const article = scripts
        .map((match) => JSON.parse(match[1]))
        .find((data) => data['@type'] === 'BlogPosting');
      assert.equal(article?.image, url.href, page);
    }
    paths.add(url.pathname);
    hashes.add(createHash('sha256').update(image).digest('hex'));
  }
  assert.equal(paths.size, pages.length);
  assert.equal(hashes.size, pages.length);
});
