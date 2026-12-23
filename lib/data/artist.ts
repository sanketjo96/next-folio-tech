/**
 * Content for the artist side of the site (served at `/artist`; `/?artist` also works).
 *
 * Mirrors the Linktree at linktr.ee/laugh_with_sanket (November 2026).
 * To add something, append an item to the right section below.
 */
import type { StaticImageData } from "next/image";
import heroStage from "@/public/artist/hero-stage.jpg";
import standup from "@/public/artist/standup.jpg";
import kothimbirVadi from "@/public/artist/kothimbir-vadi.jpg";
// Acting portfolio album (studio shoot, green screen replaced with studio backdrops).
import photo01 from "@/public/artist/photos/sanket-joshi-01-curious.jpg";
import photo02 from "@/public/artist/photos/sanket-joshi-02-attitude.jpg";
import photo03 from "@/public/artist/photos/sanket-joshi-03-quiet-storm.jpg";
import photo04 from "@/public/artist/photos/sanket-joshi-04-pure-joy.jpg";
import photo05 from "@/public/artist/photos/sanket-joshi-05-traditional.jpg";
import photo06 from "@/public/artist/photos/sanket-joshi-06-comic-timing.jpg";
import photo07 from "@/public/artist/photos/sanket-joshi-07-cool-confidence.jpg";
import photo08 from "@/public/artist/photos/sanket-joshi-08-easy-going.jpg";
import photo09 from "@/public/artist/photos/sanket-joshi-09-the-musician.jpg";
import photo10 from "@/public/artist/photos/sanket-joshi-10-brooding.jpg";
import photo11 from "@/public/artist/photos/sanket-joshi-11-caught-off-guard.jpg";
import photo12 from "@/public/artist/photos/sanket-joshi-12-big-reveal.jpg";
import photo13 from "@/public/artist/photos/sanket-joshi-13-showtime.jpg";
import photo14 from "@/public/artist/photos/sanket-joshi-14-charmer.jpg";

export type ArtistIcon =
  | "instagram"
  | "facebook"
  | "soundcloud"
  | "youtube"
  | "play"
  | "headphones"
  | "mail"
  | "code"
  | "ticket"
  | "link";

export type ArtistSocial = {
  name: string;
  url: string;
  icon: ArtistIcon;
};

export type ArtistItem = {
  title: string;
  subtitle?: string;
  url: string;
  /** Local image or a remote thumbnail URL (YouTube thumbnails are allowed in next.config). */
  thumbnail?: StaticImageData | string;
  /** Icon shown when there is no thumbnail. */
  icon?: ArtistIcon;
  /** Opens in the same tab (for links inside this site). */
  internal?: boolean;
};

export type ArtistSection = {
  id: string;
  title: string;
  /** Small line above the title, e.g. "On Zee Marathi". */
  kicker?: string;
  /** Short label for the jump bar at the top of the page. */
  short: string;
  /**
   * "feature": one cinematic card. "videos": stacked rows on phones, a grid on
   * wider screens. "rail": a swipeable row of cards. "bento": the first item
   * large, the rest beside it. YouTube links play in the page.
   * "audio": listening card; SoundCloud links get SoundCloud's player.
   * "gallery": photo album with a full-screen viewer (items need a thumbnail). "links": ticket-style call to action.
   */
  layout: "feature" | "videos" | "rail" | "bento" | "audio" | "links" | "gallery";
  items: ArtistItem[];
  /** Vertical (9:16) show reel: full width on phones, a phone frame beside the feature card on desktop. */
  reel?: ArtistReel;
};

export type ArtistReel = {
  title: string;
  /** MP4 under /public, e.g. "/artist/showreel.mp4". */
  src: string;
  /** Still frame shown before playing. */
  poster: string;
};

