import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { useApp } from "@/components/app-provider";
import { formatPrice, localized, type Product } from "@/lib/content";
import { cn } from "@/lib/utils";

export function ProductCard({ product, onSelect, compact = false }: { product: Product; onSelect: () => void; compact?: boolean }) {
  const { language, t } = useApp();
  const reduceMotion = useReducedMotion();
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      whileHover={{ y: reduceMotion ? 0 : -5 }}
      transition={{ duration: 0.25 }}
      className={cn("group w-full text-left", !product.is_available && "opacity-70")}
      aria-label={`${t.details}: ${localized(language, { en: product.name_en, am: product.name_am })}`}
    >
      <div className={cn("relative overflow-hidden rounded-[1.4rem] bg-secondary", compact ? "aspect-[4/4.4]" : "aspect-[4/4.2]")}>
        {product.image_url && (
          <img src={product.image_url} alt={localized(language, { en: product.name_en, am: product.name_am })} loading="lazy" className="image-warmth size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]" />
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/45 to-transparent" />
        <span className="absolute right-4 top-4 flex size-10 translate-y-1 items-center justify-center rounded-full bg-cream text-forest opacity-0 shadow-soft transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="size-4" />
        </span>
        {product.is_featured && <span className="absolute left-4 top-4 rounded-full bg-gold px-3 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-forest">House pick</span>}
        {!product.is_available && <span className="absolute bottom-4 left-4 rounded-full bg-ink/75 px-3 py-1.5 text-[0.65rem] text-cream">{t.unavailable}</span>}
      </div>
      <div className="flex items-start justify-between gap-4 px-1 pt-5">
        <div>
          <h3 className="font-display text-[1.35rem] leading-tight text-card-foreground">{localized(language, { en: product.name_en, am: product.name_am })}</h3>
          <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">{localized(language, { en: product.description_en, am: product.description_am })}</p>
        </div>
        <p className="shrink-0 pt-1 text-sm font-semibold text-wood dark:text-gold">{formatPrice(product.price, language)}</p>
      </div>
    </motion.button>
  );
}
