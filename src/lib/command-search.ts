// Ranking for the ⌘K command palette. Pure functions with no DOM access, so
// that scripts/command-search.test.mjs can import this file directly.

export type SearchItemType = 'page' | 'post' | 'project' | 'link' | 'action';

export interface SearchItem {
  title: string;
  type: SearchItemType;
  url?: string;
  description?: string;
  tags?: string[];
  /** `YYYY-MM-DD`; breaks score ties, newest first. */
  date?: string;
  /** Searchable, but left out of the list shown for an empty query. */
  searchOnly?: boolean;
  action?: 'copy-email';
  value?: string;
}

type Field = 'title' | 'tags' | 'type' | 'description';

export interface SearchOptions {
  limit: number;
  scores: Record<
    'exact' | 'prefix' | 'wordPrefix' | 'contains' | 'fuzzy',
    number
  >;
  weights: Record<Field, number>;
  fuzzyMinLength: number;
  fuzzyMaxSpread: number;
}

/** Lowercase and strip accents, so "Café" matches "cafe". */
export function normalize(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function tokenize(query: string): string[] {
  return normalize(query)
    .split(/[\s\-_/]+/)
    .filter(Boolean);
}

/** Length of the shortest part of `value` that holds the letters of
 * `token` in order, or Infinity when there is none. */
function fuzzySpan(token: string, value: string): number {
  let best = Infinity;

  for (let start = value.indexOf(token[0]); start !== -1;) {
    let at = start;

    for (let i = 1; i < token.length && at !== -1; i++) {
      at = value.indexOf(token[i], at + 1);
    }

    if (at === -1) break;
    best = Math.min(best, at - start + 1);
    start = value.indexOf(token[0], start + 1);
  }

  return best;
}

function matchScore(
  token: string,
  value: string,
  options: SearchOptions,
): number {
  const { scores } = options;

  if (value === token) return scores.exact;
  if (value.startsWith(token)) return scores.prefix;
  if (value.split(/[^a-z0-9]+/).some((word) => word.startsWith(token)))
    return scores.wordPrefix;
  if (value.includes(token)) return scores.contains;
  if (token.length < options.fuzzyMinLength) return 0;

  const span = fuzzySpan(token, value);

  return span <= token.length * options.fuzzyMaxSpread
    ? (scores.fuzzy * token.length) / span
    : 0;
}

function fieldValues(item: SearchItem): Record<Field, string[]> {
  return {
    title: [normalize(item.title)],
    tags: (item.tags ?? []).map(normalize),
    type: [item.type],
    description: item.description ? [normalize(item.description)] : [],
  };
}

/** Sum of each token's best weighted field match; 0 when any token has
 * no match, so every word of the query must match somewhere. */
function scoreItem(
  item: SearchItem,
  tokens: string[],
  options: SearchOptions,
): number {
  const fields = Object.entries(fieldValues(item)) as [Field, string[]][];
  let total = 0;

  for (const token of tokens) {
    let best = 0;

    for (const [field, values] of fields) {
      for (const value of values) {
        best = Math.max(
          best,
          matchScore(token, value, options) * options.weights[field],
        );
      }
    }

    if (best === 0) return 0;
    total += best;
  }

  return total;
}

/** Items that match every query token, best first, then newest first. */
export function searchItems(
  items: SearchItem[],
  query: string,
  options: SearchOptions,
): SearchItem[] {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];

  return items
    .map((item) => ({ item, score: scoreItem(item, tokens, options) }))
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        (b.item.date ?? '').localeCompare(a.item.date ?? ''),
    )
    .slice(0, options.limit)
    .map(({ item }) => item);
}
