import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const home = new URL('../dist/index.html', import.meta.url);

test('page navigation animates forward or back by depth, or by history', async () => {
  const html = await readFile(home, 'utf8');
  const script = html.match(
    /<script data-page-direction[^>]*>([\s\S]*?)<\/script>/,
  )[1];

  const direction = (from, to, navigationType = 'push') => {
    const types = new Set();
    const entry = ([path, index]) => ({ url: `https://x.test${path}`, index });

    const window = {
      navigation: {
        activation: { from: entry(from), entry: entry(to), navigationType },
      },
      addEventListener: (_, reveal) => reveal({ viewTransition: { types } }),
    };

    runInNewContext(script, { window, URL });

    return [...types].join();
  };

  assert.equal(direction(['/', 0], ['/blog', 1]), 'forward');
  assert.equal(direction(['/blog/a', 1], ['/blog/b', 2]), 'forward');
  assert.equal(direction(['/blog/a', 1], ['/blog', 2]), 'back');

  // Browser Back after a "Back to blogs" click returns to the deeper page.
  assert.equal(direction(['/blog', 2], ['/blog/a', 1], 'traverse'), 'back');
});
