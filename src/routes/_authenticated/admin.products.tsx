import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getCategories, getProducts, createProduct, updateProduct, deleteProduct } from "@/lib/admin-functions";

const productSchema = z.object({
  category_id: z.string().uuid(),
  name_en: z.string().min(1),
  name_am: z.string().min(1),
  description_en: z.string().min(1),
  description_am: z.string().min(1),
  price: z.number().min(0),
  image_url: z.string().optional(),
  is_featured: z.boolean(),
  is_available: z.boolean(),
  is_published: z.boolean(),
  display_order: z.number().min(0),
});

export const Route = createFileRoute("/_authenticated/admin/products")({
  component: ProductsAdmin,
});

function ProductsAdmin() {
  const queryClient = useQueryClient();
  const { data: categories } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => getCategories(),
  });
  const { data: products, isLoading } = useQuery({
    queryKey: ["admin-products"] as any,
    queryFn: () => getProducts(),
  });

  const [editing, setEditing] = useState<any>(null);
  const [open, setOpen] = useState(false);

  const createMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] as any });
      toast.success("Product created");
      setOpen(false);
    },
    onError: (error: any) => toast.error(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: updateProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] as any });
      toast.success("Product updated");
      setOpen(false);
      setEditing(null);
    },
    onError: (error: any) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] as any });
      toast.success("Product deleted");
    },
    onError: (error: any) => toast.error(error.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      category_id: formData.get("category_id") as string,
      name_en: formData.get("name_en") as string,
      name_am: formData.get("name_am") as string,
      description_en: formData.get("description_en") as string,
      description_am: formData.get("description_am") as string,
      price: Number(formData.get("price")),
      image_url: formData.get("image_url") as string | null,
      is_featured: formData.get("is_featured") === "true",
      is_available: formData.get("is_available") === "true",
      is_published: formData.get("is_published") === "true",
      display_order: Number(formData.get("display_order")),
    };
    const parsed = productSchema.safeParse(data);
    if (!parsed.success) {
      toast.error("Invalid form data");
      return;
    }
    if (editing) {
      updateMutation.mutate({ id: editing.id, updates: parsed.data });
    } else {
      createMutation.mutate(parsed.data);
    }
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">Products</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditing(null)}>
              <Plus className="size-4 mr-2" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Product" : "Add Product"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Category</Label>
                <Select name="category_id" defaultValue={editing?.category_id} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name_en}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Name (English)</Label>
                <Input name="name_en" defaultValue={editing?.name_en} required />
              </div>
              <div>
                <Label>Name (Amharic)</Label>
                <Input name="name_am" defaultValue={editing?.name_am} required />
              </div>
              <div>
                <Label>Description (English)</Label>
                <Input name="description_en" defaultValue={editing?.description_en} required />
              </div>
              <div>
                <Label>Description (Amharic)</Label>
                <Input name="description_am" defaultValue={editing?.description_am} required />
              </div>
              <div>
                <Label>Price</Label>
                <Input name="price" type="number" step="0.01" defaultValue={editing?.price} required />
              </div>
              <div>
                <Label>Image URL</Label>
                <Input name="image_url" defaultValue={editing?.image_url ?? ""} />
              </div>
              <div>
                <Label>Display Order</Label>
                <Input name="display_order" type="number" defaultValue={editing?.display_order ?? 0} required />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Featured</Label>
                  <select name="is_featured" defaultValue={editing?.is_featured ?? false ? "true" : "false"} className="w-full h-10 rounded-md border px-3">
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>
                <div>
                  <Label>Available</Label>
                  <select name="is_available" defaultValue={editing?.is_available ?? true ? "true" : "false"} className="w-full h-10 rounded-md border px-3">
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>
                <div>
                  <Label>Published</Label>
                  <select name="is_published" defaultValue={editing?.is_published ?? true ? "true" : "false"} className="w-full h-10 rounded-md border px-3">
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>
              </div>
              <Button type="submit" className="w-full">
                {editing ? "Update" : "Create"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="border rounded-lg">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="text-left p-4">Name</th>
              <th className="text-left p-4">Category</th>
              <th className="text-left p-4">Price</th>
              <th className="text-left p-4">Featured</th>
              <th className="text-left p-4">Published</th>
              <th className="text-right p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products?.map((prod) => (
              <tr key={prod.id} className="border-b">
                <td className="p-4">{prod.name_en}</td>
                <td className="p-4">{prod.categories?.name_en}</td>
                <td className="p-4">{prod.price}</td>
                <td className="p-4">{prod.is_featured ? "Yes" : "No"}</td>
                <td className="p-4">{prod.is_published ? "Yes" : "No"}</td>
                <td className="p-4 text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setEditing(prod); setOpen(true); }}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteMutation.mutate({ id: prod.id })}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
