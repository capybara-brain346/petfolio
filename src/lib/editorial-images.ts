import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

const editorialImages = import.meta.glob<ImageMetadata>(
  '../assets/blog/**/*.{png,jpg,jpeg,webp,avif,svg}',
  { eager: true, import: 'default' },
);

const sourcePrefix = '../assets/blog/';
const publicPrefix = '/images/blog/';

const imagesByPublicPath = Object.fromEntries(
  Object.entries(editorialImages).map(([path, image]) => [
    `${publicPrefix}${path.slice(sourcePrefix.length)}`,
    image,
  ]),
) as Record<string, ImageMetadata>;

/** Resolve the stable content path to an Astro asset at build time. */
export function getEditorialImage(
  source: string | undefined,
): ImageMetadata | undefined {
  return source ? imagesByPublicPath[source] : undefined;
}

/** Point plain-text content exports at the same optimized assets as HTML. */
export async function rewriteEditorialImageSources(
  markdown: string,
): Promise<string> {
  const sources = Object.keys(imagesByPublicPath).filter((source) =>
    markdown.includes(source),
  );
  const replacements = await Promise.all(
    sources.map(async (source) => {
      const image = imagesByPublicPath[source];
      const optimized = await getImage({
        src: image,
        width: Math.min(
          image.width,
          import.meta.env.PUBLIC_EDITORIAL_IMAGE_MAX_WIDTH,
        ),
        format: image.format === 'svg' ? 'svg' : 'webp',
        quality:
          image.format === 'svg'
            ? undefined
            : import.meta.env.PUBLIC_BLOG_IMAGE_QUALITY,
      });
      return [source, optimized.src] as const;
    }),
  );

  return replacements.reduce(
    (result, [source, optimizedSource]) =>
      result.replaceAll(source, optimizedSource),
    markdown,
  );
}
