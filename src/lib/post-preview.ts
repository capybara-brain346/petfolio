// The first paragraph of a post's Markdown, as HTML for its homepage
// preview. Only inline marks are kept: bold, italic, and code. Links keep
// their text, so the preview has one way out: its call to action.

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// A block that is prose, not a heading, rule, list, quote, image, table,
// code fence, MDX import, or component.
const isProse = (block: string) =>
  !/^(#|---|[-*+] |\d+\. |>|!\[|\||```|import |export |<)/.test(block);

export function firstParagraphHtml(markdown: string): string {
  const block = markdown
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .find((part) => part && isProse(part));

  if (!block) return '';

  return escapeHtml(block.replace(/\s*\n\s*/g, ' '))
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}
