import Image from "next/image";
import { Check, Clapperboard, Play, Share2, Ticket } from "lucide-react";
import { Facebook, Instagram, SoundCloud } from "@/components/icons/BrandIcons";
import { useState } from "react";
import { useRouter } from "next/router";
import type { ArtistIcon, ArtistProfile } from "@/lib/data/artist";
import { formatShowDate, type Show } from "@/lib/shows";
import { track, trackAttrs } from "@/lib/analytics";

const SOCIAL_ICONS: Partial<
  Record<ArtistIcon, React.ComponentType<{ className?: string }>>
> = {
  instagram: Instagram,
  facebook: Facebook,
  soundcloud: SoundCloud,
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
 * Photo hero: the stage photo fills the screen on phones (name and buttons on
 * a dark fade at the bottom) and is a large panel on the right on desktop,
 * fading into the stage behind the name.
 */
export default function StageHero({
  profile,
  shareUrl,
  shareTitle,
  nextShow,
}: {
  profile: ArtistProfile;
  shareUrl: string;
  shareTitle: string;
  /** Soonest upcoming show, if any: adds a "Next show" button. */
  nextShow?: Show;
}) {
  const [first, last] = profile.name.split(" ");
  const photo = profile.heroPhoto;
  // The auditions page is unlisted: its button shows only with ?root=1 in the URL.
  const { query } = useRouter();
  const showAuditions = query.root === "1";

  return (
    <header
      className="stage stage-grain relative isolate flex flex-col overflow-hidden lg:min-h-[min(100svh,820px)]"
      data-pausable
    >
      {/* Photo */}
      <div className="hero-photo absolute inset-x-0 top-0 -z-20 h-[min(125vw,640px)] lg:bottom-0 lg:h-auto lg:left-auto lg:w-[62%]">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          priority
          placeholder="blur"
          sizes="(min-width: 1024px) 62vw, 100vw"
          className="figure-rise object-cover [object-position:var(--focus)] lg:[object-position:var(--focus-lg)]"
          style={
            {
              "--focus": photo.focus,
              "--focus-lg": photo.focusLg,
            } as React.CSSProperties
          }
        />
      </div>
      {/* Warm stage light and legibility fades */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_70%_0%,rgba(255,200,97,0.18),transparent_70%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-[var(--s-bg)] via-[rgba(13,10,9,0.35)_45%] to-[rgba(13,10,9,0.1)] lg:bg-gradient-to-r lg:from-[var(--s-bg)] lg:via-[rgba(13,10,9,0.7)_40%] lg:to-transparent"
        aria-hidden
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 pt-5">
        {/* Top bar */}
        <div
          className={
            "artist-rise flex items-center " +
            (profile.page.showHandle ? "justify-between" : "justify-end")
          }
        >
          {profile.page.showHandle && (
            <span className="rounded-full border border-[var(--s-line)] bg-black/40 px-3.5 py-1.5 text-xs font-semibold tracking-wide backdrop-blur">
              {profile.handle}
            </span>
          )}
          <ShareButton url={shareUrl} title={shareTitle} />
        </div>

        {/* Name and actions, bottom-left */}
        <div className="pb-14 pt-[min(78vw,520px)] sm:pb-16 lg:mt-auto lg:pt-24 lg:max-w-[600px] lg:pb-24">
          <div
            className="artist-rise flex flex-wrap items-center gap-3"
            style={rise(1)}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--s-amber)]">
              {profile.page.eyebrow}
            </p>
            <span className="rotate-[-3deg] rounded-full bg-[var(--s-amber)] px-3 py-1 text-xs font-extrabold text-[var(--s-bg)] shadow-lg">
              ✦ {profile.badge}
            </span>
          </div>

          <h1
            className="poster artist-rise mt-3 text-[clamp(4.5rem,24vw,8.5rem)] !leading-[0.8] drop-shadow-[0_8px_30px_rgba(0,0,0,0.6)] lg:text-[clamp(7rem,10.5vw,10rem)]"
            style={rise(2)}
          >
            <span className="block">{first}</span>{" "}
            <span className="block text-[var(--s-orange)]">{last}</span>
          </h1>

          <p
            className="artist-rise mt-5 text-sm text-[var(--s-ink)]/80 sm:text-base"
            style={rise(3)}
          >
            {profile.roles.join("  ·  ")}
          </p>

          <div
            className="artist-rise mt-6 flex flex-wrap items-center gap-3"
            style={rise(4)}
          >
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
            {nextShow && (
              <a
                href="#shows"
                {...trackAttrs("Artist: Next show button", {
                  show: nextShow.title,
                })}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--s-amber)] bg-black/40 px-5 font-bold text-[var(--s-amber)] backdrop-blur transition-colors hover:bg-[var(--s-amber)] hover:text-[var(--s-bg)]"
              >
                <Ticket className="size-4" />
                Next show ·{" "}
                {formatShowDate(nextShow.date, {
                  day: "numeric",
                  month: "short",
                })}
              </a>
            )}
            {showAuditions && (
              // Full page load: the auditions page fetches its own data.
              // eslint-disable-next-line @next/next/no-html-link-for-pages
              <a
                href="/artist/auditions?root=1"
                {...trackAttrs("Artist: Auditions button")}
                className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--s-line)] bg-black/40 px-5 font-bold backdrop-blur transition-colors hover:border-[var(--s-amber)] hover:text-[var(--s-amber)]"
              >
                <Clapperboard className="size-4" />
                Auditions
              </a>
            )}
            <span className="flex gap-3">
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
                    className="grid size-12 place-items-center rounded-full border border-[var(--s-line)] bg-black/40 backdrop-blur transition-colors hover:border-[var(--s-amber)] hover:text-[var(--s-amber)]"
                  >
                    <Icon className="size-5" />
                  </a>
                ) : null;
              })}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
