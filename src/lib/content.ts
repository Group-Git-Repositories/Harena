import type { Tables } from "@/integrations/supabase/types";

export type Category = Tables<"categories">;
export type Product = Tables<"products">;
export type GalleryImage = Tables<"gallery_images">;
export type HomepageContent = Tables<"homepage_contents">;
export type AboutContent = Tables<"about_contents">;
export type SiteSettings = Tables<"site_settings">;
export type Language = "en" | "am";

export type PublicContent = {
  categories: Category[];
  products: Product[];
  gallery: GalleryImage[];
  homepage: HomepageContent;
  about: AboutContent;
  settings: SiteSettings;
};

export function localized(
  language: Language,
  values: { en: string | null | undefined; am: string | null | undefined },
) {
  return (language === "am" ? values.am : values.en) || values.en || values.am || "";
}

export function formatPrice(price: number, language: Language = "en") {
  return `${new Intl.NumberFormat(language === "am" ? "am-ET" : "en-US", {
    maximumFractionDigits: 0,
  }).format(price)} ETB`;
}
