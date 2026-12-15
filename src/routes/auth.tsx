import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Brand } from "@/components/brand";
import { supabase } from "@/integrations/supabase/client";

const credentials = z.object({ email: z.string().email(), password: z.string().min(8) });

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    const redirect = search["redirect"];
    return typeof redirect === "string" && redirect.startsWith("/") && !redirect.startsWith("//")
      ? { redirect }
      : {};
  },
  head: () => ({
    meta: [
      { title: "Administrator Sign In — Harena Coffee" },
      { name: "description", content: "Secure sign-in for Harena Coffee website administrators." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Harena Coffee Administrator" },
      { property: "og:description", content: "Private website administration." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const redirect = Route.useSearch().redirect ?? "/admin";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: redirect, replace: true });
    });
  }, [navigate, redirect]);

  const signIn = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = credentials.safeParse({ email, password });
    if (!parsed.success) {
      toast.error("Enter a valid email and a password of at least 8 characters.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    setLoading(false);
    if (error) {
      toast.error("The email or password is incorrect.");
      return;
    }
    toast.success("Welcome back.");
    await navigate({ to: redirect, replace: true });
  };

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[0.9fr_1.1fr]">
      <section className="flex flex-col px-6 py-8 sm:px-12 lg:px-16">
        <Brand />
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-16">
          <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary"><LockKeyhole className="size-5" /></span>
          <p className="eyebrow mt-8 text-wood dark:text-gold">Private workspace</p>
          <h1 className="mt-4 font-display text-5xl tracking-[-0.04em]">Welcome back.</h1>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">Sign in to manage Harena Coffee’s menu, photography and website content.</p>
          <form onSubmit={signIn} className="mt-10 space-y-5">
            <label className="block text-xs font-medium">Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required className="mt-2 h-13 w-full rounded-xl border bg-card px-4 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="name@example.com" /></label>
            <label className="block text-xs font-medium">Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required minLength={8} className="mt-2 h-13 w-full rounded-xl border bg-card px-4 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="••••••••" /></label>
            <button disabled={loading} className="h-13 w-full rounded-xl bg-primary text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50">{loading ? "Signing in…" : "Sign in to dashboard"}</button>
          </form>
          <p className="mt-6 text-xs leading-5 text-muted-foreground">Administrator accounts are created privately. Public registration is not available.</p>
        </div>
      </section>
      <section className="hero-surface relative hidden overflow-hidden lg:block">
        <div className="absolute inset-8 overflow-hidden rounded-[2rem]"><img src="/assets/coffee-bet-reading-corner.jpg" alt="Harena Coffee reading corner" className="image-warmth size-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-forest/80 via-transparent to-transparent" /><div className="absolute bottom-12 left-12 max-w-md text-cream"><p className="font-display text-4xl leading-tight">Make every visit feel personal.</p><p className="mt-4 text-sm text-cream/65">Your menu, story and space — all in one place.</p></div></div>
      </section>
    </main>
  );
}
