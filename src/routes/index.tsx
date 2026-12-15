import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowRight, ArrowUpRight, Coffee, Leaf, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";

import { PublicShell } from "@/components/public-shell";
import { ProductCard } from "@/components/product-card";
import { ProductDialog } from "@/components/product-dialog";
import { GalleryGrid } from "@/components/gallery-grid";
import { Reveal } from "@/components/reveal";
import { useApp } from "@/components/app-provider";
import { localized, type Product } from "@/lib/content";
import { publicContentQuery } from "@/lib/public-content.functions";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicContentQuery),
  head: () => ({
    meta: [
      { title: "Harena Coffee — Where Coffee Feels Like Home" },
      { name: "description", content: "A warm Ethiopian coffee house for thoughtful coffee, good company and slow moments. Explore Harena Coffee’s menu and space." },
      { property: "og:title", content: "Harena Coffee — Where Coffee Feels Like Home" },
      { property: "og:description", content: "Ethiopian coffee, warm company and a space to feel at home." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data } = useSuspenseQuery(publicContentQuery);
  const { language, t } = useApp();
  const [selected, setSelected] = useState<Product | null>(null);
  const reduceMotion = useReducedMotion();
  const featured = data.products.filter((product) => product.is_featured).slice(0, 4);

  return (
    <PublicShell overHero>
      <main>
        <section className="hero-surface relative min-h-svh overflow-hidden text-cream">
          <div className="mx-auto grid min-h-svh max-w-[1600px] lg:grid-cols-[1.02fr_0.98fr]">
            <div className="relative z-10 flex flex-col justify-center px-6 pb-20 pt-36 sm:px-10 lg:px-[max(3rem,calc((100vw-1440px)/2+3rem))] lg:pb-24 lg:pt-36">
              <motion.div initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="flex items-center gap-3">
                <span className="h-px w-10 bg-gold" />
                <p className="eyebrow text-gold">Ethiopian coffee house</p>
              </motion.div>
              <motion.h1
                initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="mt-7 max-w-3xl font-display text-[clamp(3.6rem,7.2vw,7.6rem)] leading-[0.93] tracking-[-0.055em]"
              >
                {localized(language, { en: data.homepage.hero_headline_en, am: data.homepage.hero_headline_am })}
              </motion.h1>
              <motion.p initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.4 }} className="mt-8 max-w-md text-sm leading-7 text-cream/65 sm:text-base sm:leading-8">
                {localized(language, { en: data.homepage.hero_description_en, am: data.homepage.hero_description_am })}
              </motion.p>
              <motion.div initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.55 }} className="mt-10 flex flex-wrap items-center gap-6">
                <Link to="/menu" className="group inline-flex min-h-14 items-center gap-5 rounded-full bg-gold px-7 text-xs font-semibold text-forest transition-transform hover:-translate-y-0.5">
                  {localized(language, { en: data.homepage.cta_en, am: data.homepage.cta_am })}
                  <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
                <Link to="/about" className="border-b border-cream/35 pb-1 text-xs text-cream/75 transition-colors hover:border-gold hover:text-gold">{t.story}</Link>
              </motion.div>
              <div className="mt-16 flex items-center gap-8 border-t border-cream/15 pt-6 text-[0.62rem] uppercase tracking-[0.18em] text-cream/45 sm:gap-12 lg:mt-auto lg:pt-8">
                <span className="flex items-center gap-2"><Coffee className="size-3.5 text-gold" /> Crafted with care</span>
                <span className="flex items-center gap-2"><Leaf className="size-3.5 text-gold" /> Rooted in Ethiopia</span>
              </div>
            </div>
            <motion.div initial={reduceMotion ? false : { opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} className="relative min-h-[58vh] overflow-hidden lg:min-h-svh">
              <img src={data.homepage.hero_image_url || undefined} alt="The warm interior and mural at Harena Coffee" className="image-warmth absolute inset-0 size-full object-cover" fetchPriority="high" />
              <div className="absolute inset-0 bg-gradient-to-t from-forest/55 via-transparent to-forest/15 lg:bg-gradient-to-r lg:from-forest/45 lg:via-transparent lg:to-transparent" />
              <div className="absolute bottom-8 right-8 hidden max-w-[220px] border-l border-gold/70 pl-5 text-cream lg:block">
                <Sparkles className="mb-3 size-4 text-gold" />
                <p className="font-display text-xl italic leading-snug">{localized(language, { en: data.homepage.welcome_en, am: data.homepage.welcome_am })}</p>
              </div>
            </motion.div>
          </div>
          <a href="#favourites" aria-label="Scroll to house favourites" className="absolute bottom-8 left-1/2 hidden size-12 -translate-x-1/2 items-center justify-center rounded-full border border-cream/25 text-cream lg:flex"><ArrowDown className="size-4" /></a>
        </section>

        <section id="favourites" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div><p className="eyebrow text-wood dark:text-gold">A little something for everyone</p><h2 className="mt-4 font-display text-4xl tracking-[-0.03em] sm:text-6xl">{t.featured}</h2><p className="mt-4 text-sm text-muted-foreground">{t.featuredIntro}</p></div>
              <Link to="/menu" className="group inline-flex shrink-0 items-center gap-3 border-b border-foreground/30 pb-2 text-xs font-medium">{t.viewAll}<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link>
            </div>
          </Reveal>
          <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-12 min-[480px]:grid-cols-2 lg:grid-cols-4">
            {featured.map((product, index) => <Reveal key={product.id} delay={index * 0.07}><ProductCard product={product} compact onSelect={() => setSelected(product)} /></Reveal>)}
          </div>
        </section>

        <section className="bg-secondary/55">
          <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-20 lg:px-12 lg:py-28">
            <Reveal className="relative pb-12 pr-10 sm:pr-20">
              <div className="overflow-hidden rounded-[1.5rem]"><img src={data.about.image_url || undefined} alt="Harena Coffee’s quiet reading corner" loading="lazy" className="image-warmth aspect-[4/4.6] size-full object-cover" /></div>
              <div className="absolute bottom-0 right-0 w-[48%] overflow-hidden rounded-[1.2rem] border-[6px] border-secondary shadow-lift"><img src={data.about.secondary_image_url || undefined} alt="Harena Coffee’s green wall and plants" loading="lazy" className="image-warmth aspect-square size-full object-cover" /></div>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="eyebrow text-wood dark:text-gold">Our story</p>
              <h2 className="mt-5 font-display text-4xl leading-[1.08] tracking-[-0.035em] sm:text-6xl">{localized(language, { en: data.about.title_en, am: data.about.title_am })}</h2>
              <p className="mt-7 text-sm leading-8 text-muted-foreground sm:text-base">{localized(language, { en: data.about.story_en, am: data.about.story_am })}</p>
              <Link to="/about" className="group mt-8 inline-flex items-center gap-3 border-b border-foreground/30 pb-2 text-xs font-medium">{t.story}<ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link>
            </Reveal>
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <Reveal><div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="eyebrow text-wood dark:text-gold">Step inside</p><h2 className="mt-4 font-display text-4xl sm:text-6xl">{t.galleryTitle}</h2></div><Link to="/gallery" className="inline-flex items-center gap-3 text-xs">{t.gallery}<ArrowUpRight className="size-4" /></Link></div></Reveal>
          <GalleryGrid images={data.gallery.slice(0, 4)} />
        </section>
      </main>
      <ProductDialog product={selected} category={data.categories.find((item) => item.id === selected?.category_id)} onClose={() => setSelected(null)} />
    </PublicShell>
  );
}
