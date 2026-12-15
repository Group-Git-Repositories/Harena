import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

import { PublicShell } from "@/components/public-shell";
import { GalleryGrid } from "@/components/gallery-grid";
import { useApp } from "@/components/app-provider";
import { publicContentQuery } from "@/lib/public-content.functions";

export const Route = createFileRoute("/gallery")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicContentQuery),
  head: () => ({
    meta: [
      { title: "Gallery — Harena Coffee" },
      { name: "description", content: "Step inside Harena Coffee’s warm, green-filled Ethiopian coffee house." },
      { property: "og:title", content: "Inside Harena Coffee" },
      { property: "og:description", content: "Warm wood, living green and quiet café moments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  const { data } = useSuspenseQuery(publicContentQuery);
  const { t } = useApp();
  return <PublicShell><main className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
    <p className="eyebrow text-wood dark:text-gold">Inside Harena Coffee</p>
    <div className="mb-12 mt-5 grid gap-6 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
      <h1 className="max-w-3xl font-display text-5xl leading-tight tracking-[-0.035em] sm:text-7xl">{t.galleryTitle}</h1>
      <p className="max-w-md text-sm leading-7 text-muted-foreground">{t.galleryIntro}</p>
    </div>
    <GalleryGrid images={data.gallery} />
  </main></PublicShell>;
}
