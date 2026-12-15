import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Coffee, Leaf, Users } from "lucide-react";

import { PublicShell } from "@/components/public-shell";
import { Reveal } from "@/components/reveal";
import { useApp } from "@/components/app-provider";
import { localized } from "@/lib/content";
import { publicContentQuery } from "@/lib/public-content.functions";

export const Route = createFileRoute("/about")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicContentQuery),
  head: () => ({
    meta: [
      { title: "Our Story — Harena Coffee" },
      { name: "description", content: "Discover Harena Coffee: Ethiopian coffee, warm company and a space made for connection." },
      { property: "og:title", content: "The Harena Coffee Story" },
      { property: "og:description", content: "Rooted in coffee. Made for connection." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { data } = useSuspenseQuery(publicContentQuery);
  const { language, t } = useApp();
  return <PublicShell><main>
    <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <p className="eyebrow text-wood dark:text-gold">{t.storyTitle}</p>
      <h1 className="mt-6 max-w-5xl font-display text-5xl leading-[1.06] tracking-[-0.04em] sm:text-7xl lg:text-8xl">{localized(language, { en: data.about.title_en, am: data.about.title_am })}</h1>
      <div className="mt-14 grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
        <Reveal className="overflow-hidden rounded-[1.8rem]">
          <img src={data.about.image_url || undefined} alt="Harena Coffee reading corner" className="image-warmth aspect-[4/3] size-full object-cover" />
        </Reveal>
        <Reveal delay={0.12} className="lg:pt-12">
          <p className="text-lg leading-9 text-foreground/80">{localized(language, { en: data.about.story_en, am: data.about.story_am })}</p>
          <p className="mt-6 text-sm leading-7 text-muted-foreground">{localized(language, { en: data.about.atmosphere_en, am: data.about.atmosphere_am })}</p>
          <Link to="/menu" className="mt-9 inline-flex items-center gap-3 rounded-full bg-primary px-6 py-4 text-xs font-medium text-primary-foreground">{t.explore}<ArrowRight className="size-4" /></Link>
        </Reveal>
      </div>
    </section>
    <section className="bg-secondary/55">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-16 sm:px-8 md:grid-cols-3 lg:px-12 lg:py-24">
        {[{ icon: Coffee, title: "Thoughtful coffee", text: "Carefully prepared cups that let Ethiopian coffee speak for itself." }, { icon: Users, title: "Genuine connection", text: "A welcoming table for conversation, company and community." }, { icon: Leaf, title: "Room to breathe", text: "Living greenery, warm light and space for an unhurried moment." }].map((item) => <div key={item.title} className="border-t border-foreground/15 pt-6"><item.icon className="size-6 text-wood dark:text-gold" strokeWidth={1.5} /><h2 className="mt-5 font-display text-2xl">{item.title}</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">{item.text}</p></div>)}
      </div>
    </section>
  </main></PublicShell>;
}
