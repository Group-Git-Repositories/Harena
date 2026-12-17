import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSiteSettings, updateSiteSettings } from "@/lib/admin-functions";

const settingsSchema = z.object({
  phone: z.string().min(1),
  opening_hours_en: z.string().min(1),
  opening_hours_am: z.string().min(1),
  footer_description_en: z.string().min(1),
  footer_description_am: z.string().min(1),
  location_en: z.string().min(1),
  location_am: z.string().min(1),
  menu_notice_en: z.string().min(1),
  menu_notice_am: z.string().min(1),
});

export const Route = createFileRoute("/_authenticated/admin/settings")({
  component: SettingsAdmin,
});

function SettingsAdmin() {
  const queryClient = useQueryClient();
  const { data: settings, isLoading } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: () => getSiteSettings(),
  });

  const updateMutation = useMutation({
    mutationFn: updateSiteSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-settings"] as any });
      toast.success("Settings updated");
    },
    onError: (error: any) => toast.error(error.message),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      phone: formData.get("phone") as string,
      opening_hours_en: formData.get("opening_hours_en") as string,
      opening_hours_am: formData.get("opening_hours_am") as string,
      footer_description_en: formData.get("footer_description_en") as string,
      footer_description_am: formData.get("footer_description_am") as string,
      location_en: formData.get("location_en") as string,
      location_am: formData.get("location_am") as string,
      menu_notice_en: formData.get("menu_notice_en") as string,
      menu_notice_am: formData.get("menu_notice_am") as string,
    };
    const parsed = settingsSchema.safeParse(data);
    if (!parsed.success) {
      toast.error("Invalid form data");
      return;
    }
    updateMutation.mutate(parsed.data);
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Site Settings</h2>
      <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
        <div>
          <Label>Phone</Label>
          <Input name="phone" defaultValue={settings?.phone} required />
        </div>
        <div>
          <Label>Opening Hours (English)</Label>
          <Input name="opening_hours_en" defaultValue={settings?.opening_hours_en} required />
        </div>
        <div>
          <Label>Opening Hours (Amharic)</Label>
          <Input name="opening_hours_am" defaultValue={settings?.opening_hours_am} required />
        </div>
        <div>
          <Label>Location (English)</Label>
          <Input name="location_en" defaultValue={settings?.location_en} required />
        </div>
        <div>
          <Label>Location (Amharic)</Label>
          <Input name="location_am" defaultValue={settings?.location_am} required />
        </div>
        <div>
          <Label>Footer Description (English)</Label>
          <Input name="footer_description_en" defaultValue={settings?.footer_description_en} required />
        </div>
        <div>
          <Label>Footer Description (Amharic)</Label>
          <Input name="footer_description_am" defaultValue={settings?.footer_description_am} required />
        </div>
        <div>
          <Label>Menu Notice (English)</Label>
          <Input name="menu_notice_en" defaultValue={settings?.menu_notice_en} required />
        </div>
        <div>
          <Label>Menu Notice (Amharic)</Label>
          <Input name="menu_notice_am" defaultValue={settings?.menu_notice_am} required />
        </div>
        <Button type="submit" disabled={updateMutation.isPending}>
          {updateMutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </form>
    </div>
  );
}
