import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getHomepageContent, updateHomepageContent } from "@/lib/admin-functions";

const homepageSchema = z.object({
  hero_headline_en: z.string().min(1),
  hero_headline_am: z.string().min(1),
  hero_description_en: z.string().min(1),
  hero_description_am: z.string().min(1),
  welcome_en: z.string().min(1),
  welcome_am: z.string().min(1),
  cta_en: z.string().min(1),
  cta_am: z.string().min(1),
  hero_image_url: z.string().optional(),
});

export const Route = createFileRoute("/_authenticated/admin/homepage")({
  component: HomepageAdmin,
});

function HomepageAdmin() {
  const queryClient = useQueryClient();
  const { data: content, isLoading } = useQuery({
    queryKey: ["admin-homepage"],
    queryFn: () => getHomepageContent(),
  });

  const updateMutation = useMutation({
    mutationFn: updateHomepageContent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-homepage"] as any });
      toast.success("Homepage updated");
    },
    onError: (error: any) => toast.error(error.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      hero_headline_en: formData.get("hero_headline_en") as string,
      hero_headline_am: formData.get("hero_headline_am") as string,
      hero_description_en: formData.get("hero_description_en") as string,
      hero_description_am: formData.get("hero_description_am") as string,
      welcome_en: formData.get("welcome_en") as string,
      welcome_am: formData.get("welcome_am") as string,
      cta_en: formData.get("cta_en") as string,
      cta_am: formData.get("cta_am") as string,
      hero_image_url: formData.get("hero_image_url") as string | null,
    };
    const parsed = homepageSchema.safeParse(data);
    if (!parsed.success) {
      toast.error("Invalid form data");
      return;
    }
    updateMutation.mutate(parsed.data);
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Homepage Content</h2>
      <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
        <div>
          <Label>Hero Headline (English)</Label>
          <Input name="hero_headline_en" defaultValue={content?.hero_headline_en} required />
        </div>
        <div>
          <Label>Hero Headline (Amharic)</Label>
          <Input name="hero_headline_am" defaultValue={content?.hero_headline_am} required />
        </div>
        <div>
          <Label>Hero Description (English)</Label>
          <Input name="hero_description_en" defaultValue={content?.hero_description_en} required />
        </div>
        <div>
          <Label>Hero Description (Amharic)</Label>
          <Input name="hero_description_am" defaultValue={content?.hero_description_am} required />
        </div>
        <div>
          <Label>Welcome (English)</Label>
          <Input name="welcome_en" defaultValue={content?.welcome_en} required />
        </div>
        <div>
          <Label>Welcome (Amharic)</Label>
          <Input name="welcome_am" defaultValue={content?.welcome_am} required />
        </div>
        <div>
          <Label>CTA (English)</Label>
          <Input name="cta_en" defaultValue={content?.cta_en} required />
        </div>
        <div>
          <Label>CTA (Amharic)</Label>
          <Input name="cta_am" defaultValue={content?.cta_am} required />
        </div>
        <div>
          <Label>Hero Image URL</Label>
          <Input name="hero_image_url" defaultValue={content?.hero_image_url ?? ""} />
        </div>
        <Button type="submit" disabled={updateMutation.isPending}>
          {updateMutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </form>
    </div>
  );
}
