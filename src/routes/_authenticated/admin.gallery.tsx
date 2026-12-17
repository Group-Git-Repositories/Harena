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
import { getGalleryImages, createGalleryImage, updateGalleryImage, deleteGalleryImage } from "@/lib/admin-functions";

const gallerySchema = z.object({
  image_url: z.string().min(1),
  caption_en: z.string().min(1),
  caption_am: z.string().min(1),
  alt_en: z.string().min(1),
  alt_am: z.string().min(1),
  display_order: z.number().min(0),
  is_published: z.boolean(),
});

export const Route = createFileRoute("/_authenticated/admin/gallery")({
  component: GalleryAdmin,
});

function GalleryAdmin() {
  const queryClient = useQueryClient();
  const { data: images, isLoading } = useQuery({
    queryKey: ["admin-gallery"] as any,
    queryFn: () => getGalleryImages(),
  });

  const [editing, setEditing] = useState<any>(null);
  const [open, setOpen] = useState(false);

  const createMutation = useMutation({
    mutationFn: createGalleryImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-gallery"] as any });
      toast.success("Image added");
      setOpen(false);
    },
    onError: (error: any) => toast.error(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: updateGalleryImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-gallery"] as any });
      toast.success("Image updated");
      setOpen(false);
      setEditing(null);
    },
    onError: (error: any) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteGalleryImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-gallery"] as any });
      toast.success("Image deleted");
    },
    onError: (error: any) => toast.error(error.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      image_url: formData.get("image_url") as string,
      caption_en: formData.get("caption_en") as string,
      caption_am: formData.get("caption_am") as string,
      alt_en: formData.get("alt_en") as string,
      alt_am: formData.get("alt_am") as string,
      display_order: Number(formData.get("display_order")),
      is_published: formData.get("is_published") === "true",
    };
    const parsed = gallerySchema.safeParse(data);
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
        <h2 className="text-2xl font-semibold">Gallery</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditing(null)}>
              <Plus className="size-4 mr-2" />
              Add Image
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Image" : "Add Image"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Image URL</Label>
                <Input name="image_url" defaultValue={editing?.image_url} required />
              </div>
              <div>
                <Label>Caption (English)</Label>
                <Input name="caption_en" defaultValue={editing?.caption_en} required />
              </div>
              <div>
                <Label>Caption (Amharic)</Label>
                <Input name="caption_am" defaultValue={editing?.caption_am} required />
              </div>
              <div>
                <Label>Alt Text (English)</Label>
                <Input name="alt_en" defaultValue={editing?.alt_en} required />
              </div>
              <div>
                <Label>Alt Text (Amharic)</Label>
                <Input name="alt_am" defaultValue={editing?.alt_am} required />
              </div>
              <div>
                <Label>Display Order</Label>
                <Input name="display_order" type="number" defaultValue={editing?.display_order ?? 0} required />
              </div>
              <div>
                <Label>Published</Label>
                <select name="is_published" defaultValue={editing?.is_published ?? true ? "true" : "false"} className="w-full h-10 rounded-md border px-3">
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
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {images?.map((img) => (
          <div key={img.id} className="border rounded-lg overflow-hidden">
            <img src={img.image_url} alt={img.alt_en} className="w-full h-48 object-cover" />
            <div className="p-4">
              <p className="font-medium">{img.caption_en}</p>
              <p className="text-sm text-muted-foreground">{img.caption_am}</p>
              <div className="mt-4 flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setEditing(img); setOpen(true); }}
                >
                  <Pencil className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteMutation.mutate({ id: img.id })}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
