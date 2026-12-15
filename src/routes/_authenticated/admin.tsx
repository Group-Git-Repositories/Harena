import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Private Workspace — Harena Coffee" },
      { name: "description", content: "Harena Coffee private workspace status." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Harena Coffee Private Workspace" },
      { property: "og:description", content: "Private workspace status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminStatusPage,
});

function AdminStatusPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-lg text-center">
        <p className="eyebrow text-muted-foreground">Private workspace</p>
        <h1 className="mt-5 font-display text-5xl">Your workspace is not ready yet.</h1>
        <p className="mt-5 text-muted-foreground">Menu editing, account profiles and QR downloads are still unfinished. This page does not provide management tools yet.</p>
        <Link to="/" className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">Return to Harena Coffee</Link>
      </div>
    </main>
  );
}