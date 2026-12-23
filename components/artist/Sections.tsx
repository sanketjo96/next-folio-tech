import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Code, Play, Ticket } from "lucide-react";
import type { ArtistItem, ArtistReel, ArtistSection } from "@/lib/data/artist";
import { youtubeInfo } from "@/lib/data/artist";
import { seenAttrs, track, trackAttrs } from "@/lib/analytics";
import BookingForm from "./BookingForm";
import PhotoGallery from "./PhotoGallery";

/** Devanagari titles get the Marathi font. */
const isMarathi = (text: string) => /[ऀ-ॿ]/.test(text);

type SectionProps = { section: ArtistSection; index: number };
type PlayableProps = SectionProps & { onPlay: (item: ArtistItem) => void };

/* ----------------------------------------------------------------- Shell */

function SectionHeader({ section, index, aside }: SectionProps & { aside?: React.ReactNode }) {
  return (
    <div className="mb-6 flex items-end gap-4 sm:mb-8 sm:gap-6">
      <span className="poster outline-num shrink-0 select-none text-[clamp(3.25rem,11vw,6rem)] !leading-[0.78]" aria-hidden>
        {String(index).padStart(2, "0")}
      </span>
      <div className="min-w-0 flex-1">
        {section.kicker && (
          <p className="truncate text-xs font-semibold uppercase tracking-[0.28em] text-[var(--s-amber)]">
            {section.kicker}
          </p>
        )}
        <h2
          className={
            "poster mt-1.5 text-[clamp(2.2rem,8vw,3.75rem)] " +
            (isMarathi(section.title) ? "marathi !leading-[1.15] font-extrabold" : "")
          }
        >
          {section.title}
        </h2>
      </div>
      {aside}
    </div>
  );
}

/** Every section: anchor target, scroll-in reveal, analytics and header. */
function SectionShell({
  section,
  index,
  aside,
  children,
}: SectionProps & { aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={section.id} className="artist-reveal scroll-mt-24" {...seenAttrs(`Artist: ${section.short}`)}>
      <SectionHeader section={section} index={index} aside={aside} />
      {children}
    </section>
  );
}

/* ------------------------------------------------------------ Thumbnails */

/**
 * One look for every thumbnail, whatever the channel's branding: slightly
 * muted with a warm tint, full colour on hover.
 */
function Thumb({
  src,
  sizes,
  className = "",
  children,
}: {
  src?: ArtistItem["thumbnail"];
  sizes: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <span className={"relative block overflow-hidden bg-[var(--s-bg-2)] " + className}>
      {src && (
        <Image
          src={src}
          alt=""
          fill
          sizes={sizes}
          className="object-cover brightness-[0.85] saturate-[0.8] transition duration-500 group-hover:scale-[1.05] group-hover:brightness-100 group-hover:saturate-100"
        />
      )}
      <span
        className="absolute inset-0 bg-[var(--s-orange)] opacity-25 mix-blend-soft-light transition-opacity duration-500 group-hover:opacity-0"
        aria-hidden
      />
      {children}
    </span>
  );
}

function PlayChip({ className = "" }: { className?: string }) {
  return (
    <span
      className={
        "grid place-items-center rounded-full bg-[var(--s-orange)] text-[var(--s-bg)] shadow-lg transition-transform group-hover:scale-110 " +
        className
      }
      aria-hidden
    >
      <Play className="ml-0.5 size-[40%] fill-current" />
    </span>
  );
}

/** YouTube links open the in-page player; anything else opens in a new tab. */
function Playable({
  item,
  section,
  onPlay,
  className,
  children,
}: {
  item: ArtistItem;
  section: ArtistSection;
  onPlay: (item: ArtistItem) => void;
  className: string;
  children: React.ReactNode;
}) {
  const tracking = trackAttrs(`Watch: ${item.title}`, { section: section.short });
  return youtubeInfo(item.url) ? (
    <button type="button" onClick={() => onPlay(item)} className={className} {...tracking}>
      {children}
    </button>
  ) : (
    <a href={item.url} target="_blank" rel="noopener noreferrer" className={className} {...tracking}>
      {children}
    </a>
  );
}

