import { Clock3, MapPin, Phone } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { Brand } from "@/components/brand";
import { useApp } from "@/components/app-provider";
import { localized, type SiteSettings } from "@/lib/content";

export function PublicFooter({ settings }: { settings: SiteSettings }) {
  const { t, language } = useApp();
  const phoneIsPlaceholder = settings.phone.toLowerCase().includes("confirmed");
  return (
    <footer className="hero-surface text-cream">
      <div className="mx-auto max-w-[1440px] px-6 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="grid gap-12 border-b border-cream/15 pb-14 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <Brand inverse />
            <p className="mt-6 max-w-sm text-sm leading-7 text-cream/65">
              {localized(language, { en: settings.footer_description_en, am: settings.footer_description_am })}
            </p>
          </div>
          <div>
            <p className="eyebrow text-gold">{t.visit}</p>
            <div className="mt-6 space-y-5 text-sm text-cream/70">
              <div className="flex gap-3"><Clock3 className="mt-0.5 size-4 shrink-0 text-gold" /><span>{localized(language, { en: settings.opening_hours_en, am: settings.opening_hours_am })}</span></div>
              <div className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-gold" /><span>{localized(language, { en: settings.location_en, am: settings.location_am })}</span></div>
            </div>
          </div>
          <div>
            <p className="eyebrow text-gold">{t.contact}</p>
            <div className="mt-6 flex items-start gap-3 text-sm text-cream/70">
              <Phone className="mt-0.5 size-4 shrink-0 text-gold" />
              {phoneIsPlaceholder ? <span>{settings.phone}</span> : <a href={`tel:${settings.phone}`} className="hover:text-gold">{settings.phone}</a>}
            </div>
            <nav className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-xs text-cream/60">
              <Link to="/menu" className="hover:text-gold">{t.menu}</Link>
              <Link to="/about" className="hover:text-gold">{t.story}</Link>
              <Link to="/gallery" className="hover:text-gold">{t.gallery}</Link>
            </nav>
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-7 text-[0.68rem] tracking-wide text-cream/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Harena Coffee. {t.rights}</p>
          <p>Ethiopian coffee, thoughtfully served.</p>
        </div>
      </div>
    </footer>
  );
}
