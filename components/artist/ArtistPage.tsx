import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { NextSeo } from "@/components/Seo";
import type { ArtistItem, ArtistProfile, ArtistSection } from "@/lib/data/artist";
import StageHero from "@/components/artist/StageHero";
import NextShows from "@/components/artist/NextShows";
import type { Show } from "@/lib/shows";
import VideoPlayer from "@/components/artist/VideoPlayer";
import {
  AudioSection,
  BentoSection,
  FeatureSection,
  GallerySection,
  LinksSection,
  RailSection,
  VideoSection,
} from "@/components/artist/Sections";
import JsonLd from "@/components/JsonLd";
import { seenAttrs, trackAttrs } from "@/lib/analytics";
import { artistJsonLd } from "@/lib/seo";

const SITE_URL = "https://www.techsanket.in";

// useLayoutEffect warns during SSR; the menu pill only matters in the browser.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function Marquee({ profile }: { profile: ArtistProfile }) {
  const words = [...profile.marquee, ...profile.marquee];
  return (
    <div
      className="relative z-10 -mt-6 -rotate-[1.5deg] overflow-hidden border-y-2 border-[var(--s-bg)] bg-[var(--s-orange)] py-3 text-[var(--s-bg)] shadow-[0_20px_50px_-20px_rgba(255,107,44,0.6)]"
      data-pausable
    >
      <div className="marquee" aria-hidden>
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {words.map((w, i) => (
              <span key={`${copy}-${i}`} className="poster flex items-center text-2xl sm:text-3xl">
                <span className="px-5">{w}</span>
                <span className="text-lg">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <p className="sr-only">{profile.marquee.join(", ")}</p>
    </div>
  );
}

/** Quiet credibility line: where the work has appeared. */
function Credits({ profile }: { profile: ArtistProfile }) {
  return (
    <p className="mx-auto mt-9 flex max-w-6xl flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-5 text-[11px] font-semibold uppercase tracking-[0.16em] sm:gap-x-3 sm:tracking-[0.25em] text-[var(--s-muted)] sm:mt-11 sm:text-xs">
      <span className="basis-full text-center text-[var(--s-faint)] sm:basis-auto">Featured on</span>
      {profile.credits.map((c, i) => (
        <React.Fragment key={c}>
          {i > 0 && (
            <span className="text-[var(--s-orange)]" aria-hidden>
              ✦
            </span>
          )}
          <span>{c}</span>
        </React.Fragment>
      ))}
    </p>
  );
}

/**
 * Sticky section menu. Highlights the section being read with a sliding pill;
 * once it sticks to the top it also shows an "SJ" home mark and a booking button.
 */
type NavItem = { id: string; short: string };

function JumpBar({ profile, items }: { profile: ArtistProfile; items: NavItem[] }) {
  const [active, setActive] = useState<string | null>(null);
  const [stuck, setStuck] = useState(false);
  const [pill, setPill] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  // Stuck: the sentinel just above the bar has scrolled past the top.
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Scroll spy: the section crossing a band just above the middle of the screen.
  useEffect(() => {
    const els = items.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  const placePill = useCallback(() => {
    const ul = list.current;
    const link = active ? ul?.querySelector<HTMLElement>(`a[href="#${active}"]`) : null;
    if (!ul || !link) return setPill(null);
    setPill({ left: link.offsetLeft, top: link.offsetTop, width: link.offsetWidth, height: link.offsetHeight });
    // Keep the active item in view on narrow screens (horizontal only).
    ul.scrollTo({ left: link.offsetLeft - ul.clientWidth / 2 + link.offsetWidth / 2, behavior: "smooth" });
  }, [active]);

  useIsoLayoutEffect(() => {
    placePill();
    window.addEventListener("resize", placePill);
    document.fonts?.ready.then(placePill);
    return () => window.removeEventListener("resize", placePill);
  }, [placePill]);

  const reveal = stuck
    ? "max-w-40 opacity-100"
    : "pointer-events-none max-w-0 opacity-0";

  return (
    <>
      <div ref={sentinel} aria-hidden />
      <nav
        aria-label="Sections"
        className={
          "sticky top-0 z-30 mt-6 border-y transition-colors duration-300 sm:mt-8 " +
          (stuck ? "border-[var(--s-line)] bg-[rgba(13,10,9,0.85)] backdrop-blur-md" : "border-transparent")
        }
      >
        <div className="mx-auto flex max-w-6xl items-center px-5">
          <a
            href="#top"
            aria-label="Back to top"
            tabIndex={stuck ? 0 : -1}
            aria-hidden={!stuck}
            className={"poster shrink-0 overflow-hidden text-2xl text-[var(--s-orange)] transition-all duration-300 " + reveal}
          >
            <span className="block pr-4">SJ</span>
          </a>
          <ul ref={list} className="reel relative flex min-w-0 flex-1 gap-1 overflow-x-auto py-2.5">
            {pill && (
              <span
                className="absolute rounded-full bg-white/10 ring-1 ring-white/10 transition-all duration-300 ease-out"
                style={pill}
                aria-hidden
              />
            )}
            {items.map((s) => (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  aria-current={active === s.id ? "true" : undefined}
                  {...trackAttrs(`Artist menu: ${s.short}`)}
                  className={
                    "block rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors hover:text-[var(--s-ink)] " +
                    (active === s.id ? "text-[var(--s-ink)]" : "text-[var(--s-muted)]")
                  }
                >
                  {s.short}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={profile.page.navCta.href}
            tabIndex={stuck ? 0 : -1}
            aria-hidden={!stuck}
            {...trackAttrs(`Artist menu: ${profile.page.navCta.label} button`)}
            className={"shrink-0 overflow-hidden transition-all duration-300 " + reveal}
          >
            <span className="ml-3 inline-flex h-9 items-center rounded-full bg-[var(--s-orange)] px-4 text-sm font-bold text-[var(--s-bg)]">
              {profile.page.navCta.label}
            </span>
          </a>
        </div>
      </nav>
    </>
  );
}

function renderSection(section: ArtistSection, index: number, onPlay: (item: ArtistItem) => void) {
  switch (section.layout) {
    case "feature":
      return <FeatureSection key={section.id} section={section} index={index} />;
    case "videos":
      return <VideoSection key={section.id} section={section} index={index} onPlay={onPlay} />;
    case "rail":
      return <RailSection key={section.id} section={section} index={index} onPlay={onPlay} />;
    case "bento":
      return <BentoSection key={section.id} section={section} index={index} onPlay={onPlay} />;
    case "audio":
      return <AudioSection key={section.id} section={section} index={index} />;
    case "gallery":
      return (
        <GallerySection key={section.id} section={section} index={index} />
      );
    case "links":
      return <LinksSection key={section.id} section={section} index={index} />;
  }
}

/**
 * Scroll-in reveal for sections, and pauses looping animations (marquee,
 * equaliser, play ring) while their block is off screen.
 */
function useStageObservers(root: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const pause = new IntersectionObserver((entries) =>
      entries.forEach((e) => e.target.toggleAttribute("data-offscreen", !e.isIntersecting)),
    );
    el.querySelectorAll("[data-pausable]").forEach((p) => pause.observe(p));

    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.setAttribute("data-shown", "");
          reveal.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    el.setAttribute("data-reveal", "");
    el.querySelectorAll(".artist-reveal").forEach((s) => reveal.observe(s));

    return () => {
      pause.disconnect();
      reveal.disconnect();
    };
  }, [root]);
}

/** The artist page layout; `profile` decides the copy and sections. */
export default function ArtistPage({ profile, shows = [] }: { profile: ArtistProfile; shows?: Show[] }) {
  const PAGE_URL = `${SITE_URL}${profile.page.path}`;
  const TITLE = profile.page.title;
  const DESCRIPTION = profile.page.description;
  const [playing, setPlaying] = useState<ArtistItem | null>(null);
  const navItems = useMemo<NavItem[]>(
    () => [...(shows.length ? [{ id: "shows", short: "Shows" }] : []), ...profile.sections],
    [shows.length, profile.sections],
  );
  const root = useRef<HTMLDivElement>(null);
  useStageObservers(root);

  return (
    <>
      <NextSeo
        title={TITLE}
        description={DESCRIPTION}
        canonical={PAGE_URL}
        openGraph={{
          url: PAGE_URL,
          title: TITLE,
          description: DESCRIPTION,
          images: [
            {
              url: `${SITE_URL}${profile.shareImage.src}`,
              width: profile.shareImage.width,
              height: profile.shareImage.height,
              alt: profile.shareImage.alt,
              type: "image/jpeg",
            },
          ],
        }}
        twitter={{ cardType: "summary_large_image" }}
      />
      <JsonLd id="artist" data={artistJsonLd(profile)} />

      <div ref={root} id="top" className="artist min-h-[100svh]">
        <StageHero profile={profile} shareUrl={PAGE_URL} shareTitle={TITLE} nextShow={shows[0]} />
        <Marquee profile={profile} />
        <Credits profile={profile} />
        <JumpBar profile={profile} items={navItems} />

        <main className="mx-auto flex max-w-6xl flex-col gap-20 px-5 pb-16 pt-10 sm:gap-28 sm:pt-14">
          <NextShows shows={shows} />
          {profile.sections.map((section, i) => renderSection(section, i + 1, setPlaying))}
        </main>

        <footer className="border-t border-[var(--s-line)]" {...seenAttrs("Artist: Reached the end")}>
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-5 py-10 text-center sm:flex-row sm:justify-between sm:text-left">
            <p className="poster text-3xl">
              {profile.page.footerLead} <span className="text-[var(--s-orange)]">Sanket</span>
            </p>
            <p className="text-sm text-[var(--s-faint)]">
              © {new Date().getFullYear()} {profile.name}
              {profile.page.showHandle && ` · ${profile.handle}`}
            </p>
          </div>
        </footer>
      </div>

      <VideoPlayer item={playing} onClose={() => setPlaying(null)} />
    </>
  );
}
