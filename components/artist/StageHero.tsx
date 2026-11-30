import Image from "next/image";
import { Check, Play, Share2 } from "lucide-react";
import { Facebook, Instagram } from "@/components/icons/BrandIcons";
import { useState } from "react";
import type { ArtistIcon, ArtistProfile } from "@/lib/data/artist";
import { track, trackAttrs } from "@/lib/analytics";

const SOCIAL_ICONS: Partial<Record<ArtistIcon, React.ComponentType<{ className?: string }>>> = {
  instagram: Instagram,
  facebook: Facebook,
};

const rise = (i: number) => ({ "--i": i }) as React.CSSProperties;

function ShareButton({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);

  const onShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        track("Artist: Share page", { method: "share sheet" });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      track("Artist: Share page", { method: "copy link" });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Share sheet dismissed or clipboard blocked: nothing to do.
    }
  };

  return (
    <button
      type="button"
      onClick={onShare}
      className="grid size-10 place-items-center rounded-full border border-[var(--s-line)] bg-black/30 backdrop-blur transition-colors hover:border-[var(--s-amber)]"
      aria-label={copied ? "Link copied" : "Share this page"}
    >
      {copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
    </button>
  );
}

/**
 * Poster-style hero: the name runs across the stage and the cut-out portrait
 * stands in front of it. Phones: portrait first, name stacked underneath.
 */
export default function StageHero({
  profile,
  shareUrl,
  shareTitle,
}: {
  profile: ArtistProfile;
  shareUrl: string;
  shareTitle: string;
}) {
  const [first, last] = profile.name.split(" ");

  return (
    <header className="stage stage-grain relative overflow-hidden" data-pausable>
      <div className="stage-curtain stage-curtain--left" aria-hidden />
      <div className="stage-curtain stage-curtain--right" aria-hidden />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-full w-[min(70vw,560px)] bg-[conic-gradient(from_180deg_at_50%_0%,transparent_160deg,rgba(255,200,97,0.16)_172deg,rgba(255,220,150,0.22)_180deg,rgba(255,200,97,0.16)_188deg,transparent_200deg)]"
        aria-hidden
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 pt-5">
        {/* Top bar */}
        <div className={"artist-rise flex items-center " + (profile.page.showHandle ? "justify-between" : "justify-end")}>
          {profile.page.showHandle && (
            <span className="rounded-full border border-[var(--s-line)] bg-black/30 px-3.5 py-1.5 text-xs font-semibold tracking-wide backdrop-blur">
              {profile.handle}
            </span>
          )}
          <ShareButton url={shareUrl} title={shareTitle} />
        </div>

        <p
          className="artist-rise mt-3 text-center text-xs font-semibold uppercase tracking-[0.3em] text-[var(--s-amber)] sm:mt-1"
          style={rise(1)}
        >
          {profile.page.eyebrow}
        </p>

        {/* Poster: portrait in front of the name */}
        <div className="relative mt-2 lg:mt-0">
          <div className="relative z-20 mx-auto w-[min(70vw,290px)] sm:w-[340px] lg:w-[clamp(300px,28vw,400px)] lg:translate-x-[2.2vw]">
            <div className="absolute inset-x-[14%] bottom-[16%] h-16 rounded-[100%] bg-[rgba(255,107,44,0.3)] blur-3xl" aria-hidden />
            <Image
              src={profile.avatar}
              alt={`${profile.name} with a djembe`}
              priority
              sizes="(min-width: 1024px) 28vw, (min-width: 640px) 340px, 290px"
              className="figure-rise figure-fade relative w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.6)]"
            />
            <span
              className="artist-rise absolute -right-[8%] top-[16%] rotate-[8deg] rounded-full bg-[var(--s-amber)] px-3 py-1.5 text-xs font-extrabold text-[var(--s-bg)] shadow-lg sm:-right-[18%] sm:text-sm"
              style={rise(5)}
            >
              ✦ {profile.badge}
            </span>
          </div>

          <h1
            className="poster artist-rise relative z-10 -mt-[7%] flex flex-col items-center text-[clamp(4.25rem,23vw,8rem)] !leading-[0.8] sm:-mt-[4%] lg:absolute lg:inset-x-0 lg:bottom-[10%] lg:mt-0 lg:flex-row lg:justify-center lg:gap-[clamp(270px,24.5vw,350px)] lg:text-[clamp(7rem,12.5vw,11.5rem)]"
            style={rise(2)}
          >
            <span>{first}</span> <span className="text-[var(--s-orange)]">{last}</span>
          </h1>
        </div>

        {/* Roles and actions */}
        <div className="flex flex-col items-center pb-12 pt-5 text-center sm:pb-14 lg:pt-8">
          <p className="artist-rise text-sm text-[var(--s-muted)] sm:text-base" style={rise(3)}>
            {profile.roles.join("  ·  ")}
          </p>
          <div className="artist-rise mt-5 flex items-center justify-center gap-3 sm:mt-6" style={rise(4)}>
            <a
              href={profile.page.cta.href}
              {...trackAttrs(`Artist: ${profile.page.cta.label} button`)}
              className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-[var(--s-orange)] pl-2 pr-5 font-bold text-[var(--s-bg)] shadow-[0_12px_40px_-12px_rgba(255,107,44,0.8)] transition-transform hover:-translate-y-0.5"
            >
              <span className="grid size-8 place-items-center rounded-full bg-[var(--s-bg)] text-[var(--s-orange)]">
                <Play className="ml-0.5 size-3.5 fill-current" />
              </span>
              {profile.page.cta.label}
            </a>
            {profile.socials.map((s) => {
              const Icon = SOCIAL_ICONS[s.icon];
              return Icon ? (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  {...trackAttrs(`Social: ${s.name}`, { page: "artist" })}
                  className="grid size-12 place-items-center rounded-full border border-[var(--s-line)] bg-black/20 backdrop-blur transition-colors hover:border-[var(--s-amber)] hover:text-[var(--s-amber)]"
                >
                  <Icon className="size-5" />
                </a>
              ) : null;
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