export type ArtistProfile = {
  name: string;
  handle: string;
  tagline: string;
  /** Short sticker shown near the hero figure. */
  badge: string;
  /** Quiet "Featured on" strip under the marquee. */
  credits: string[];
  /** What he does, shown as separate chips in the hero. */
  roles: string[];
  /** Words that scroll across the marquee strip. */
  marquee: string[];
  /** Photo banner at the top of the page. */
  heroPhoto: ArtistHeroPhoto;
  /** Used as the link-preview image when the page is shared. */
  shareImage: { src: string; width: number; height: number; alt: string };
  socials: ArtistSocial[];
  /** Other public profiles (for search engines and AI agents). */
  profiles: string[];
  sections: ArtistSection[];
  /** Page-level copy, so one layout can serve both the full and the acting page. */
  page: ArtistPageCopy;
};

export type ArtistHeroPhoto = {
  src: StaticImageData;
  alt: string;
  /** CSS object-position: which part of the photo stays in frame on phones. */
  focus: string;
  /** The same for the desktop panel (lg and up). */
  focusLg: string;
};

export type ArtistPageCopy = {
  /** Site path, e.g. "/artist". */
  path: string;
  title: string;
  description: string;
  /** schema.org jobTitle. */
  jobTitle: string;
  /** Show the handle chip in the hero. */
  showHandle: boolean;
  /** Small line above the name. */
  eyebrow: string;
  /** Main hero button. */
  cta: { label: string; href: string };
  /** Button that appears in the section menu once it sticks to the top. */
  navCta: { label: string; href: string };
  /** Footer reads "<footerLead> Sanket". */
  footerLead: string;
};

const BOOKMYSHOW_URL = "https://in.bookmyshow.com/person/sanket-joshi/2045344";

/** Music on SoundCloud (vibe_with_sanket). */
const SOUNDCLOUD_PROFILE = "https://soundcloud.com/user594295585";

const MAIN_PORTFOLIO: ArtistItem = {
  title: "Main portfolio",
  subtitle: "Work bio on Canva",
  url: "https://www.canva.com/design/DAG-ZDaDghw/cQfdpyGsgpQFPm_hmdy1Vw/view?utlId=h1dbb379e1c",
  icon: "link",
};

/** YouTube's 16:9 thumbnail (hqdefault is 4:3 with letterbox bars). */
const yt = (id: string) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;

/** Video id and start time (seconds) for a YouTube link, or null for other links. */
export function youtubeInfo(url: string): { id: string; start: number } | null {
  try {
    const u = new URL(url);
    let id: string | null = null;
    if (u.hostname === "youtu.be") id = u.pathname.slice(1);
    else if (u.hostname.endsWith("youtube.com")) id = u.searchParams.get("v");
    if (!id) return null;
    const start = parseInt(u.searchParams.get("t") ?? u.searchParams.get("start") ?? "0", 10);
    return { id, start: Number.isFinite(start) ? start : 0 };
  } catch {
    return null;
  }
}

