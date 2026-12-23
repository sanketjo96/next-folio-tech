/**
 * Audition tapes for /artist/auditions, read from a public Google Drive folder
 * ("Aud", shared as "anyone with the link can view"). Drop a video into the
 * folder and the page picks it up on its next re-read (see
 * `AUDITIONS_REVALIDATE`), no deploy needed.
 *
 * The file name is the title: "Hamlet monologue - English, 2 min.mp4" shows
 * as "Hamlet monologue" with "English, 2 min" under it. Camera names such as
 * "IMG_8528.mov" or "20240216_183848.mp4" show as "Audition 1", "Audition 2"…
 * (with the recording month when the name has a date).
 *
 * The folder is listed through Drive's public embed view, which needs no API
 * key. It is not a documented API, so the parser fails loudly (see
 * `fetchAuditions`) rather than publishing an empty page.
 */

export const AUDITIONS_FOLDER_ID = "18TSZWjt_7O6RavHn5xAM61Q26VgegOas";
export const AUDITIONS_FOLDER_URL = `https://drive.google.com/drive/folders/${AUDITIONS_FOLDER_ID}`;
const LIST_URL = `https://drive.google.com/embeddedfolderview?id=${AUDITIONS_FOLDER_ID}`;

/** Seconds between re-reads of the folder. */
export const AUDITIONS_REVALIDATE = 600;

export type Audition = {
  /** Drive file id. */
  id: string;
  title: string;
  subtitle: string;
  /** Width / height of the video, from its Drive thumbnail (16:9 if unknown). */
  aspect: number;
};

/** A video file found in the folder listing. */
export type DriveEntry = { id: string; name: string; mimeType: string };

const DEFAULT_ASPECT = 16 / 9;

const decodeHtml = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

/** Files in Drive's embedded folder view HTML, in the folder's order. */
export function parseFolderListing(html: string): DriveEntry[] {
  const entries: DriveEntry[] = [];
  const blocks = html.split(/<div class="flip-entry" id="entry-/).slice(1);
  for (const block of blocks) {
    const id = block.match(/^([\w-]+)"/)?.[1];
    const name = block.match(/<div class="flip-entry-title">([^<]*)<\/div>/)?.[1];
    const mimeType = block.match(/googleusercontent\.com\/\d+\/type\/([\w.+-]+\/[\w.+-]+)/)?.[1] ?? "";
    if (id && name) entries.push({ id, name: decodeHtml(name).trim(), mimeType });
  }
  return entries;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Copy of IMG_8528.mov" → "IMG_8528". */
export function baseName(name: string): string {
  return name
    .replace(/^(copy of\s+)+/i, "")
    .replace(/\.[a-z0-9]{2,4}$/i, "")
    .trim();
}

/** Names a phone or camera gives a file, which say nothing to a casting director. */
const CAMERA_NAME = /^(img|vid|mov|mvi|dsc|pxl|video|screen[ _-]?recording)?[ _-]*\d{4,}([ _-]*\d+)*$/i;

/** Recording month from a camera name such as "20240216_183848" or "VID_20231105_…", e.g. "Feb 2024". */
export function dateFromName(name: string): string {
  const m = name.match(/(?:^|\D)(20\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?:\D|$)/);
  return m ? `${MONTHS[Number(m[2]) - 1]} ${m[1]}` : "";
}

/** Title and subtitle for each file; camera names become "Audition 1", "Audition 2"… */
export function titlesFor(entries: DriveEntry[]): { title: string; subtitle: string }[] {
  let n = 0;
  return entries.map((e) => {
    const base = baseName(e.name);
    if (CAMERA_NAME.test(base) || !base) {
      n++;
      return { title: `Audition ${n}`, subtitle: dateFromName(base) };
    }
    const [title, ...rest] = base.split(/\s+[-–—|]\s+/);
    return { title: title.trim(), subtitle: rest.join(" · ").trim() };
  });
}

/** Width and height of a JPEG (from its SOF marker), or null if it isn't one. */
export function jpegSize(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) return null;
    const marker = bytes[i + 1];
    const length = (bytes[i + 2] << 8) | bytes[i + 3];
    // SOF0-SOF15, except DHT (C4), JPG (C8) and DAC (CC).
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      const height = (bytes[i + 5] << 8) | bytes[i + 6];
      const width = (bytes[i + 7] << 8) | bytes[i + 8];
      return width && height ? { width, height } : null;
    }
    i += 2 + length;
  }
  return null;
}

/** Drive's still frame for a video, `width` pixels wide. Public for files shared by link. */
export const thumbnailUrl = (id: string, width = 1280) => `https://lh3.googleusercontent.com/d/${id}=w${width}`;

/** Drive's own player, for embedding. */
export const playerUrl = (id: string) => `https://drive.google.com/file/d/${id}/preview`;

export const viewUrl = (id: string) => `https://drive.google.com/file/d/${id}/view`;

async function aspectOf(id: string): Promise<number> {
  try {
    const res = await fetch(thumbnailUrl(id, 400), { signal: AbortSignal.timeout(5000) });
    const size = res.ok ? jpegSize(new Uint8Array(await res.arrayBuffer())) : null;
    return size ? size.width / size.height : DEFAULT_ASPECT;
  } catch {
    return DEFAULT_ASPECT;
  }
}

/**
 * The videos in the folder. Throws when the folder can't be read or has no
 * videos, so a re-render keeps the last good page instead of an empty one.
 */
export async function fetchAuditions(): Promise<Audition[]> {
  const res = await fetch(LIST_URL, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Auditions folder: HTTP ${res.status}`);
  const videos = parseFolderListing(await res.text()).filter((e) => e.mimeType.startsWith("video/"));
  if (!videos.length) throw new Error("Auditions folder: no videos found (folder empty, private, or Drive changed its page)");
  const titles = titlesFor(videos);
  const aspects = await Promise.all(videos.map((v) => aspectOf(v.id)));
  return videos.map((v, i) => ({ id: v.id, ...titles[i], aspect: aspects[i] }));
}
