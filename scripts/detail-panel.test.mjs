import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const home = new URL('../dist/index.html', import.meta.url);

// A row whose template is missing opens nothing and reports no error.
test('every homepage detail row has its panel template', async () => {
  const html = await readFile(home, 'utf8');
  const rows = [...html.matchAll(/data-detail="([^"]+)"/g)].map(([, id]) => id);
  const templates = new Set(
    [...html.matchAll(/<template id="([^"]+)"/g)].map(([, id]) => id),
  );

  assert.ok(rows.length > 0, 'no detail rows on the homepage');

  for (const id of rows) {
    assert.ok(templates.has(id), `no <template id="${id}">`);
  }
});
