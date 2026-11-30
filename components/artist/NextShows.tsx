import { ArrowUpRight, MapPin } from "lucide-react";
import { formatShowDate, type Show } from "@/lib/shows";
import { seenAttrs, trackAttrs } from "@/lib/analytics";

/** Devanagari titles get the Marathi font. */
const isMarathi = (text: string) => /[ऀ-ॿ]/.test(text);

function ShowCard({ show }: { show: Show }) {
  const place = [show.venue, show.city].filter(Boolean).join(", ");
  return (
    <a
      href={show.url}
      target="_blank"
      rel="noopener noreferrer"
      {...trackAttrs(`Book: ${show.title}`, { date: show.date, place: "Next shows" })}
      className="group flex h-full items-stretch overflow-hidden rounded-2xl bg-[var(--s-card)] ring-1 ring-[var(--s-line)] transition hover:-translate-y-0.5 hover:ring-[var(--s-amber)]/60"
    >
      {/* Date stub */}
      <span className="relative flex w-24 shrink-0 flex-col items-center justify-center bg-[var(--s-amber)] px-2 py-4 text-[var(--s-bg)] sm:w-28">
        <span className="text-xs font-extrabold uppercase tracking-[0.2em]">
          {formatShowDate(show.date, { month: "short" })}
        </span>
        <span className="poster text-6xl !leading-none">{formatShowDate(show.date, { day: "numeric" })}</span>
        <span className="text-xs font-bold uppercase tracking-[0.15em] opacity-70">
          {formatShowDate(show.date, { weekday: "short" })}
        </span>
        {/* Perforation */}
        <span className="absolute inset-y-3 -right-px border-r-2 border-dashed border-[var(--s-card)]" aria-hidden />
      </span>

      <span className="flex min-w-0 flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
        <span className="min-w-0">
          {show.type && (
            <span className="block text-xs font-semibold uppercase tracking-[0.25em] text-[var(--s-amber)]">
              {show.type}
            </span>
          )}
          <span
            className={
              "mt-1 block text-[clamp(1.6rem,6vw,2.1rem)] " +
              (isMarathi(show.title) ? "marathi font-extrabold leading-tight" : "poster")
            }
          >
            {show.title}
          </span>
          {(show.time || place) && (
            <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--s-muted)]">
              {show.time && <span>{show.time}</span>}
              {show.time && place && <span aria-hidden>·</span>}
              {place && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" aria-hidden />
                  {place}
                </span>
              )}
            </span>
          )}
        </span>
        <span className="inline-flex h-10 w-fit items-center gap-1.5 rounded-full bg-[var(--s-orange)] px-4 text-sm font-bold text-[var(--s-bg)] transition-colors group-hover:bg-[var(--s-amber)]">
          Book tickets <ArrowUpRight className="size-4" />
        </span>
      </span>
    </a>
  );
}

/**
 * Upcoming shows with booking links, read from the Google Sheet (lib/shows.ts).
 * Renders nothing when there are none.
 */
export default function NextShows({ shows }: { shows: Show[] }) {
  if (!shows.length) return null;
  const cols =
    shows.length === 1 ? "lg:max-w-2xl" : shows.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section
      id="shows"
      aria-labelledby="shows-title"
      className="artist-reveal scroll-mt-24"
      {...seenAttrs("Artist: Next shows")}
    >
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-[var(--s-amber)]">
        <span className="size-2 animate-pulse rounded-full bg-red-500" aria-hidden />
        Tickets on sale
      </p>
      <h2 id="shows-title" className="poster mt-1.5 text-[clamp(2.2rem,8vw,3.75rem)]">
        Next shows
      </h2>
      <ul className={"mt-6 grid gap-3 sm:gap-4 " + cols}>
        {shows.map((show) => (
          <li key={`${show.date}-${show.url}`}>
            <ShowCard show={show} />
          </li>
        ))}
      </ul>
    </section>
  );
}
