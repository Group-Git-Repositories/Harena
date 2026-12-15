import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";

import { PublicShell } from "@/components/public-shell";
import { ProductCard } from "@/components/product-card";
import { ProductDialog } from "@/components/product-dialog";
import { useApp } from "@/components/app-provider";
import { localized, type Product } from "@/lib/content";
import { publicContentQuery } from "@/lib/public-content.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/menu")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicContentQuery),
  head: () => ({
    meta: [
      { title: "Menu — Harena Coffee" },
      { name: "description", content: "Explore Harena Coffee’s bilingual digital menu of Ethiopian coffee, fresh drinks, breakfast, desserts and snacks." },
      { property: "og:title", content: "Harena Coffee Digital Menu" },
      { property: "og:description", content: "Find your next coffee, fresh drink or bite at Harena Coffee." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MenuPage,
});

function MenuPage() {
  const { data } = useSuspenseQuery(publicContentQuery);
  const { language, t } = useApp();
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Product | null>(null);

  const products = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return data.products.filter((product) => {
      const inCategory = category === "all" || product.category_id === category;
      const matches = !normalized || [product.name_en, product.name_am, product.description_en, product.description_am].some((value) => value.toLocaleLowerCase().includes(normalized));
      return inCategory && matches;
    });
  }, [data.products, category, query]);

  return (
    <PublicShell>
      <main>
        <section className="border-b bg-secondary/45">
          <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-14 sm:px-8 lg:px-12 lg:pb-14 lg:pt-20">
            <p className="eyebrow text-wood dark:text-gold">Harena Coffee · Digital menu</p>
            <div className="mt-5 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              <h1 className="max-w-3xl font-display text-5xl leading-[1.04] tracking-[-0.035em] sm:text-6xl lg:text-7xl">A cup for every<br className="hidden sm:block" /> kind of moment.</h1>
              <p className="max-w-sm text-sm leading-7 text-muted-foreground">From the first espresso of the morning to something sweet shared with friends.</p>
            </div>
            <label className="mt-10 flex h-14 max-w-xl items-center gap-3 rounded-full border bg-card px-5 shadow-soft focus-within:ring-2 focus-within:ring-ring">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" aria-label={t.search} />
              {query && <button type="button" onClick={() => setQuery("")} aria-label={t.clear} className="flex size-8 items-center justify-center rounded-full hover:bg-secondary"><X className="size-4" /></button>}
            </label>
          </div>
        </section>
        <div className="sticky top-24 z-30 border-b glass-panel">
          <div className="mx-auto flex max-w-[1440px] gap-2 overflow-x-auto px-5 py-4 sm:px-8 lg:px-12 [scrollbar-width:none]">
            <button type="button" onClick={() => setCategory("all")} className={cn("min-h-11 shrink-0 rounded-full px-5 text-xs font-medium transition-colors", category === "all" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-muted")}>{t.all}</button>
            {data.categories.map((item) => (
              <button key={item.id} type="button" onClick={() => setCategory(item.id)} className={cn("min-h-11 shrink-0 rounded-full px-5 text-xs font-medium transition-colors", category === item.id ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-muted")}>{localized(language, { en: item.name_en, am: item.name_am })}</button>
            ))}
          </div>
        </div>
        <section className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-20">
          <div className="mb-8 flex items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">{products.length} {language === "am" ? "ምርጫዎች" : "items"}</p>
            <p className="hidden text-xs text-muted-foreground sm:block">Prices in Ethiopian Birr</p>
          </div>
          {products.length > 0 ? (
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => <ProductCard key={product.id} product={product} onSelect={() => setSelected(product)} />)}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed py-24 text-center">
              <h2 className="font-display text-3xl">{t.noResults}</h2>
              <p className="mt-3 text-sm text-muted-foreground">{t.noResultsHint}</p>
              <button type="button" onClick={() => { setQuery(""); setCategory("all"); }} className="mt-7 rounded-full bg-primary px-5 py-3 text-xs text-primary-foreground">{t.clear}</button>
            </div>
          )}
          <div className="mt-16 flex gap-3 rounded-2xl bg-secondary p-5 text-xs leading-5 text-muted-foreground">
            <span className="text-gold">✦</span><p>{localized(language, { en: data.settings.menu_notice_en, am: data.settings.menu_notice_am })}</p>
          </div>
        </section>
      </main>
      <ProductDialog product={selected} category={data.categories.find((item) => item.id === selected?.category_id)} onClose={() => setSelected(null)} />
    </PublicShell>
  );
}
