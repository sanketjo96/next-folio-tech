/**
 * Upcoming shows for /artist, read from a Google Sheet so they can be updated
 * without a deploy ("techsanket.in – Upcoming shows" in Drive, shared as
 * "anyone with the link can view"). The pages re-read it every few minutes
 * through ISR (see `SHOWS_REVALIDATE`).
 *
 * Sheet columns (matched by header text, so their order can change):
 *   Show | Type | Date (YYYY-MM-DD) | Time | Venue | City | Booking link | Show on site (Y/N)
 */

const SHEET_ID = "1SdRTGjganl2H0RyK0l6OTQtvlQuQplpjki2ASmUMeS4";
const SHEET_GID = "40227444";
export const SHOWS_CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${SHEET_GID}`;

/** Seconds between re-reads of the sheet. */
export const SHOWS_REVALIDATE = 600;

/** At most this many shows are listed. */
const MAX_SHOWS = 6;

export type Show = {
  title: string;
  type: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  time: string;
  venue: string;
  city: string;
  url: string;
};

/** Minimal RFC 4180 CSV parser (quoted fields, escaped quotes, CRLF). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        quoted = false;
      } else {
        field += c;
      }
    } else if (c === '"') {
      quoted = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += c;
    }
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

/** Today's date (YYYY-MM-DD) in India, where the shows are. */
export function todayInIndia(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
}

const COLUMNS: Record<keyof Show | "visible", string> = {
  title: "show",
  type: "type",
  date: "date",
  time: "time",
  venue: "venue",
  city: "city",
  url: "booking",
  visible: "show on site",
};

/**
 * Turns the sheet's rows into upcoming shows: today or later, not hidden
 * ("N" in the last column), with an https booking link; soonest first.
 */
export function showsFromCsv(text: string, today: string): Show[] {
  const [header, ...rows] = parseCsv(text);
  if (!header) return [];
  const heads = header.map((h) => h.trim().toLowerCase());
  // "show on site" also starts with "show", so match it first and exclude it.
  const visibleCol = heads.findIndex((h) => h.startsWith(COLUMNS.visible));
  const col = (key: keyof Show) =>
    heads.findIndex((h, i) => i !== visibleCol && h.startsWith(COLUMNS[key]));
  const idx = {
    title: col("title"),
    type: col("type"),
    date: col("date"),
    time: col("time"),
    venue: col("venue"),
    city: col("city"),
    url: col("url"),
  };
  const cell = (row: string[], i: number) => (i >= 0 ? (row[i] ?? "").trim() : "");

  return rows
    .filter((row) => !/^(n|no|false)$/i.test(cell(row, visibleCol)))
    .map(
      (row): Show => ({
        title: cell(row, idx.title),
        type: cell(row, idx.type),
        date: cell(row, idx.date),
        time: cell(row, idx.time),
        venue: cell(row, idx.venue),
        city: cell(row, idx.city),
        url: cell(row, idx.url),
      }),
    )
    .filter((s) => s.title && /^\d{4}-\d{2}-\d{2}$/.test(s.date) && s.date >= today && isHttpsUrl(s.url))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, MAX_SHOWS);
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Upcoming shows from the sheet. Never throws: if the sheet can't be read the
 * section simply doesn't render, and the next revalidation tries again.
 */
export async function fetchUpcomingShows(): Promise<Show[]> {
  try {
    const res = await fetch(SHOWS_CSV_URL, { signal: AbortSignal.timeout(5000) });
    if (!res.ok || !res.headers.get("content-type")?.includes("text/csv")) {
      throw new Error(`Shows sheet: HTTP ${res.status} ${res.headers.get("content-type")}`);
    }
    return showsFromCsv(await res.text(), todayInIndia());
  } catch (e) {
    console.error(e);
    return [];
  }
}

/** Formats a YYYY-MM-DD show date (no time-zone shift), e.g. "Thu, 3 Dec". */
export function formatShowDate(
  date: string,
  options: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" },
): string {
  return new Intl.DateTimeFormat("en-IN", { ...options, timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
}
