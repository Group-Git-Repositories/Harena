import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useApp } from "@/components/app-provider";
import { formatPrice, localized, type Category, type Product } from "@/lib/content";

export function ProductDialog({ product, category, onClose }: { product: Product | null; category: Category | undefined; onClose: () => void }) {
  const { language, t } = useApp();
  return (
    <Dialog open={Boolean(product)} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto rounded-[1.6rem] border-border bg-card p-0 shadow-lift sm:max-w-3xl">
        {product && (
          <div className="grid md:grid-cols-[1.05fr_1fr]">
            <div className="aspect-[4/3] overflow-hidden bg-secondary md:aspect-auto md:min-h-[480px]">
              {product.image_url && <img src={product.image_url} alt={localized(language, { en: product.name_en, am: product.name_am })} className="image-warmth size-full object-cover" />}
            </div>
            <div className="flex flex-col justify-center p-7 sm:p-10">
              <p className="eyebrow text-wood dark:text-gold">{category ? localized(language, { en: category.name_en, am: category.name_am }) : t.category}</p>
              <DialogTitle className="mt-4 font-display text-4xl leading-tight text-card-foreground">{localized(language, { en: product.name_en, am: product.name_am })}</DialogTitle>
              <DialogDescription className="mt-5 text-sm leading-7 text-muted-foreground">{localized(language, { en: product.description_en, am: product.description_am })}</DialogDescription>
              <div className="mt-8 flex items-center justify-between border-t pt-6">
                <span className="font-display text-2xl text-wood dark:text-gold">{formatPrice(product.price, language)}</span>
                {!product.is_available && <span className="text-xs text-muted-foreground">{t.unavailable}</span>}
              </div>
              <p className="mt-6 text-[0.65rem] leading-5 text-muted-foreground">{t.priceNote}</p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
