/**
 * Generates the link-preview (Open Graph) images for the artist pages
 * (1200x630, kept under ~300 KB for WhatsApp):
 *   public/artist/og-artist.jpg  for /artist
 *   public/artist/og-acting.jpg  for /artist/acting (no stand-up, no handle)
 *
 * It mirrors the /artist hero: the stage photo on the right fading into the
 * dark stage, and the name in the condensed poster font on the left.
 *
 * Run after changing the hero photo, name or tagline:
 *   node scripts/artist-og.mjs
 *
 * Uses the image renderer bundled with Next.js (@vercel/og / satori), and
 * downloads the static Bricolage Grotesque cuts from Google Fonts.
 */
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { ImageResponse } = require("next/dist/compiled/@vercel/og/index.node.js");
const sharp = require("sharp");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VARIANTS = [
  {
    out: "public/artist/og-artist.jpg",
    sticker: "Now on ZEE5",
    eyebrow: "Live on stage",
    chips: ["Stand-up comedian", "Storyteller"],
    handle: "@laugh_with_sanket",
  },
  {
    out: "public/artist/og-acting.jpg",
    sticker: "Open for casting",
    eyebrow: "On screen",
    chips: ["Actor", "Storyteller"],
    handle: null,
  },
];
const W = 1200;
const H = 630;

const C = {
  bg: "#0d0a09",
  ink: "#f7efe5",
  muted: "rgba(247,239,229,0.66)",
  line: "rgba(247,239,229,0.18)",
  orange: "#ff6b2c",
  amber: "#ffc861",
};

/** Minimal element helper (satori takes plain React-like objects). */
const h = (type, style, ...children) => ({
  type,
  props: { style: { display: "flex", ...style }, children: children.flat() },
});
const img = (src, style) => ({ type: "img", props: { src, style } });

async function font(css2Query) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${css2Query}`)).text();
  const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
  if (!url) throw new Error(`No TTF for ${css2Query}`);
  return Buffer.from(await (await fetch(url)).arrayBuffer());
}

// The photo panel on the right: the hero photo cropped around the face, with
// the audience above it.
const PHOTO_W = 700;
const [poster, body, photo] = await Promise.all([
  font("Bricolage+Grotesque:opsz,wdth,wght@96,75,800"),
  font("Bricolage+Grotesque:wght@600"),
  readFile(path.join(root, "public/artist/hero-stage.jpg")),
]);
const resized = sharp(photo).resize({ width: PHOTO_W });
const { height: resizedH } = await resized.clone().toBuffer({ resolveWithObject: true }).then((r) => r.info);
const top = Math.max(0, Math.min(resizedH - H, Math.round(resizedH * 0.1)));
const photoJpg = await resized.extract({ left: 0, top, width: PHOTO_W, height: H }).jpeg({ quality: 90 }).toBuffer();
const photoSrc = `data:image/jpeg;base64,${photoJpg.toString("base64")}`;

const chip = (text) =>
  h(
    "div",
    {
      border: `2px solid ${C.line}`,
      borderRadius: 999,
      padding: "7px 16px",
      fontSize: 22,
      color: C.muted,
    },
    text,
  );

const banner = (v) => h(
  "div",
  {
    position: "relative",
    width: W,
    height: H,
    backgroundColor: C.bg,
    fontFamily: "Body",
    color: C.ink,
    overflow: "hidden",
  },

  // Stage photo on the right, fading into the dark stage on the left.
  img(photoSrc, { position: "absolute", right: 0, top: 0, width: PHOTO_W, height: H }),
  h("div", {
    position: "absolute",
    right: 0,
    top: 0,
    width: PHOTO_W,
    height: H,
    backgroundImage: `linear-gradient(90deg, ${C.bg} 0%, rgba(13,10,9,0.75) 22%, rgba(13,10,9,0) 55%)`,
  }),
  h("div", {
    position: "absolute",
    left: 0,
    top: 0,
    width: W,
    height: H,
    backgroundImage: "radial-gradient(ellipse 50% 80% at 20% 0%, rgba(255,200,97,0.20), rgba(255,200,97,0) 70%)",
  }),

  // Sticker
  h(
    "div",
    {
      position: "absolute",
      top: 48,
      right: 48,
      transform: "rotate(10deg)",
      backgroundColor: C.amber,
      color: C.bg,
      borderRadius: 999,
      padding: "10px 22px",
      fontSize: 26,
      fontWeight: 600,
    },
    v.sticker,
  ),

  // Text block
  h(
    "div",
    { position: "absolute", left: 80, top: 0, height: H, flexDirection: "column", justifyContent: "center" },
    h(
      "div",
      { fontSize: 24, letterSpacing: 7, color: C.amber, textTransform: "uppercase" },
      v.eyebrow,
    ),
    h(
      "div",
      {
        flexDirection: "column",
        marginTop: 14,
        fontFamily: "Poster",
        fontSize: 168,
        lineHeight: 0.86,
        textTransform: "uppercase",
      },
      h("div", {}, "Sanket"),
      h("div", { color: C.orange }, "Joshi"),
    ),
    h(
      "div",
      { marginTop: 30, gap: 10 },
      ...v.chips.map(chip),
    ),
    ...(v.handle
      ? [
          h(
            "div",
            { marginTop: 26, fontSize: 28, color: C.ink, alignItems: "center", gap: 10 },
            h("div", { width: 12, height: 12, borderRadius: 999, backgroundColor: C.orange }),
            v.handle,
          ),
        ]
      : []),
  ),
);

for (const v of VARIANTS) {
  const res = new ImageResponse(banner(v), {
    width: W,
    height: H,
    fonts: [
      { name: "Poster", data: poster, weight: 800, style: "normal" },
      { name: "Body", data: body, weight: 600, style: "normal" },
    ],
  });
  const png = Buffer.from(await res.arrayBuffer());
  const out = path.join(root, v.out);
  await writeFile(out, await sharp(png).flatten({ background: C.bg }).jpeg({ quality: 86, mozjpeg: true }).toBuffer());
  console.log(`Wrote ${v.out}`);
}
