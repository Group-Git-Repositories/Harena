import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

type Category = Database["public"]["Tables"]["categories"]["Row"];
type CategoryInsert = Database["public"]["Tables"]["categories"]["Insert"];
type CategoryUpdate = Database["public"]["Tables"]["categories"]["Update"];

type Product = Database["public"]["Tables"]["products"]["Row"];
type ProductInsert = Database["public"]["Tables"]["products"]["Insert"];
type ProductUpdate = Database["public"]["Tables"]["products"]["Update"];

type GalleryImage = Database["public"]["Tables"]["gallery_images"]["Row"];
type GalleryImageInsert = Database["public"]["Tables"]["gallery_images"]["Insert"];
type GalleryImageUpdate = Database["public"]["Tables"]["gallery_images"]["Update"];

type HomepageContent = Database["public"]["Tables"]["homepage_contents"]["Row"];
type HomepageContentUpdate = Database["public"]["Tables"]["homepage_contents"]["Update"];

type AboutContent = Database["public"]["Tables"]["about_contents"]["Row"];
type AboutContentUpdate = Database["public"]["Tables"]["about_contents"]["Update"];

type SiteSettings = Database["public"]["Tables"]["site_settings"]["Row"];
type SiteSettingsUpdate = Database["public"]["Tables"]["site_settings"]["Update"];

// Categories
export const getCategories = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("categories")
      .select("*")
      .order("display_order");
    if (error) throw error;
    return data;
  });

export const createCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: CategoryInsert) => data)
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabase
      .from("categories")
      .insert(data)
      .select()
      .single();
    if (error) throw error;
    return result;
  });

export const updateCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { id: string; updates: CategoryUpdate }) => data)
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabase
      .from("categories")
      .update(data.updates)
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw error;
    return result;
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { id: string }) => data)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("categories")
      .delete()
      .eq("id", data.id);
    if (error) throw error;
    return { success: true };
  });

// Products
export const getProducts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("products")
      .select("*, categories(*)")
      .order("display_order");
    if (error) throw error;
    return data;
  });

export const createProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: ProductInsert) => data)
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabase
      .from("products")
      .insert(data)
      .select()
      .single();
    if (error) throw error;
    return result;
  });

export const updateProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { id: string; updates: ProductUpdate }) => data)
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabase
      .from("products")
      .update(data.updates)
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw error;
    return result;
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { id: string }) => data)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("products")
      .delete()
      .eq("id", data.id);
    if (error) throw error;
    return { success: true };
  });

// Gallery
export const getGalleryImages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("gallery_images")
      .select("*")
      .order("display_order");
    if (error) throw error;
    return data;
  });

export const createGalleryImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: GalleryImageInsert) => data)
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabase
      .from("gallery_images")
      .insert(data)
      .select()
      .single();
    if (error) throw error;
    return result;
  });

export const updateGalleryImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { id: string; updates: GalleryImageUpdate }) => data)
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabase
      .from("gallery_images")
      .update(data.updates)
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw error;
    return result;
  });

export const deleteGalleryImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: { id: string }) => data)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("gallery_images")
      .delete()
      .eq("id", data.id);
    if (error) throw error;
    return { success: true };
  });

// Homepage
export const getHomepageContent = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("homepage_contents")
      .select("*")
      .eq("id", true)
      .single();
    if (error) throw error;
    return data;
  });

export const updateHomepageContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: HomepageContentUpdate) => data)
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabase
      .from("homepage_contents")
      .update(data)
      .eq("id", true)
      .select()
      .single();
    if (error) throw error;
    return result;
  });

// About
export const getAboutContent = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("about_contents")
      .select("*")
      .eq("id", true)
      .single();
    if (error) throw error;
    return data;
  });

export const updateAboutContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: AboutContentUpdate) => data)
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabase
      .from("about_contents")
      .update(data)
      .eq("id", true)
      .select()
      .single();
    if (error) throw error;
    return result;
  });

// Settings
export const getSiteSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("site_settings")
      .select("*")
      .eq("id", true)
      .single();
    if (error) throw error;
    return data;
  });

export const updateSiteSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: SiteSettingsUpdate) => data)
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabase
      .from("site_settings")
      .update(data)
      .eq("id", true)
      .select()
      .single();
    if (error) throw error;
    return result;
  });
