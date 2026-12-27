import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';

const dist = new URL('../dist/', import.meta.url);

// Title stickers: <h1 ...>Title<span ... data-sticker="id">.
const titleSticker =
  /<h1\b[^>]*>\s*([^<]+?)\s*<span\b[^>]*\bdata-sticker="([^"]+)"/g;

// Every page title has its own animal, and none repeats a homepage cat.
// A project shows one title on its page and in the homepage panel; blog
// posts share one sticker by design, so their pages are skipped.
test('each page title sticker belongs to one page', async () => {
  const files = (await readdir(dist, { recursive: true })).filter(
    (file) => file.endsWith('.html') && !/^blog[\\/]/.test(file),
  );
  const owners = new Map();

  const claim = (id, owner, file) => {
    const previous = owners.get(id);

    assert.ok(
      !previous || previous === owner,
      `sticker "${id}" is on "${previous}" and "${owner}" (${file})`,
    );
    owners.set(id, owner);
  };

  for (const file of files) {
    const html = await readFile(new URL(file, dist), 'utf8');

    for (const [, title, id] of html.matchAll(titleSticker)) {
      claim(id, title, file);
    }
  }

  const home = await readFile(new URL('index.html', dist), 'utf8');
  const header = home.match(/<header class="home-head[\s\S]*?<\/header>/)[0];

  for (const [, id] of header.matchAll(/data-sticker="([^"]+)"/g)) {
    claim(id, 'homepage header', 'index.html');
  }

  assert.ok(owners.size > 0, 'no stickers found in dist');
});
