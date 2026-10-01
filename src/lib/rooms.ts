import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import deluxe from "@/assets/room-deluxe.jpg";
import executive from "@/assets/room-executive.jpg";
import suite from "@/assets/room-suite.jpg";

export const roomImages: Record<string, string> = {
  "deluxe-double": deluxe,
  "executive-king": executive,
  "bfssquare-suite": suite,
};
export const roomImage = (slug: string) => roomImages[slug] ?? deluxe;

export const roomsQuery = queryOptions({
  queryKey: ["rooms"],
  queryFn: async () => {
    const { data, error } = await supabase.from("rooms").select("*").eq("active", true).order("sort");
    if (error) throw error;
    return data;
  },
});

export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  queryFn: async () => {
    const { data, error } = await supabase.from("settings").select("*").eq("id", 1).single();
    if (error) throw error;
    return data;
  },
});
