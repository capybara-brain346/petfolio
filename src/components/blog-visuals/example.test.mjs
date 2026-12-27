// Run after pnpm build: node --test src/components/blog-visuals/example.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const slug = 'writing-with-mdx';

test('the example explainer renders with a caption and a text summary', () => {
  const html = readFileSync(`dist/blog/${slug}.html`, 'utf8');
  const [markup] =
    html.match(/<figure\b[^>]*data-viz="commit"[\s\S]*?<\/figure>/) ?? [];

  assert.ok(markup, 'the visual is on the page');
  assert.match(markup, /<figcaption\b/);
  assert.match(markup, /class="sr-only"[^>]*>[^<]{20,}/);
});

test('the Markdown version keeps the prose and drops the visual', () => {
  const markdown = readFileSync(`dist/blog/${slug}.md`, 'utf8');

  assert.doesNotMatch(markdown, /^import /m);
  assert.doesNotMatch(markdown, /^<CommitMessage/m);
  assert.match(markdown, /## An animated visual/);
});
