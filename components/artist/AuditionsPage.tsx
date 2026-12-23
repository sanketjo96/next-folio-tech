import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { ArrowLeft, ArrowUpRight, Check, ChevronLeft, ChevronRight, Share2 } from "lucide-react";
import { NextSeo } from "@/components/Seo";
import { SoundCloud } from "@/components/icons/BrandIcons";
import { SOUNDCLOUD } from "@/lib/data/artist";
import { playerUrl, thumbnailUrl, viewUrl, AUDITIONS_FOLDER_URL, type Audition } from "@/lib/auditions";
import { track, trackAttrs } from "@/lib/analytics";

const SITE_URL = "https://www.techsanket.in";
const PATH = "/artist/auditions";
const TITLE = "Sanket Joshi · Audition tapes";
const DESCRIPTION = "Audition tapes from actor Sanket Joshi, with his latest music.";

const pad = (n: number) => String(n).padStart(2, "0");
const isVertical = (a: Audition) => a.aspect < 1;

function CopyLink() {
  const [copied, setCopied] = useState(false);
  const onClick = async () => {
    const url = SITE_URL + PATH;
    try {
      if (navigator.share) {
        await navigator.share({ title: TITLE, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
      track("Auditions: Share page");
    } catch {
      // Share sheet dismissed or clipboard blocked.
    }
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--s-line)] bg-black/30 px-4 text-sm font-semibold backdrop-blur transition-colors hover:border-[var(--s-amber)]"
    >
      {copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
      {copied ? "Link copied" : "Share"}
    </button>
  );
}

/**
 * The stage: Drive's player in a frame sized to the clip (vertical phone
 * takes stay phone-shaped), with the clip's own colours glowing behind it.
 */
function Stage({ audition, index, total, onStep }: { audition: Audition; index: number; total: number; onStep: (d: 1 | -1) => void }) {
  const vertical = isVertical(audition);
  const arrow =
    "grid size-11 place-items-center rounded-full border border-[var(--s-line)] transition-colors hover:border-[var(--s-amber)] hover:text-[var(--s-amber)] disabled:pointer-events-none disabled:opacity-30";
  return (
    <div>
      <div className="relative isolate overflow-hidden rounded-3xl bg-black/60 p-3 ring-1 ring-[var(--s-line)] sm:p-6">
        {/* Ambient glow from the clip's still frame. */}
        <div className="absolute inset-0 -z-10" aria-hidden>
          <Image
            key={audition.id}
            src={thumbnailUrl(audition.id, 400)}
            alt=""
            fill
            sizes="400px"
            className="scale-125 object-cover opacity-45 blur-3xl saturate-150"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(13,10,9,0.85))]" />
        </div>
        <div
          className="relative mx-auto overflow-hidden rounded-2xl bg-black shadow-[0_30px_120px_-20px_rgba(255,107,44,0.45)] ring-1 ring-white/10"
          style={{
            aspectRatio: String(audition.aspect),
            // Phone takes: as tall as the screen allows, never wider than the frame.
            width: vertical ? `min(100%, calc(72svh * ${audition.aspect}))` : "100%",
          }}
        >
          <iframe
            key={audition.id}
            className="absolute inset-0 size-full"
            src={playerUrl(audition.id)}
            title={audition.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
      </div>

      <div className="mt-5 flex items-start gap-4">
        <span className="poster outline-num shrink-0 select-none text-[clamp(2.75rem,8vw,4rem)] !leading-[0.8]" aria-hidden>
          {pad(index + 1)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--s-amber)]">
            Now playing · <span className="whitespace-nowrap">{pad(index + 1)} / {pad(total)}</span>
          </p>
          <h2 className="poster mt-1.5 text-[clamp(1.9rem,6vw,3rem)]">{audition.title}</h2>
          {audition.subtitle && <p className="mt-1 text-sm text-[var(--s-muted)]">{audition.subtitle}</p>}
          <a
            href={viewUrl(audition.id)}
            target="_blank"
            rel="noopener noreferrer"
            {...trackAttrs(`Auditions: Open in Drive: ${audition.title}`)}
            className="mt-3 inline-flex items-center gap-1.5 text-sm text-[var(--s-muted)] transition-colors hover:text-[var(--s-ink)]"
          >
            Open in Google Drive <ArrowUpRight className="size-4" />
          </a>
        </div>
        {total > 1 && (
          <div className="flex shrink-0 gap-2">
            <button type="button" className={arrow} onClick={() => onStep(-1)} disabled={index === 0} aria-label="Previous tape">
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" className={arrow} onClick={() => onStep(1)} disabled={index === total - 1} aria-label="Next tape">
              <ChevronRight className="size-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Playlist({ auditions, active, onSelect }: { auditions: Audition[]; active: number; onSelect: (i: number) => void }) {
  return (
    <aside aria-label="Audition tapes">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-[var(--s-faint)]">
        All tapes · {auditions.length}
      </p>
      <ol className="flex flex-col gap-2.5">
        {auditions.map((a, i) => {
          const current = i === active;
          return (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-current={current ? "true" : undefined}
                className={
                  "group flex w-full items-center gap-3.5 rounded-2xl p-2.5 pr-4 text-left ring-1 transition-colors " +
                  (current
                    ? "bg-[var(--s-card)] ring-[rgba(255,200,97,0.55)]"
                    : "ring-[var(--s-line)] hover:bg-[var(--s-card)] hover:ring-[rgba(255,200,97,0.35)]")
                }
              >
                <span className="relative block aspect-video w-28 shrink-0 overflow-hidden rounded-xl bg-[var(--s-bg-2)]">
                  <Image
                    src={thumbnailUrl(a.id, 480)}
                    alt=""
                    fill
                    sizes="112px"
                    className={
                      (isVertical(a) ? "object-contain" : "object-cover") +
                      " transition duration-500 " +
                      (current ? "" : "brightness-[0.8] saturate-[0.8] group-hover:brightness-100 group-hover:saturate-100")
                    }
                  />
                  {current && (
                    <span className="eq absolute bottom-1.5 left-1.5 flex h-4 items-end gap-0.5" aria-hidden>
                      <span className="h-full" />
                      <span className="h-full" />
                      <span className="h-full" />
                    </span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">{a.title}</span>
                  <span className="mt-0.5 block truncate text-[13px] text-[var(--s-muted)]">
                    {[a.subtitle, isVertical(a) ? "Vertical" : "Landscape"].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <span className="poster text-lg text-[var(--s-faint)]">{pad(i + 1)}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

function Music() {
  const embed =
    "https://w.soundcloud.com/player/?url=" +
    encodeURIComponent(`https://api.soundcloud.com/tracks/${SOUNDCLOUD.latest.trackId}`) +
    "&color=%23ff6b2c&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true";
  return (
    <section id="music" className="scroll-mt-24">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--s-amber)]">Also composing</p>
          <h2 className="poster mt-1.5 text-[clamp(2.2rem,8vw,3.75rem)]">Latest track</h2>
        </div>
        <a
          href={SOUNDCLOUD.profile}
          target="_blank"
          rel="noopener noreferrer"
          {...trackAttrs("Auditions: SoundCloud profile")}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--s-orange)] px-5 text-sm font-bold text-[var(--s-bg)] transition-transform hover:-translate-y-0.5"
        >
          <SoundCloud className="size-4" /> More on SoundCloud
        </a>
      </div>
      <div className="overflow-hidden rounded-3xl bg-[var(--s-card)] ring-1 ring-[var(--s-line)]">
        <iframe
          className="block h-[300px] w-full sm:h-[360px]"
          src={embed}
          title={`${SOUNDCLOUD.latest.title} by ${SOUNDCLOUD.handle} on SoundCloud`}
          allow="autoplay; encrypted-media"
          loading="lazy"
        />
      </div>
      <p className="mt-3 text-sm text-[var(--s-muted)]">
        <a href={SOUNDCLOUD.latest.url} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--s-ink)]">
          &ldquo;{SOUNDCLOUD.latest.title}&rdquo;
        </a>{" "}
        by {SOUNDCLOUD.handle}
      </p>
    </section>
  );
}

/**
 * Audition tapes from the Drive folder, in a player with a playlist, plus the
 * latest track. `?tape=<Drive file id>` opens that tape directly.
 */
export default function AuditionsPage({ auditions }: { auditions: Audition[] }) {
  // The tape the visitor picked, else the one named in the link (?tape=<Drive id>), else the first.
  const [picked, setPicked] = useState<number | null>(null);
  const router = useRouter();
  const linked = router.isReady ? auditions.findIndex((a) => a.id === router.query.tape) : -1;
  const active = picked ?? Math.max(linked, 0);
  const current = auditions[active];

  const select = useCallback(
    (i: number) => {
      const next = Math.max(0, Math.min(auditions.length - 1, i));
      setPicked(next);
      track("Auditions: Play tape", { title: auditions[next].title });
      // Shareable link to this tape, by its Drive id so it survives new uploads.
      const url = new URL(window.location.href);
      if (next === 0) url.searchParams.delete("tape");
      else url.searchParams.set("tape", auditions[next].id);
      window.history.replaceState(window.history.state, "", url);
    },
    [auditions],
  );
  // Arrow keys step through the tapes (not while typing or inside the player).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement)?.closest?.("input,textarea")) return;
      if (e.key === "ArrowRight" && active < auditions.length - 1) select(active + 1);
      if (e.key === "ArrowLeft" && active > 0) select(active - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, auditions.length, select]);

  return (
    <>
      <NextSeo
        title={TITLE}
        description={DESCRIPTION}
        canonical={SITE_URL + PATH}
        // Shared by link with casting directors; kept out of search results.
        noindex
        nofollow
        openGraph={{
          url: SITE_URL + PATH,
          title: TITLE,
          description: DESCRIPTION,
          images: [{ url: `${SITE_URL}/artist/og-acting.jpg`, width: 1200, height: 630, alt: "Sanket Joshi, actor", type: "image/jpeg" }],
        }}
        twitter={{ cardType: "summary_large_image" }}
      />

      <div className="artist min-h-[100svh]">
        <header className="stage stage-grain relative">
          <div className="relative z-10 mx-auto max-w-6xl px-5 pb-10 pt-5 sm:pb-14">
            <div className="artist-rise flex items-center justify-between">
              {/* Full page load: the acting page has its own data. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/artist/acting"
                {...trackAttrs("Auditions: Back to acting page")}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--s-line)] bg-black/30 px-4 text-sm font-semibold backdrop-blur transition-colors hover:border-[var(--s-amber)]"
              >
                <ArrowLeft className="size-4" /> Full profile
              </a>
              <CopyLink />
            </div>
            <p className="artist-rise mt-12 text-xs font-semibold uppercase tracking-[0.3em] text-[var(--s-amber)] sm:mt-16" style={{ "--i": 1 } as React.CSSProperties}>
              Sanket Joshi · Actor
            </p>
            <h1
              className="poster artist-rise mt-3 text-[clamp(3.75rem,17vw,8rem)] !leading-[0.8] drop-shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
              style={{ "--i": 2 } as React.CSSProperties}
            >
              Audition <span className="text-[var(--s-orange)]">tapes</span>
            </h1>
            <p className="artist-rise mt-5 max-w-xl text-sm text-[var(--s-ink)]/80 sm:text-base" style={{ "--i": 3 } as React.CSSProperties}>
              {auditions.length
                ? `${auditions.length} tape${auditions.length === 1 ? "" : "s"}. Pick one from the list`
                : "The tapes are loading. Please check back in a minute."}
              {auditions.length > 1 && <span className="hidden lg:inline">, or use ← → to step through</span>}
              {auditions.length ? "." : ""}
            </p>
          </div>
        </header>

        <main className="mx-auto flex max-w-6xl flex-col gap-20 px-5 pb-16 pt-6 sm:gap-28">
          {current ? (
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
              <Stage audition={current} index={active} total={auditions.length} onStep={(d) => select(active + d)} />
              {auditions.length > 1 && <Playlist auditions={auditions} active={active} onSelect={select} />}
            </div>
          ) : (
            <a
              href={AUDITIONS_FOLDER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--s-line)] px-5 py-3 font-semibold hover:border-[var(--s-amber)]"
            >
              Watch them on Google Drive <ArrowUpRight className="size-4" />
            </a>
          )}
          <Music />
        </main>

        <footer className="border-t border-[var(--s-line)]">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-5 py-10 text-center sm:flex-row sm:justify-between sm:text-left">
            <p className="poster text-3xl">
              Cast <span className="text-[var(--s-orange)]">Sanket</span>
            </p>
            <p className="text-sm text-[var(--s-faint)]">© {new Date().getFullYear()} Sanket Joshi</p>
          </div>
        </footer>
      </div>
    </>
  );
}
