import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export type SavedItemType = "startup" | "event" | "creator" | "project" | "post";

export type SavedItem = {
  id: string;
  user_id: string;
  item_type: SavedItemType;
  item_id: string;
  saved_at: string;
};

export const useSavedItems = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchItems = useCallback(async () => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from("saved_items")
      .select("*")
      .eq("user_id", user.id)
      .order("saved_at", { ascending: false });
    if (!error && data) setItems(data as SavedItem[]);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // Realtime sync
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`saved_items:${user.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "saved_items", filter: `user_id=eq.${user.id}` },
        () => fetchItems()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchItems]);

  const isSaved = useCallback(
    (item_type: SavedItemType, item_id: string) =>
      items.some((i) => i.item_type === item_type && i.item_id === item_id),
    [items]
  );

  const toggleSave = useCallback(
    async (item_type: SavedItemType, item_id: string) => {
      if (!user) {
        toast.error("Please log in to save items");
        return;
      }
      const existing = items.find((i) => i.item_type === item_type && i.item_id === item_id);
      if (existing) {
        const { error } = await supabase.from("saved_items").delete().eq("id", existing.id);
        if (error) toast.error("Failed to remove");
        else toast.success("Removed from saved");
      } else {
        const { error } = await supabase
          .from("saved_items")
          .insert({ user_id: user.id, item_type, item_id });
        if (error) toast.error("Failed to save");
        else toast.success("Saved!");
      }
    },
    [user, items]
  );

  const remove = useCallback(async (id: string) => {
    const { error } = await supabase.from("saved_items").delete().eq("id", id);
    if (error) toast.error("Failed to remove");
    else toast.success("Removed");
  }, []);

  return { items, loading, isSaved, toggleSave, remove, refresh: fetchItems };
};