export const ARTIST: ArtistProfile = {
  name: "Sanket Joshi",
  handle: "@laugh_with_sanket",
  tagline: "Stand-up comedian 🎤 · Tech enthusiast 💻 · Storyteller ✍️",
  badge: "Now on ZEE5",
  credits: ["Zee Marathi", "ZEE5", "BookMyShow"],
  roles: ["Stand-up comedian", "Storyteller", "Tech enthusiast"],
  marquee: ["Marathi stand-up", "ZEE5", "Chala Hawa Yeu Dya", "Short films", "Podcasts", "Audiobook"],
  heroPhoto: {
    src: heroStage,
    alt: "Sanket Joshi on stage with a microphone, a full house behind him",
    focus: "64% 30%",
    focusLg: "60% 28%",
  },
  // Banner made by scripts/artist-og.mjs. A fixed public path (not a hashed
  // /_next/static URL) so WhatsApp, LinkedIn and others can cache it reliably.
  shareImage: {
    src: "/artist/og-artist.jpg",
    width: 1200,
    height: 630,
    alt: "Sanket Joshi, stand-up comedian, on stage with a djembe",
  },
  socials: [
    { name: "Instagram", url: "https://instagram.com/laugh_with_sanket", icon: "instagram" },
    { name: "Facebook", url: "https://www.facebook.com/sanket.joshi.121", icon: "facebook" },
    { name: "SoundCloud", url: SOUNDCLOUD_PROFILE, icon: "soundcloud" },
  ],
  profiles: [BOOKMYSHOW_URL],
  page: {
    path: "/artist",
    title: "Sanket Joshi · @laugh_with_sanket",
    description:
      "Stand-up comedian · Storyteller · Tech enthusiast. Marathi stand-up, TV, short films, podcasts and more.",
    jobTitle: "Stand-up comedian",
    showHandle: true,
    eyebrow: "Live on stage",
    cta: { label: "Watch the set", href: "#standup" },
    navCta: { label: "Book", href: "#work" },
    footerLead: "Laugh with",
  },
  sections: [
    {
      id: "standup",
      title: "Stand-up",
      kicker: "Now streaming",
      short: "Stand-up",
      layout: "feature",
      reel: {
        title: "Stand-up show reel",
        src: "/artist/showreel.mp4",
        poster: "/artist/showreel-stage.jpg",
      },
      items: [
        {
          title: "Just Joshi Things with Sanket",
          subtitle: "Marathi stand-up · Watch on ZEE5",
          url: "https://www.zee5.com/zee5originals/details/hasvahasvi/0-6-4z51076479/just-joshi-things-with-sanket/0-1-6z51076730",
          thumbnail: standup,
        },
      ],
    },
    {
      id: "mhj",
      title: "MHJ",
      kicker: "Maharashtrachi Hasyajatra",
      short: "MHJ",
      layout: "rail",
      items: [
        { title: "With Sameer Chaugule", url: "https://youtu.be/eVhV3SaS3ew?t=120", thumbnail: yt("eVhV3SaS3ew") },
        { title: "With Isha Day", url: "https://youtu.be/oGhoPgLUTAg?t=37", thumbnail: yt("oGhoPgLUTAg") },
        { title: "With Namrata Sambherao", url: "https://youtu.be/fXPlEUTgB6o?t=35", thumbnail: yt("fXPlEUTgB6o") },
      ],
    },
    {
      id: "chyd",
      title: "चला हवा येऊ द्या",
      kicker: "On Zee Marathi",
      short: "Chala Hawa Yeu Dya",
      layout: "rail",
      items: [
        {
          title: "'सेलिब्रिटी चड्डीवाला'",
          subtitle: "Chala Hawa Yeu Dya · Zee Marathi",
          url: "https://www.youtube.com/watch?v=Czi1NdON-w0",
          thumbnail: yt("Czi1NdON-w0"),
        },
        {
          title: "कॉमेडीचं गँगवॉर",
          subtitle: "Chala Hawa Yeu Dya · Zee Marathi",
          url: "https://youtu.be/98jrxOCdINw",
          thumbnail: yt("98jrxOCdINw"),
        },
        {
          title: "नाटकातून दिग्दर्शाचीच हकालपट्टी",
          subtitle: "Chala Hawa Yeu Dya · Zee Marathi",
          url: "https://youtu.be/hRfGeaM_kTc",
          thumbnail: yt("hRfGeaM_kTc"),
        },
      ],
    },
    {
      id: "films",
      title: "Short films & videos",
      kicker: "On screen",
      short: "Films",
      layout: "bento",
      items: [
        { title: "At Crosswalks", subtitle: "Short film", url: "https://www.youtube.com/watch?v=6BViLAov99I", thumbnail: yt("6BViLAov99I") },
        { title: "Beyond Prejudice", subtitle: "Team Kalaad", url: "https://www.youtube.com/watch?v=8uI0L9hkHU0", thumbnail: yt("8uI0L9hkHU0") },
        {
          title: "He Chandra Surya Taare",
          subtitle: "Vinda Karandikar · Marathi song",
          url: "https://www.youtube.com/watch?v=cy9H2smOflM",
          thumbnail: yt("cy9H2smOflM"),
        },
      ],
    },
    {
      id: "podcasts",
      title: "Podcasts & vlogs",
      kicker: "Conversations",
      short: "Podcasts",
      layout: "videos",
      items: [
        {
          title: "Benaras special Malaiyo, first time in Pune!",
          subtitle: "Vlog",
          url: "https://www.youtube.com/watch?v=WJ63zP-Ko-M",
          thumbnail: yt("WJ63zP-Ko-M"),
        },
        {
          title: "Comedyचा 'पंच'नामा with Akshay Joshi",
          subtitle: "Digital Gappa · Ep 23",
          url: "https://www.youtube.com/watch?v=FurIEW_awNs",
          thumbnail: yt("FurIEW_awNs"),
        },
      ],
    },
    {
      id: "audio",
      title: "Audio",
      kicker: "Listen",
      short: "Audio",
      layout: "audio",
      items: [
        // SoundCloud tracks play in the page (see AudioSection).
        {
          title: "Tu",
          subtitle: "Latest track · SoundCloud",
          url: "https://soundcloud.com/user594295585/tu-1",
        },
        {
          title: "Kothimbir Vadi: A short story",
          subtitle: "Audiobook · Google Play",
          url: "https://play.google.com/store/audiobooks/details/Kothimbir_Vadi_A_short_story?id=AQAAAEBcMm1yIM",
          thumbnail: kothimbirVadi,
        },
      ],
    },
    {
      id: "work",
      title: "Work & bookings",
      kicker: "Shows & collabs",
      short: "Bookings",
      layout: "links",
      items: [
        {
          title: "BookMyShow artist profile",
          subtitle: "Registered artist on BookMyShow",
          url: BOOKMYSHOW_URL,
          icon: "ticket",
        },
        MAIN_PORTFOLIO,
        { title: "Collabs & bookings", subtitle: "Send me a message", url: "/contacts", icon: "mail", internal: true },
        { title: "The tech side", subtitle: "My work as a software engineer", url: "/", icon: "code", internal: true },
      ],
    },
  ],
};

