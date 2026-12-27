// The data side of the homepage token graph (src/components/TokenUsage.astro).
// Days are YYYY-MM-DD strings and all day math is in UTC, so no day moves.

export interface Usage {
  updatedAt: string;
  timezone: string;
  // The last 30 days, as in the graph.
  total: number;
  agents: [string, number][];
  days: Map<string, number>;
}

export interface Day {
  date: string;
  tokens: number;
  level: number;
}

const LEVELS = 4;

export function utcDate(date: string) {
  return new Date(`${date}T00:00:00Z`);
}

/** The calendar date of an instant in a time zone. Throws on an unknown zone. */
export function dateInZone(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instant);
  const part = (type: string) => parts.find((p) => p.type === type)!.value;

  return `${part('year')}-${part('month')}-${part('day')}`;
}

function isDate(date: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(utcDate(date).valueOf()) &&
    utcDate(date).toISOString().startsWith(date)
  );
}

function count(value: unknown) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new Error('token graph: bad token count');
  }

  return value;
}

function entries(value: unknown) {
  if (!value || typeof value !== 'object') {
    throw new Error('token graph: missing object');
  }

  return Object.entries(value).map(
    ([key, tokens]) => [key, count(tokens)] as [string, number],
  );
}

/** Checks a whatclankers.dev user response. Throws on a bad one. */
export function parseUsage(body: unknown): Usage {
  const { updatedAt, timezone, last30Days, days } = (body ?? {}) as Record<
    string,
    unknown
  >;
  const { total, agents } = (last30Days ?? {}) as Record<string, unknown>;

  if (typeof updatedAt !== 'string' || Number.isNaN(Date.parse(updatedAt))) {
    throw new Error('token graph: bad updatedAt');
  }

  if (typeof timezone !== 'string') {
    throw new Error('token graph: no timezone');
  }

  dateInZone(new Date(), timezone);

  const dayEntries = entries(days);

  if (!dayEntries.every(([date]) => isDate(date))) {
    throw new Error('token graph: bad day');
  }

  return {
    updatedAt,
    timezone,
    total: count(total),
    agents: entries(agents),
    days: new Map(dayEntries.sort(([a], [b]) => a.localeCompare(b))),
  };
}

/**
 * The last `length` days up to and including today, oldest first. Levels 1 to 4
 * are the quartiles, by rank, of the days with tokens.
 */
export function buildGraph(
  days: Map<string, number>,
  today: string,
  length: number,
): Day[] {
  const dates = Array.from({ length }, (_, index) => {
    const date = utcDate(today);
    date.setUTCDate(date.getUTCDate() - (length - 1 - index));

    return date.toISOString().slice(0, 10);
  });

  const ranked = dates
    .map((date) => days.get(date) ?? 0)
    .filter((tokens) => tokens > 0)
    .sort((a, b) => a - b);

  return dates.map((date) => {
    const tokens = days.get(date) ?? 0;
    // Equal values share the rank of the last one, so they share a level.
    const level = tokens
      ? Math.ceil((LEVELS * (ranked.lastIndexOf(tokens) + 1)) / ranked.length)
      : 0;

    return { date, tokens, level };
  });
}

/** "just now", "8 minutes ago", "3 hours ago", "2 days ago". */
export function relativeTime(updatedAt: string, now: number, locale: string) {
  const minutes = Math.floor((now - Date.parse(updatedAt)) / 60_000);

  if (minutes < 1) return 'just now';

  const format = new Intl.RelativeTimeFormat(locale);

  if (minutes < 60) return format.format(-minutes, 'minute');

  if (minutes < 1440) return format.format(-Math.floor(minutes / 60), 'hour');

  return format.format(-Math.floor(minutes / 1440), 'day');
}
