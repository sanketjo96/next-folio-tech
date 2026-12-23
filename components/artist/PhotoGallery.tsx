import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ArtistSection } from "@/lib/data/artist";
import { track, trackAttrs } from "@/lib/analytics";

/**
 * Photo album: a grid where the 1st and 6th photos are shown large, and a
 * full-screen viewer with arrows, arrow keys and swipe.
 */
export default function PhotoGallery({ section }: { section: ArtistSection }) {
  const photos = section.items;
  const [open, setOpen] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);

  const step = useCallback(
    (d: 1 | -1) => setOpen((i) => (i === null ? i : (i + d + photos.length) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  const current = open === null ? null : photos[open];
  const arrow =
    "absolute top-1/2 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white ring-1 ring-white/15 backdrop-blur transition-colors hover:bg-[var(--s-orange)] hover:text-[var(--s-bg)]";

  return (
    <>
      <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {photos.map((p, i) => {
          const big = i === 0 || i === 5;
          return (
            <li key={p.url} className={big ? "col-span-2 row-span-2" : ""}>
              <button
                type="button"
                onClick={() => {
                  setOpen(i);
                  track("Photos: Open photo", { title: p.title });
                }}
                className="group relative block aspect-[2/3] w-full overflow-hidden rounded-2xl bg-[var(--s-card)] text-left ring-1 ring-[var(--s-line)] transition-shadow hover:ring-[rgba(255,200,97,0.5)]"
                aria-label={`View photo: ${p.title}`}
              >
                {p.thumbnail && (
                  <Image
                    src={p.thumbnail}
                    alt={`Sanket Joshi: ${p.title}${p.subtitle ? `, ${p.subtitle}` : ""}`}
                    fill
                    placeholder="blur"
                    sizes={big ? "(min-width: 1152px) 560px, (min-width: 1024px) 50vw, 100vw" : "(min-width: 1152px) 280px, (min-width: 1024px) 25vw, 50vw"}
                    className="object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                )}
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/75 via-black/20 to-transparent p-3 pt-10 opacity-100 transition-opacity sm:p-4 sm:pt-12 lg:opacity-0 lg:group-hover:opacity-100">
                  <span className="min-w-0">
                    <span className={"block truncate font-bold leading-tight " + (big ? "text-lg sm:text-xl" : "text-sm sm:text-base")}>{p.title}</span>
                    {p.subtitle && <span className="block truncate text-xs text-white/70">{p.subtitle}</span>}
                  </span>
                  <Expand className="size-4 shrink-0 text-white/80" aria-hidden />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <Dialog.Root open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <Dialog.Content
            className="artist fixed inset-0 z-50 flex flex-col !bg-transparent outline-hidden"
            aria-describedby={undefined}
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
              touchX.current = null;
            }}
          >
            <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
              <Dialog.Title className="min-w-0 truncate text-sm font-semibold sm:text-base">
                {current?.title}
                {current?.subtitle && <span className="font-normal text-[var(--s-muted)]"> · {current.subtitle}</span>}
              </Dialog.Title>
              <div className="flex shrink-0 items-center gap-3">
                <span className="text-sm tabular-nums text-[var(--s-muted)]">
                  {open !== null && `${open + 1} / ${photos.length}`}
                </span>
                <Dialog.Close
                  className="grid size-10 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                  aria-label="Close photo"
                >
                  <X className="size-5" />
                </Dialog.Close>
              </div>
            </div>
            <div className="relative min-h-0 flex-1 px-2 pb-4 sm:px-20 sm:pb-8">
              {current?.thumbnail && (
                <Image
                  key={current.url}
                  src={current.thumbnail}
                  alt={`Sanket Joshi: ${current.title}`}
                  fill
                  sizes="100vw"
                  quality={90}
                  className="object-contain animate-in fade-in-0"
                />
              )}
              <button type="button" onClick={() => step(-1)} className={arrow + " left-3 sm:left-6"} aria-label="Previous photo" {...trackAttrs("Photos: Previous")}>
                <ChevronLeft className="size-6" />
              </button>
              <button type="button" onClick={() => step(1)} className={arrow + " right-3 sm:right-6"} aria-label="Next photo" {...trackAttrs("Photos: Next")}>
                <ChevronRight className="size-6" />
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
