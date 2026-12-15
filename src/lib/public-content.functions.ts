import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { queryOptions } from "@tanstack/react-query";

import type { Database } from "@/integrations/supabase/types";
import type { PublicContent } from "@/lib/content";

export const getPublicContent = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicContent> => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const supabase = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
            headers.delete("Authorization");
          }
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });

    const [categories, products, gallery, homepage, about, settings] = await Promise.all([
      supabase.from("categories").select("*").eq("is_active", true).order("display_order").limit(50),
      supabase.from("products").select("*").eq("is_published", true).order("display_order").limit(300),
      supabase.from("gallery_images").select("*").eq("is_published", true).order("display_order").limit(100),
      supabase.from("homepage_contents").select("*").eq("id", true).single(),
      supabase.from("about_contents").select("*").eq("id", true).single(),
      supabase.from("site_settings").select("*").eq("id", true).single(),
    ]);

    const failure = [categories, products, gallery, homepage, about, settings].find((result) => result.error);
    if (failure?.error || !categories.data || !products.data || !gallery.data || !homepage.data || !about.data || !settings.data) {
      console.error("Unable to load Harena Coffee content", failure?.error);
      throw new Error("Harena Coffee content is temporarily unavailable.");
    }

    const resolveImage = async (value: string | null) => {
      if (!value?.startsWith("storage://")) return value;
      const withoutScheme = value.slice("storage://".length);
      const separator = withoutScheme.indexOf("/");
      const bucket = withoutScheme.slice(0, separator);
      const path = withoutScheme.slice(separator + 1);
      const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
      if (error) {
        console.error("Unable to sign media URL", error);
        return null;
      }
      return data.signedUrl;
    };

    const [resolvedCategories, resolvedProducts, resolvedGallery, heroImage, aboutImage, secondaryImage] =
      await Promise.all([
        Promise.all(categories.data.map(async (item) => ({ ...item, image_url: await resolveImage(item.image_url) }))),
        Promise.all(products.data.map(async (item) => ({ ...item, image_url: await resolveImage(item.image_url) }))),
        Promise.all(gallery.data.map(async (item) => ({ ...item, image_url: (await resolveImage(item.image_url)) || item.image_url }))),
        resolveImage(homepage.data.hero_image_url),
        resolveImage(about.data.image_url),
        resolveImage(about.data.secondary_image_url),
      ]);

    return {
      categories: resolvedCategories,
      products: resolvedProducts,
      gallery: resolvedGallery,
      homepage: { ...homepage.data, hero_image_url: heroImage },
      about: { ...about.data, image_url: aboutImage, secondary_image_url: secondaryImage },
      settings: settings.data,
    };
  },
);

export const publicContentQuery = queryOptions({
  queryKey: ["public-content"],
  queryFn: () => getPublicContent(),
  staleTime: 60_000,
});