/**
 * Acting-only version, served at `/artist/acting` for drama and film
 * casting. No stand-up, bookings or tech: same layout, own link preview.
 */
const ACTING_SECTIONS = ["mhj", "chyd", "films", "podcasts", "audio"];

/** Short casting profile: the first tab of /artist/auditions. Edit freely. */
export const CASTING_PROFILE = {
  headline: "Actor. Comic. Storyteller.",
  intro:
    "I'm Sanket Joshi, an actor and stand-up comedian from Pune. I've been on Marathi TV with Chala Hawa Yeu Dya and Maharashtrachi Hasyajatra, acted in short films, hosted podcasts and narrated an audiobook.",
  facts: [
    { label: "Based in", value: "Pune" },
    { label: "Also", value: "Stand-up comedian" },
    { label: "Status", value: "Open for casting" },
  ],
  credits: [
    { where: "Zee Marathi", what: "Chala Hawa Yeu Dya" },
    { where: "Sony Marathi", what: "Maharashtrachi Hasyajatra" },
    { where: "YouTube", what: "Short films & podcasts" },
    { where: "Google Play Books", what: "Kothimbir Vadi · audiobook" },
  ],
  contact: [
    { label: "Message on Instagram", url: "https://instagram.com/laugh_with_sanket" },
    { label: "Full portfolio", url: MAIN_PORTFOLIO.url },
  ],
};

