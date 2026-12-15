import { useState } from "react";
import { Expand } from "lucide-react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useApp } from "@/components/app-provider";
import { localized, type GalleryImage } from "@/lib/content";
import { cn } from "@/lib/utils";

export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const [selected, setSelected] = useState<GalleryImage | null>(null);
  const { language } = useApp();
  return (
    <>
      <div className="grid auto-rows-[240px] grid-cols-1 gap-4 sm:grid-cols-2 lg:auto-rows-[280px] lg:grid-cols-12">
        {images.map((image, index) => (
          <button
            type="button"
            key={image.id}
            onClick={() => setSelected(image)}
            className={cn(
              "group relative overflow-hidden rounded-[1.3rem] bg-secondary text-left",
              index % 4 === 0 ? "lg:col-span-7 lg:row-span-2" : index % 4 === 1 ? "lg:col-span-5 lg:row-span-2" : "lg:col-span-6",
            )}
          >
            <img src={image.image_url} alt={localized(language, { en: image.alt_en, am: image.alt_am })} loading="lazy" className="image-warmth size-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-80" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-cream">
              <p className="font-display text-xl">{localized(language, { en: image.caption_en, am: image.caption_am })}</p>
              <span className="flex size-10 items-center justify-center rounded-full border border-cream/30"><Expand className="size-4" /></span>
            </div>
          </button>
        ))}
      </div>
      <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DialogContent className="max-w-5xl border-0 bg-ink p-2 text-cream sm:max-w-5xl">
          {selected && <>
            <DialogTitle className="sr-only">{localized(language, { en: selected.caption_en, am: selected.caption_am })}</DialogTitle>
            <img src={selected.image_url} alt={localized(language, { en: selected.alt_en, am: selected.alt_am })} className="max-h-[82vh] w-full rounded-lg object-contain" />
          </>}
        </DialogContent>
      </Dialog>
    </>
  );
}
