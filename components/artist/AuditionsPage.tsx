import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { ArrowLeft, ArrowUpRight, Check, ChevronLeft, ChevronRight, Share2 } from "lucide-react";
import { NextSeo } from "@/components/Seo";
import { playerUrl, thumbnailUrl, viewUrl, AUDITIONS_FOLDER_URL, type Audition } from "@/lib/auditions";
import { track, trackAttrs } from "@/lib/analytics";
import { ARTIST_PHOTOS, CASTING_PROFILE } from "@/lib/data/artist";
import PhotoGallery from "@/components/artist/PhotoGallery";

const SITE_URL = "https://www.techsanket.in";
const PATH = "/artist/auditions";
const TITLE = "Sanket Joshi · Casting profile";
const DESCRIPTION = "Actor Sanket Joshi: about, photos and audition tapes.";

/** Album photos shown in the hero fan (indexes into ARTIST_PHOTOS). */
const FAN = [3, 0, 5];

const TABS = [
  { id: "about", label: "About" },
  { id: "photos", label: "Photos" },
  { id: "tapes", label: "Tapes" },
] as const;
type TabId = (typeof TABS)[number]["id"];
const isTab = (v: unknown): v is TabId => TABS.some((t) => t.id === v);

function About({ onOpen, photos, tapes }: { onOpen: (t: TabId) => void; photos: number; tapes: number }) {
  const portrait = ARTIST_PHOTOS.items[0];
  const p = CASTING_PROFILE;
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,400px)_1fr] lg:items-center lg:gap-16">
      {portrait?.thumbnail && (
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[400px] overflow-hidden rounded-3xl ring-1 ring-[var(--s-line)] shadow-[0_40px_90px_-40px_rgba(255,107,44,0.45)]">
          <Image
            src={portrait.thumbnail}
            alt="Sanket Joshi, portrait"
            fill
            priority
            placeholder="blur"
            sizes="(min-width: 1024px) 400px, 100vw"
            className="object-cover object-top"
          />
        </div>
      )}
      <div>
        <h2 className="poster text-[clamp(2.5rem,7vw,4.5rem)] !leading-[0.9]">{p.headline}</h2>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--s-ink)]/85 sm:text-lg">{p.intro}</p>

        <dl className="mt-7 grid max-w-2xl grid-cols-3 gap-3">
          {p.facts.map((f) => (
            <div key={f.label} className="rounded-2xl border border-[var(--s-line)] bg-[var(--s-card)] px-4 py-3">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--s-muted)]">{f.label}</dt>
              <dd className="mt-1 text-sm font-bold sm:text-base">{f.value}</dd>
            </div>
          ))}
        </dl>

        <h3 className="mt-9 text-xs font-semibold uppercase tracking-[0.3em] text-[var(--s-amber)]">Seen on</h3>
        <ul className="mt-3 max-w-2xl divide-y divide-[var(--s-line)] border-y border-[var(--s-line)]">
          {p.credits.map((c) => (
            <li key={c.what} className="flex items-baseline justify-between gap-4 py-3">
              <span className="font-semibold">{c.what}</span>
              <span className="shrink-0 text-sm text-[var(--s-muted)]">{c.where}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onOpen("photos")}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--s-orange)] px-5 font-bold text-[var(--s-bg)] transition-transform hover:-translate-y-0.5"
          >
            See photos · {photos}
          </button>
          <button
            type="button"
            onClick={() => onOpen("tapes")}
            className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--s-amber)] px-5 font-bold text-[var(--s-amber)] transition-colors hover:bg-[var(--s-amber)] hover:text-[var(--s-bg)]"
          >
            Watch tapes · {tapes}
          </button>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {p.contact.map((c) => (
            <a
              key={c.label}
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              {...trackAttrs(`Auditions: ${c.label}`)}
              className="inline-flex items-center gap-1 text-[var(--s-muted)] underline-offset-4 transition-colors hover:text-[var(--s-ink)] hover:underline"
            >
              {c.label} <ArrowUpRight className="size-3.5" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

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


/**
 * Audition tapes from the Drive folder, in a player with a playlist.
 * `?tape=<Drive file id>` opens that tape directly.
 */
export default function AuditionsPage({ auditions }: { auditions: Audition[] }) {
  // The tape the visitor picked, else the one named in the link (?tape=<Drive id>), else the first.
  const [picked, setPicked] = useState<number | null>(null);
  const router = useRouter();
  const linked = router.isReady ? auditions.findIndex((a) => a.id === router.query.tape) : -1;
  const active = picked ?? Math.max(linked, 0);
  const current = auditions[active];

  // Tab: the visitor's pick, else ?tab=, else Tapes when the link names a tape, else About.
  const [tabPicked, setTabPicked] = useState<TabId | null>(null);
  const tab: TabId =
    tabPicked ?? (isTab(router.query.tab) ? router.query.tab : router.query.tape ? "tapes" : "about");
  const openTab = useCallback((t: TabId) => {
    setTabPicked(t);
    track("Auditions: Open tab", { tab: t });
    const url = new URL(window.location.href);
    if (t === "about") url.searchParams.delete("tab");
    else url.searchParams.set("tab", t);
    if (t !== "tapes") url.searchParams.delete("tape");
    window.history.replaceState(window.history.state, "", url);
    document.getElementById("tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const select = useCallback(
    (i: number) => {
      const next = Math.max(0, Math.min(auditions.length - 1, i));
      setPicked(next);
      track("Auditions: Play tape", { title: auditions[next].title });
      // Shareable link to this tape, by its Drive id so it survives new uploads.
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "tapes");
      if (next === 0) url.searchParams.delete("tape");
      else url.searchParams.set("tape", auditions[next].id);
      window.history.replaceState(window.history.state, "", url);
    },
    [auditions],
  );
  // Arrow keys step through the tapes (not while typing or inside the player).
  useEffect(() => {
    if (tab !== "tapes") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement)?.closest?.("input,textarea")) return;
      // The photo viewer uses the same keys while it is open.
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key === "ArrowRight" && active < auditions.length - 1) select(active + 1);
      if (e.key === "ArrowLeft" && active > 0) select(active - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tab, active, auditions.length, select]);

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
              <a
                href={router.query.root === "1" ? "/artist?root=1" : "/artist/acting"}
                {...trackAttrs("Auditions: Back to acting page")}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--s-line)] bg-black/30 px-4 text-sm font-semibold backdrop-blur transition-colors hover:border-[var(--s-amber)]"
              >
                <ArrowLeft className="size-4" /> Full profile
              </a>
              <CopyLink />
            </div>
            <div className="grid items-end gap-10 lg:grid-cols-[1fr_440px]">
              <div className="pb-2">
                <div className="artist-rise mt-12 flex flex-wrap items-center gap-3 sm:mt-16" style={{ "--i": 1 } as React.CSSProperties}>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--s-amber)]">Casting profile</p>
                  <span className="rotate-[-3deg] rounded-full bg-[var(--s-amber)] px-3 py-1 text-xs font-extrabold text-[var(--s-bg)] shadow-lg">
                    ✦ Open for casting
                  </span>
                </div>
                <h1
                  className="poster artist-rise mt-4 text-[clamp(3.75rem,17vw,8.5rem)] !leading-[0.8] drop-shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
                  style={{ "--i": 2 } as React.CSSProperties}
                >
                  <span className="block">Sanket</span>
                  <span className="block text-[var(--s-orange)]">Joshi</span>
                </h1>
                <p className="artist-rise mt-5 text-sm text-[var(--s-ink)]/75 sm:text-base" style={{ "--i": 3 } as React.CSSProperties}>
                  Actor · Stand-up comedian · Storyteller · Pune
                </p>
              </div>
              {/* A small fan of photos, desktop only */}
              <div className="artist-rise relative hidden h-[360px] lg:block" style={{ "--i": 3 } as React.CSSProperties} aria-hidden>
                {FAN.map((n, k) => {
                  const p = ARTIST_PHOTOS.items[n];
                  if (!p?.thumbnail) return null;
                  const pos = [
                    "left-0 top-10 -rotate-[8deg]",
                    "left-[130px] top-0 z-10 rotate-[1deg]",
                    "left-[260px] top-12 rotate-[9deg]",
                  ][k];
                  return (
                    <div
                      key={p.url}
                      className={"absolute w-[170px] overflow-hidden rounded-2xl border-[5px] border-[#f4ece2] bg-[#f4ece2] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.85)] transition-transform duration-500 hover:z-20 hover:-translate-y-2 hover:rotate-0 " + pos}
                    >
                      <div className="relative aspect-[3/4]">
                        <Image src={p.thumbnail} alt="" fill sizes="170px" className="object-cover object-top" />
                      </div>
                      <p className="px-1 pb-1 pt-1.5 text-center text-[11px] font-bold uppercase tracking-[0.15em] text-[#2a211c]">{p.title}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </header>

        {/* Tabs */}
        <nav id="tabs" className="sticky top-0 z-30 scroll-mt-0 border-b border-[var(--s-line)] bg-[var(--s-bg)]/85 backdrop-blur-md">
          <div className="mx-auto max-w-6xl px-5 py-3">
          <div role="tablist" aria-label="Casting profile" className="inline-flex gap-1 rounded-full border border-[var(--s-line)] bg-white/[0.04] p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
            {TABS.map((t, i) => {
              const count = t.id === "photos" ? ARTIST_PHOTOS.items.length : t.id === "tapes" ? auditions.length : null;
              const on = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  id={`tab-${t.id}`}
                  aria-selected={on}
                  aria-controls={`panel-${t.id}`}
                  onClick={() => openTab(t.id)}
                  className={
                    "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors sm:h-11 sm:px-5 sm:text-base " +
                    (on
                      ? "bg-[var(--s-orange)] text-[var(--s-bg)] shadow-[0_8px_24px_-8px_rgba(255,107,44,0.8)]"
                      : "text-[var(--s-muted)] hover:bg-white/5 hover:text-[var(--s-ink)]")
                  }
                >
                  <span className={"hidden tabular-nums sm:inline " + (on ? "opacity-70" : "text-[var(--s-faint)]")}>{pad(i + 1)}</span>
                  {t.label}
                  {count !== null && count > 0 && (
                    <span className={"rounded-full px-1.5 text-xs tabular-nums " + (on ? "bg-black/15" : "bg-white/10")}>{count}</span>
                  )}
                </button>
              );
            })}
          </div>
          </div>
        </nav>

        <main className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:pt-14">
          <section role="tabpanel" id="panel-about" aria-labelledby="tab-about" hidden={tab !== "about"}>
            <About onOpen={openTab} photos={ARTIST_PHOTOS.items.length} tapes={auditions.length} />
          </section>

          <section role="tabpanel" id="panel-photos" aria-labelledby="tab-photos" hidden={tab !== "photos"}>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--s-amber)]">Looks &amp; expressions</p>
                <h2 className="poster mt-2 text-[clamp(2.25rem,6vw,3.5rem)] !leading-[0.9]">The album</h2>
              </div>
              <p className="text-sm text-[var(--s-muted)]">{ARTIST_PHOTOS.items.length} photos · tap one to see it full screen</p>
            </div>
            <PhotoGallery section={ARTIST_PHOTOS} />
          </section>

          <section role="tabpanel" id="panel-tapes" aria-labelledby="tab-tapes" hidden={tab !== "tapes"}>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--s-amber)]">On camera</p>
                <h2 className="poster mt-2 text-[clamp(2.25rem,6vw,3.5rem)] !leading-[0.9]">Audition tapes</h2>
              </div>
              <p className="text-sm text-[var(--s-muted)]">
                {auditions.length
                  ? `${auditions.length} tape${auditions.length === 1 ? "" : "s"}`
                  : "The tapes are loading. Please check back in a minute."}
                {auditions.length > 1 && <span className="hidden lg:inline"> · use ← → to step through</span>}
              </p>
            </div>
            {current ? (
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
                {/* Mounted only on this tab, so the Drive player loads when it is needed. */}
                {tab === "tapes" && (
                  <Stage audition={current} index={active} total={auditions.length} onStep={(d) => select(active + d)} />
                )}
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
          </section>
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