/** Photo album for casting (shown on /artist/auditions): looks, expressions and angles. */
export const ARTIST_PHOTOS: ArtistSection = {
  id: "photos",
  title: "Photos",
  kicker: "Looks & expressions",
  short: "Photos",
  layout: "gallery",
  items: [
        { title: "Curious", subtitle: "Close-up", url: "/artist/photos/sanket-joshi-01-curious.jpg", thumbnail: photo01 },
        { title: "Attitude", subtitle: "Full length", url: "/artist/photos/sanket-joshi-02-attitude.jpg", thumbnail: photo02 },
        { title: "Quiet storm", subtitle: "Close-up", url: "/artist/photos/sanket-joshi-03-quiet-storm.jpg", thumbnail: photo03 },
        { title: "Pure joy", subtitle: "Close-up", url: "/artist/photos/sanket-joshi-04-pure-joy.jpg", thumbnail: photo04 },
        { title: "Traditional", subtitle: "Full length", url: "/artist/photos/sanket-joshi-05-traditional.jpg", thumbnail: photo05 },
        { title: "Comic timing", subtitle: "Close-up", url: "/artist/photos/sanket-joshi-06-comic-timing.jpg", thumbnail: photo06 },
        { title: "Cool confidence", subtitle: "Mid shot", url: "/artist/photos/sanket-joshi-07-cool-confidence.jpg", thumbnail: photo07 },
        { title: "Easy going", subtitle: "Three-quarter", url: "/artist/photos/sanket-joshi-08-easy-going.jpg", thumbnail: photo08 },
        { title: "The musician", subtitle: "Mid shot", url: "/artist/photos/sanket-joshi-09-the-musician.jpg", thumbnail: photo09 },
        { title: "Brooding", subtitle: "Three-quarter", url: "/artist/photos/sanket-joshi-10-brooding.jpg", thumbnail: photo10 },
        { title: "Caught off guard", subtitle: "Seated", url: "/artist/photos/sanket-joshi-11-caught-off-guard.jpg", thumbnail: photo11 },
        { title: "Big reveal", subtitle: "Seated", url: "/artist/photos/sanket-joshi-12-big-reveal.jpg", thumbnail: photo12 },
        { title: "Showtime", subtitle: "Full length", url: "/artist/photos/sanket-joshi-13-showtime.jpg", thumbnail: photo13 },
        { title: "Charmer", subtitle: "Full length", url: "/artist/photos/sanket-joshi-14-charmer.jpg", thumbnail: photo14 },
  ],
};

export const ARTIST_ACTING: ArtistProfile = {
  ...ARTIST,
  badge: "Open for casting",
  credits: ["Zee Marathi", "YouTube", "Google Play Books"],
  roles: ["Actor", "Storyteller"],
  marquee: ["Zee Marathi", "Chala Hawa Yeu Dya", "MHJ", "Short films", "Podcasts", "Audiobook"],
  // Made by scripts/artist-og.mjs, like the main banner.
  shareImage: {
    src: "/artist/og-acting.jpg",
    width: 1200,
    height: 630,
    alt: "Sanket Joshi, actor, in the spotlight",
  },
  profiles: [],
  page: {
    path: "/artist/acting",
    title: "Sanket Joshi · Actor",
    description:
      "Actor and storyteller. Zee Marathi's Chala Hawa Yeu Dya, MHJ, short films, podcasts and an audiobook.",
    jobTitle: "Actor",
    showHandle: false,
    eyebrow: "On screen",
    cta: { label: "Watch my work", href: `#${ACTING_SECTIONS[0]}` },
    navCta: { label: "Contact", href: "#contact" },
    footerLead: "Cast",
  },
  sections: [
    ...ARTIST.sections.filter((s) => ACTING_SECTIONS.includes(s.id)),
    {
      id: "contact",
      title: "Work & contact",
      kicker: "Casting & collabs",
      short: "Contact",
      layout: "links",
      items: [
        MAIN_PORTFOLIO,
        { title: "Message me", subtitle: "DM on Instagram", url: "https://instagram.com/laugh_with_sanket", icon: "link" },
      ],
    },
  ],
};
