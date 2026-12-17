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
import { getCategories, createCategory, updateCategory, deleteCategory } from "@/lib/admin-functions";

const categorySchema = z.object({
  slug: z.string().min(1),
  name_en: z.string().min(1),
  name_am: z.string().min(1),
  description_en: z.string().min(1),
  description_am: z.string().min(1),
  image_url: z.string().optional(),
  display_order: z.number().min(0),
  is_active: z.boolean(),
});

export const Route = createFileRoute("/_authenticated/admin/categories")({
  component: CategoriesAdmin,
});

function CategoriesAdmin() {
  const queryClient = useQueryClient();
  const { data: categories, isLoading } = useQuery({
    queryKey: ["admin-categories"] as any,
    queryFn: () => getCategories(),
  });

  const [editing, setEditing] = useState<any>(null);
  const [open, setOpen] = useState(false);

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] as any });
      toast.success("Category created");
      setOpen(false);
    },
    onError: (error: any) => toast.error(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: updateCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] as any });
      toast.success("Category updated");
      setOpen(false);
      setEditing(null);
    },
    onError: (error: any) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] as any });
      toast.success("Category deleted");
    },
    onError: (error: any) => toast.error(error.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      slug: formData.get("slug") as string,
      name_en: formData.get("name_en") as string,
      name_am: formData.get("name_am") as string,
      description_en: formData.get("description_en") as string,
      description_am: formData.get("description_am") as string,
      image_url: formData.get("image_url") as string | null,
      display_order: Number(formData.get("display_order")),
      is_active: formData.get("is_active") === "true",
    };
    const parsed = categorySchema.safeParse(data);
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
        <h2 className="text-2xl font-semibold">Categories</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditing(null)}>
              <Plus className="size-4 mr-2" />
              Add Category
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Category" : "Add Category"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Slug</Label>
                <Input name="slug" defaultValue={editing?.slug} required />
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
                <Label>Image URL</Label>
                <Input name="image_url" defaultValue={editing?.image_url ?? ""} />
              </div>
              <div>
                <Label>Display Order</Label>
                <Input name="display_order" type="number" defaultValue={editing?.display_order ?? 0} required />
              </div>
              <div>
                <Label>Active</Label>
                <select name="is_active" defaultValue={editing?.is_active ?? true ? "true" : "false"} className="w-full h-10 rounded-md border px-3">
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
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
              <th className="text-left p-4">Slug</th>
              <th className="text-left p-4">Order</th>
              <th className="text-left p-4">Active</th>
              <th className="text-right p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories?.map((cat) => (
              <tr key={cat.id} className="border-b">
                <td className="p-4">{cat.name_en}</td>
                <td className="p-4">{cat.slug}</td>
                <td className="p-4">{cat.display_order}</td>
                <td className="p-4">{cat.is_active ? "Yes" : "No"}</td>
                <td className="p-4 text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setEditing(cat); setOpen(true); }}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteMutation.mutate({ id: cat.id })}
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
