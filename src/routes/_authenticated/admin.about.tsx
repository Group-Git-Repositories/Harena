import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAboutContent, updateAboutContent } from "@/lib/admin-functions";

const aboutSchema = z.object({
  title_en: z.string().min(1),
  title_am: z.string().min(1),
  story_en: z.string().min(1),
  story_am: z.string().min(1),
  atmosphere_en: z.string().min(1),
  atmosphere_am: z.string().min(1),
  image_url: z.string().optional(),
  secondary_image_url: z.string().optional(),
});

export const Route = createFileRoute("/_authenticated/admin/about")({
  component: AboutAdmin,
});

function AboutAdmin() {
  const queryClient = useQueryClient();
  const { data: content, isLoading } = useQuery({
    queryKey: ["admin-about"],
    queryFn: () => getAboutContent(),
  });

  const updateMutation = useMutation({
    mutationFn: updateAboutContent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-about"] as any });
      toast.success("About page updated");
    },
    onError: (error: any) => toast.error(error.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      title_en: formData.get("title_en") as string,
      title_am: formData.get("title_am") as string,
      story_en: formData.get("story_en") as string,
      story_am: formData.get("story_am") as string,
      atmosphere_en: formData.get("atmosphere_en") as string,
      atmosphere_am: formData.get("atmosphere_am") as string,
      image_url: formData.get("image_url") as string | null,
      secondary_image_url: formData.get("secondary_image_url") as string | null,
    };
    const parsed = aboutSchema.safeParse(data);
    if (!parsed.success) {
      toast.error("Invalid form data");
      return;
    }
    updateMutation.mutate(parsed.data);
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">About Page Content</h2>
      <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
        <div>
          <Label>Title (English)</Label>
          <Input name="title_en" defaultValue={content?.title_en} required />
        </div>
        <div>
          <Label>Title (Amharic)</Label>
          <Input name="title_am" defaultValue={content?.title_am} required />
        </div>
        <div>
          <Label>Story (English)</Label>
          <Input name="story_en" defaultValue={content?.story_en} required />
        </div>
        <div>
          <Label>Story (Amharic)</Label>
          <Input name="story_am" defaultValue={content?.story_am} required />
        </div>
        <div>
          <Label>Atmosphere (English)</Label>
          <Input name="atmosphere_en" defaultValue={content?.atmosphere_en} required />
        </div>
        <div>
          <Label>Atmosphere (Amharic)</Label>
          <Input name="atmosphere_am" defaultValue={content?.atmosphere_am} required />
        </div>
        <div>
          <Label>Image URL</Label>
          <Input name="image_url" defaultValue={content?.image_url ?? ""} />
        </div>
        <div>
          <Label>Secondary Image URL</Label>
          <Input name="secondary_image_url" defaultValue={content?.secondary_image_url ?? ""} />
        </div>
        <Button type="submit" disabled={updateMutation.isPending}>
          {updateMutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </form>
    </div>
  );
}
