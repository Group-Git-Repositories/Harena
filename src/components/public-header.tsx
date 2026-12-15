import { Link } from "@tanstack/react-router";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { useApp } from "@/components/app-provider";
import { Brand } from "@/components/brand";
import { cn } from "@/lib/utils";

export function PublicHeader({ overHero = false }: { overHero?: boolean }) {
  const { t, language, setLanguage, theme, toggleTheme } = useApp();
  const [open, setOpen] = useState(false);
  const navigation = [
    { to: "/", label: t.home },
    { to: "/menu", label: t.menu },
    { to: "/about", label: t.story },
    { to: "/gallery", label: t.gallery },
  ] as const;

  return (
    <>
      <header className={cn("z-40 w-full", overHero ? "absolute inset-x-0 top-0" : "sticky top-0 glass-panel border-b") }>
        <div className="mx-auto flex h-24 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Brand inverse={overHero} />
          <nav className={cn("hidden items-center gap-8 lg:flex", overHero ? "text-cream/80" : "text-foreground/75")} aria-label="Main navigation">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                activeProps={{ className: overHero ? "text-gold" : "text-primary" }}
                className="relative py-2 text-xs font-medium tracking-wide transition-opacity hover:opacity-65"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLanguage(language === "en" ? "am" : "en")}
              className={cn("min-h-11 rounded-full px-3 text-xs font-semibold transition-colors", overHero ? "text-cream hover:bg-cream/10" : "hover:bg-secondary")}
              aria-label="Change language"
            >
              {t.language}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className={cn("flex size-11 items-center justify-center rounded-full transition-colors", overHero ? "text-cream hover:bg-cream/10" : "hover:bg-secondary")}
              aria-label={theme === "light" ? t.dark : t.light}
            >
              {theme === "light" ? <Moon className="size-4" /> : <Sun className="size-4" />}
            </button>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className={cn("flex size-11 items-center justify-center rounded-full lg:hidden", overHero ? "text-cream" : "text-foreground")}
              aria-label="Open navigation"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 hero-surface p-6 text-cream"
          >
            <div className="flex items-center justify-between">
              <Brand inverse />
              <button onClick={() => setOpen(false)} className="flex size-12 items-center justify-center rounded-full border border-cream/20" aria-label={t.close}>
                <X className="size-5" />
              </button>
            </div>
            <nav className="mt-20 flex flex-col" aria-label="Mobile navigation">
              {navigation.map((item, index) => (
                <motion.div key={item.to} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.06 }}>
                  <Link to={item.to} onClick={() => setOpen(false)} className="border-b border-cream/15 py-5 font-display text-4xl">
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <p className="absolute bottom-10 left-6 eyebrow text-cream/50">Coffee, company & calm</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