function ItemText({ item, size = "base" }: { item: ArtistItem; size?: "base" | "lg" }) {
  return (
    <>
      <span
        className={
          "line-clamp-2 block font-bold leading-snug " +
          (size === "lg" ? "text-[17px] sm:text-lg " : "text-[15px] sm:text-[17px] ") +
          (isMarathi(item.title) ? "marathi" : "")
        }
      >
        {item.title}
      </span>
      {item.subtitle && (
        <span className="mt-0.5 block truncate text-[13px] text-[var(--s-muted)] sm:mt-1 sm:text-sm">{item.subtitle}</span>
      )}
    </>
  );
}

/**
 * Phones: a full-width row (thumbnail left, title right), like a link-in-bio
 * list. Wider screens: a thumbnail card.
 */
function VideoCard({ item, section, onPlay }: { item: ArtistItem; section: ArtistSection; onPlay: (item: ArtistItem) => void }) {
  return (
    <Playable
      item={item}
      section={section}
      onPlay={onPlay}
      className="group flex w-full items-center gap-3.5 rounded-2xl bg-[var(--s-card)] p-2.5 pr-4 text-left ring-1 ring-[var(--s-line)] transition-colors hover:ring-[rgba(255,200,97,0.5)] active:scale-[0.99] sm:block sm:bg-transparent sm:p-0 sm:ring-0"
    >
      <Thumb
        src={item.thumbnail}
        sizes="(min-width: 640px) 360px, 128px"
        className="aspect-video w-32 shrink-0 rounded-xl sm:w-full sm:rounded-2xl sm:ring-1 sm:ring-[var(--s-line)]"
      >
        <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <PlayChip className="absolute bottom-1.5 left-1.5 size-7 sm:bottom-3 sm:left-3 sm:size-11" />
      </Thumb>
      <span className="min-w-0 flex-1 sm:mt-3 sm:block">
        <ItemText item={item} />
      </span>
      <ArrowUpRight className="size-4 shrink-0 text-[var(--s-faint)] sm:hidden" />
    </Playable>
  );
}

/* ---------------------------------------------------------------- Feature */

/**
 * Vertical show reel. Phones: below the feature card, capped so it never
 * fills the whole screen. Wider screens: in a phone frame beside the card.
 * `preload="none"` so only the poster loads until the visitor taps play.
 */
function ShowReel({ reel, section }: { reel: ArtistReel; section: ArtistSection }) {
  return (
    <div className="mx-auto w-[min(100%,calc(62svh*9/16))] sm:w-[300px]">
      <div className="relative sm:rounded-[2.75rem] sm:bg-neutral-950 sm:p-2.5 sm:shadow-[0_30px_80px_-20px_rgba(255,107,44,0.45)] sm:ring-1 sm:ring-white/15">
        <span
          className="absolute left-1/2 top-4 z-10 hidden h-5 w-20 -translate-x-1/2 rounded-full bg-black sm:block"
          aria-hidden
        />
        <video
          className="block aspect-[9/16] w-full rounded-3xl bg-black object-cover ring-1 ring-[var(--s-line)] sm:rounded-[2.1rem] sm:ring-0"
          src={reel.src}
          poster={reel.poster}
          controls
          playsInline
          preload="none"
          aria-label={reel.title}
          onPlay={() => track(`Watch: ${reel.title}`, { section: section.short, place: "Show reel" })}
        />
      </div>
      <p className="mt-3 text-center text-xs font-semibold uppercase tracking-[0.25em] text-[var(--s-faint)]">
        {reel.title}
      </p>
    </div>
  );
}

export function FeatureSection({ section, index }: SectionProps) {
  const item = section.items[0];
  return (
    <SectionShell section={section} index={index}>
      <div
        className={"flex flex-col gap-8" + (section.reel ? " lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8" : "")}
        data-pausable
      >
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          {...trackAttrs(`Watch: ${item.title}`, { section: section.short, place: "ZEE5" })}
          className="group relative block overflow-hidden rounded-3xl bg-[var(--s-card)] ring-1 ring-[var(--s-line)]"
        >
          <div className={"relative aspect-[4/5] sm:aspect-video" + (section.reel ? " lg:aspect-auto lg:h-full" : "")}>
            {item.thumbnail && (
              <Image
                src={item.thumbnail}
                alt={item.title}
                fill
                sizes="(min-width: 1152px) 800px, 100vw"
                className="object-cover object-[50%_30%] transition-transform duration-700 group-hover:scale-[1.04]"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--s-bg)] via-[rgba(13,10,9,0.4)] to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-10">
              <p className="text-sm font-semibold text-[var(--s-amber)]">{item.subtitle}</p>
              <p className="poster mt-2 max-w-2xl text-[clamp(2.6rem,9vw,5.5rem)]">{item.title}</p>
              <div className="mt-6 flex items-center gap-3">
                <span className="play-ring grid size-14 shrink-0 place-items-center rounded-full bg-[var(--s-orange)] text-[var(--s-bg)] transition-transform group-hover:scale-110">
                  <Play className="ml-0.5 size-5 fill-current" />
                </span>
                <span className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--s-ink)] px-5 text-sm font-bold text-[var(--s-bg)] transition-colors group-hover:bg-[var(--s-amber)]">
                  Watch on ZEE5 <ArrowUpRight className="size-4" />
                </span>
              </div>
            </div>
          </div>
        </a>
        {section.reel && <ShowReel reel={section.reel} section={section} />}
      </div>
    </SectionShell>
  );
}

