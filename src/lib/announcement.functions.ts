import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const AnnouncementSchema = z.object({
  title: z.string().trim().max(120),
  message: z.string().trim().max(500),
  active: z.boolean(),
});

export type Announcement = { title: string; message: string; active: boolean };

export const getAnnouncement = createServerFn({ method: "GET" }).handler(async () => {
  const { createServerPublicClient } = await import("@/lib/supabase-public.server");
  const { data, error } = await createServerPublicClient().from("site_content").select("value").eq("key", "announcement").maybeSingle();
  if (error) throw new Error(error.message);
  if (!data?.value) return null;
  try {
    const parsed = JSON.parse(data.value);
    const result = AnnouncementSchema.safeParse(parsed);
    return result.success && result.data.active && result.data.title && result.data.message ? result.data : null;
  } catch {
    return null;
  }
});

export const saveAnnouncement = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => AnnouncementSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("site_content").upsert(
      { key: "announcement", value: JSON.stringify(data) },
      { onConflict: "key" },
    );
    if (error) throw new Error(error.message);
    return { success: true };
  });
