// Run after pnpm build: the index test reads the index embedded in dist/index.html.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { searchItems } from '../src/lib/command-search.ts';

const options = {
  limit: 8,
  scores: { exact: 100, prefix: 80, wordPrefix: 60, contains: 40, fuzzy: 20 },
  weights: { title: 3, tags: 2, type: 1.5, description: 1 },
  fuzzyMinLength: 2,
  fuzzyMaxSpread: 3,
};

const items = [
  {
    title: 'Writing With MDX Components',
    type: 'post',
    description: 'Code, lists, images, and one visual.',
    date: '2025-01-01',
  },
  {
    title: 'Getting Started',
    type: 'post',
    description: 'Edit the data file, then add writing.',
    date: '2025-06-01',
  },
  { title: 'Blog', type: 'page', url: '/blog' },
];

const titles = (query) =>
  searchItems(items, query, options).map((item) => item.title);

test('ranks title word prefixes first, needs every word, tolerates typos', () => {
  assert.deepEqual(titles('mdx comp'), ['Writing With MDX Components']);
  assert.equal(titles('writing')[0], 'Writing With MDX Components');
  assert.deepEqual(titles('writing zzz'), []);
  assert.deepEqual(titles('geting startd'), ['Getting Started']);
});

test('the embedded index lists every visible post and no hidden or draft post', () => {
  const html = readFileSync('dist/index.html', 'utf8');
  const json = html.match(
    /<script id="cmdk-data" type="application\/json">([\s\S]*?)<\/script>/,
  )?.[1];
  assert.ok(json, 'the palette index is embedded in the page');
  const index = JSON.parse(json);
  const indexed = new Set(index.map((item) => item.url));

  for (const file of readdirSync('src/content/blog')) {
    const source = readFileSync(`src/content/blog/${file}`, 'utf8');
    const url = `/blog/${file.replace(/\.mdx?$/, '')}`;
    const visible = !/^(hidden|draft): true/m.test(source);

    assert.equal(indexed.has(url), visible, url);
  }
});
