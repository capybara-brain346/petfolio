import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildGraph,
  dateInZone,
  parseUsage,
  relativeTime,
} from '../src/lib/token-graph.ts';

test('takes today from the response time zone', () => {
  const instant = new Date('2026-12-25T20:00:00Z');

  assert.equal(dateInZone(instant, 'Asia/Tokyo'), '2026-12-26');
  assert.equal(dateInZone(instant, 'America/New_York'), '2026-12-25');
  assert.equal(
    relativeTime('2026-12-25T19:52:00Z', instant.valueOf(), 'en-US'),
    '8 minutes ago',
  );
});

test('ends the window today, across a month, and fills missing days', () => {
  const cells = buildGraph(new Map([['2026-12-01', 5]]), '2026-12-02', 4);

  assert.deepEqual(
    cells.map(({ date, tokens }) => [date, tokens]),
    [
      ['2026-11-29', 0],
      ['2026-11-30', 0],
      ['2026-12-01', 5],
      ['2026-12-02', 0],
    ],
  );
});

test('gives quartile levels by rank, with one level for equal values', () => {
  const levels = (values) => {
    const days = new Map(values.map((v, i) => [`2026-12-${21 + i}`, v]));
    const today = `2026-12-${20 + values.length}`;
    const cells = buildGraph(days, today, values.length);

    return cells.map((cell) => cell.level);
  };

  assert.deepEqual(levels([0, 1, 2, 3, 1000]), [0, 1, 2, 3, 4]);
  assert.deepEqual(levels([7, 7, 7, 9]), [3, 3, 3, 4]);
});

test('throws on a bad response', () => {
  const body = {
    updatedAt: '2026-12-26T02:57:10Z',
    timezone: 'Asia/Tokyo',
    last30Days: { total: 1, agents: { pi: 1 } },
    allTime: { total: 9, agents: { pi: 9 } },
    days: { '2026-12-26': 1 },
  };

  assert.equal(parseUsage(body).total, 1);
  assert.deepEqual(parseUsage(body).agents, [['pi', 1]]);

  for (const bad of [
    undefined,
    { ...body, updatedAt: 'soon' },
    { ...body, timezone: 'Mars/Base' },
    { ...body, last30Days: undefined },
    { ...body, last30Days: { total: 1, agents: { pi: { input: 1 } } } },
    { ...body, days: { '2026-02-30': 1 } },
    { ...body, days: { '2026-12-26': -1 } },
  ]) {
    assert.throws(() => parseUsage(bad));
  }
});