/* ----------------------------------------------------------------- Videos */

export function VideoSection({ section, index, onPlay }: PlayableProps) {
  const cols = section.items.length >= 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2";
  return (
    <SectionShell section={section} index={index}>
      <ul className={"flex flex-col gap-3 sm:grid sm:gap-x-4 sm:gap-y-8 " + cols}>
        {section.items.map((item) => (
          <li key={item.url}>
            <VideoCard item={item} section={section} onPlay={onPlay} />
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}

/* ------------------------------------------------------------------- Rail */

/** A swipeable row of larger cards, with arrow buttons on wider screens. */
export function RailSection({ section, index, onPlay }: PlayableProps) {
  const rail = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const update = () =>
      setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const scrollBy = (dir: 1 | -1) => {
    const el = rail.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const arrow =
    "grid size-11 place-items-center rounded-full border border-[var(--s-line)] transition-colors hover:border-[var(--s-amber)] hover:text-[var(--s-amber)] disabled:pointer-events-none disabled:opacity-30";
  const arrows = (
    <div className="hidden shrink-0 gap-2 pb-1 sm:flex">
      <button type="button" className={arrow} onClick={() => scrollBy(-1)} disabled={edges.start} aria-label="Scroll back">
        <ChevronLeft className="size-5" />
      </button>
      <button type="button" className={arrow} onClick={() => scrollBy(1)} disabled={edges.end} aria-label="Scroll forward">
        <ChevronRight className="size-5" />
      </button>
    </div>
  );

  return (
    <SectionShell section={section} index={index} aside={arrows}>
      <ul ref={rail} className={
          "reel -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 " +
          // Fade the right edge only while there is more to scroll to.
          (edges.end ? "" : "sm:[mask-image:linear-gradient(90deg,#000_88%,transparent)]")
        }>
        {section.items.map((item) => (
          <li key={item.url} className="w-[80%] shrink-0 snap-start sm:w-[calc(50%-0.5rem)] lg:w-[42%]">
            <Playable item={item} section={section} onPlay={onPlay} className="group block w-full text-left">
              <Thumb
                src={item.thumbnail}
                sizes="(min-width: 1024px) 480px, (min-width: 640px) 50vw, 80vw"
                className="aspect-video rounded-2xl ring-1 ring-[var(--s-line)] transition-shadow group-hover:ring-[rgba(255,200,97,0.5)]"
              >
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <PlayChip className="absolute bottom-3 left-3 size-11 sm:size-12" />
              </Thumb>
              <span className="mt-3 block">
                <ItemText item={item} size="lg" />
              </span>
            </Playable>
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}

/* ------------------------------------------------------------------ Bento */

/** First item large, the rest beside it (stacked on phones). */
export function BentoSection({ section, index, onPlay }: PlayableProps) {
  const [lead, ...rest] = section.items;
  return (
    <SectionShell section={section} index={index}>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-x-4 sm:gap-y-8 lg:grid-cols-3 lg:gap-y-6">
        <li className="sm:col-span-2 lg:row-span-2">
          <Playable
            item={lead}
            section={section}
            onPlay={onPlay}
            className="group block h-full w-full overflow-hidden rounded-3xl text-left ring-1 ring-[var(--s-line)] transition-shadow hover:ring-[rgba(255,200,97,0.5)]"
          >
            <Thumb
              src={lead.thumbnail}
              sizes="(min-width: 1024px) 760px, 100vw"
              className="aspect-video h-full lg:aspect-auto lg:min-h-[360px]"
            >
              <span className="absolute inset-0 bg-gradient-to-t from-[var(--s-bg)] via-[rgba(13,10,9,0.3)] to-transparent" />
              <span className="absolute inset-x-0 bottom-0 flex items-end gap-4 p-5 sm:p-7">
                <PlayChip className="size-12 shrink-0 sm:size-14" />
                <span className="min-w-0">
                  {lead.subtitle && (
                    <span className="block text-sm font-semibold text-[var(--s-amber)]">{lead.subtitle}</span>
                  )}
                  <span className="poster mt-1 block text-[clamp(2rem,6vw,3.5rem)]">{lead.title}</span>
                </span>
              </span>
            </Thumb>
          </Playable>
        </li>
        {rest.map((item) => (
          <li key={item.url}>
            <VideoCard item={item} section={section} onPlay={onPlay} />
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}

/* ------------------------------------------------------------------ Audio */

/** Fixed, decorative waveform heights (no randomness, so SSR matches). */
const WAVE = Array.from({ length: 56 }, (_, i) => 0.2 + 0.8 * Math.abs(Math.sin(i * 0.62) * Math.cos(i * 0.21)));

const isSoundCloud = (url: string) => /^https:\/\/(www\.)?soundcloud\.com\//.test(url);

/** A SoundCloud track, playable in the page, with a link to the artist profile. */
function SoundCloudCard({ item }: { item: ArtistItem }) {
  const profile = new URL(item.url).origin + "/" + new URL(item.url).pathname.split("/")[1];
  const embed =
    "https://w.soundcloud.com/player/?url=" +
    encodeURIComponent(item.url) +
    "&color=%23ff6b2c&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true";
  return (
    <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-[var(--s-card)] to-[var(--s-bg-2)] ring-1 ring-[var(--s-line)]" data-pausable>
      <div className="flex flex-wrap items-end justify-between gap-4 p-4 sm:p-5">
        <div className="min-w-0">
          <span className="eq flex h-6 items-end gap-1" aria-hidden>
            <span className="h-full" />
            <span className="h-full" />
            <span className="h-full" />
            <span className="h-full" />
            <span className="h-full" />
          </span>
          <p className={"poster mt-3 text-[clamp(1.9rem,6vw,3rem)] " + (isMarathi(item.title) ? "marathi" : "")}>{item.title}</p>
          {item.subtitle && <p className="mt-2 text-sm text-[var(--s-muted)]">{item.subtitle}</p>}
        </div>
        <a
          href={profile}
          target="_blank"
          rel="noopener noreferrer"
          {...trackAttrs("Open: SoundCloud profile", { section: "Audio" })}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--s-amber)] px-5 text-sm font-bold text-[var(--s-bg)] transition-transform hover:-translate-y-0.5"
        >
          More on SoundCloud <ArrowUpRight className="size-4" />
        </a>
      </div>
      <iframe
        className="block h-[240px] w-full sm:h-[300px]"
        src={embed}
        title={`${item.title} on SoundCloud`}
        allow="autoplay; encrypted-media"
        loading="lazy"
      />
    </div>
  );
}

export function AudioSection({ section, index }: SectionProps) {
  return (
    <SectionShell section={section} index={index}>
      <ul className="grid gap-4">
        {section.items.map((item) => (
          <li key={item.url}>
            {isSoundCloud(item.url) ? (
              <SoundCloudCard item={item} />
            ) : (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              {...trackAttrs(`Listen: ${item.title}`, { section: section.short })}
              className="group grid items-center gap-5 overflow-hidden rounded-3xl bg-gradient-to-r from-[var(--s-card)] to-[var(--s-bg-2)] p-4 ring-1 ring-[var(--s-line)] transition-colors hover:ring-[rgba(255,200,97,0.5)] sm:grid-cols-[auto_1fr] sm:p-5 lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] lg:gap-8"
              data-pausable
            >
              <span className="flex items-center gap-5 sm:contents">
                {item.thumbnail && (
                  <span className="relative size-28 shrink-0 overflow-hidden rounded-2xl shadow-[0_12px_30px_-8px_rgba(0,0,0,0.8)] sm:size-40">
                    <Image src={item.thumbnail} alt="" fill sizes="160px" className="object-cover" />
                  </span>
                )}
                <span className="min-w-0">
                  <span className="eq flex h-6 items-end gap-1" aria-hidden>
                    <span className="h-full" />
                    <span className="h-full" />
                    <span className="h-full" />
                    <span className="h-full" />
                    <span className="h-full" />
                  </span>
                  <span className="poster mt-3 block text-[clamp(1.9rem,6vw,3rem)]">{item.title}</span>
                  <span className="mt-2 block text-sm text-[var(--s-muted)]">{item.subtitle}</span>
                </span>
              </span>
              <span className="hidden flex-col gap-5 lg:flex">
                <span className="flex h-20 items-center gap-[3px]" aria-hidden>
                  {WAVE.map((h, i) => (
                    <span
                      key={i}
                      className="w-full rounded-full bg-[rgba(255,200,97,0.35)] transition-colors group-hover:bg-[rgba(255,200,97,0.7)]"
                      style={{ height: `${Math.round(h * 100)}%` }}
                    />
                  ))}
                </span>
                <span className="inline-flex h-11 w-fit items-center gap-2 self-end rounded-full bg-[var(--s-amber)] px-5 text-sm font-bold text-[var(--s-bg)] transition-transform group-hover:-translate-y-0.5">
                  <Play className="size-4 fill-current" /> Listen on Google Play
                </span>
              </span>
            </a>
            )}
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}

/* ---------------------------------------------------------------- Gallery */

export function GallerySection({ section, index }: SectionProps) {
  return (
    <SectionShell section={section} index={index}>
      <PhotoGallery section={section} />
    </SectionShell>
  );
}

/* ------------------------------------------------------------------ Links */

export function LinksSection({ section, index }: SectionProps) {
  const booking = section.items.find((i) => i.icon === "mail");
  const others = section.items.filter((i) => i !== booking);
  const cols = others.length === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2";
  // An odd item out spans the row on two-column screens instead of sitting alone.
  const lastSpan = others.length % 2 === 1 ? (others.length === 3 ? "sm:col-span-2 lg:col-span-1" : "sm:col-span-2") : "";

  return (
    <SectionShell section={section} index={index}>
      {booking && (
        <div className="ticket relative grid gap-8 overflow-hidden rounded-3xl bg-[var(--s-amber)] px-6 py-8 text-[var(--s-bg)] sm:px-10 sm:py-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <span className="pointer-events-none absolute inset-y-6 left-[40%] hidden border-l-2 border-dashed border-[rgba(13,10,9,0.25)] lg:block" />
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em]">
              <Ticket className="size-4" /> Admit one
            </p>
            <h3 className="poster mt-3 text-[clamp(2.8rem,10vw,5rem)]">Book the show</h3>
            <p className="mt-2 max-w-sm text-[15px] font-medium opacity-75">
              Stand-up sets, corporate shows, hosting, brand collabs. Tell me the basics and I&apos;ll get back to you.
            </p>
          </div>
          <BookingForm />
        </div>
      )}
      <ul className={"mt-4 grid grid-cols-1 gap-3 " + cols}>
        {others.map((item, i) => {
          const content = (
            <>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/5 text-[var(--s-amber)]">
                {item.icon === "code" ? (
                  <Code className="size-5" />
                ) : item.icon === "ticket" ? (
                  <Ticket className="size-5" />
                ) : (
                  <ArrowUpRight className="size-5" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{item.title}</span>
                {item.subtitle && <span className="block truncate text-sm text-[var(--s-muted)]">{item.subtitle}</span>}
              </span>
              <ArrowUpRight className="size-4 text-[var(--s-faint)] transition-colors group-hover:text-[var(--s-ink)]" />
            </>
          );
          const cls =
            "group flex h-full items-center gap-4 rounded-2xl bg-[var(--s-card)] p-4 ring-1 ring-[var(--s-line)] transition-colors hover:ring-[rgba(255,200,97,0.5)]";
          return (
            <li key={item.url} className={i === others.length - 1 ? lastSpan : undefined}>
              {item.internal ? (
                // Full page load: "/" must leave the standalone artist shell.
                // eslint-disable-next-line @next/next/no-html-link-for-pages
                <a href={item.url} className={cls} {...trackAttrs(`Open: ${item.title}`, { section: section.short })}>
                  {content}
                </a>
              ) : (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cls}
                  {...trackAttrs(`Open: ${item.title}`, { section: section.short })}
                >
                  {content}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </SectionShell>
  );
}
