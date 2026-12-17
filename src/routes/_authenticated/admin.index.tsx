import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { getCategories, getProducts, getGalleryImages } from "@/lib/admin-functions";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const { data: categories } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => getCategories(),
  });
  const { data: products } = useQuery({
    queryKey: ["admin-products"],
    queryFn: () => getProducts(),
  });
  const { data: gallery } = useQuery({
    queryKey: ["admin-gallery"],
    queryFn: () => getGalleryImages(),
  });

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Dashboard</h2>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">Categories</p>
          <p className="mt-2 text-3xl font-semibold">{categories?.length ?? 0}</p>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">Products</p>
          <p className="mt-2 text-3xl font-semibold">{products?.length ?? 0}</p>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">Gallery Images</p>
          <p className="mt-2 text-3xl font-semibold">{gallery?.length ?? 0}</p>
        </div>
      </div>
    </div>
  );
}
