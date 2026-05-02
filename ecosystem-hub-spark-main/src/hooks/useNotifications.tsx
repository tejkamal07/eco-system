import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export type NotificationType = "follow" | "event" | "application" | "post" | "system" | "mention";

export type NotificationItem = {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  description: string;
  redirect_url: string | null;
  is_read: boolean;
  created_at: string;
};

export const useNotifications = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load notifications");
      setLoading(false);
      return;
    }

    setItems((data || []) as NotificationItem[]);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`notifications:${user.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` },
        (payload) => {
          const row = payload.new as NotificationItem;
          // Toast only for fresh notifications (not initial seed batch)
          if (row && !row.is_read) {
            toast.message(row.title || "New notification", {
              description: row.description,
            });
          }
          fetchNotifications();
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` },
        () => fetchNotifications()
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` },
        () => fetchNotifications()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchNotifications, user]);

  const unreadCount = useMemo(() => items.filter((item) => !item.is_read).length, [items]);

  const markAsRead = useCallback(async (id: string) => {
    const { error } = await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    if (error) toast.error("Couldn't update notification");
  }, []);

  const markAllAsRead = useCallback(async () => {
    if (!user || unreadCount === 0) return;
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", user.id)
      .eq("is_read", false);
    if (error) toast.error("Couldn't mark all as read");
    else toast.success("All notifications marked as read");
  }, [unreadCount, user]);

  const removeOne = useCallback(async (id: string) => {
    const { error } = await supabase.from("notifications").delete().eq("id", id);
    if (error) toast.error("Couldn't remove notification");
  }, []);

  const clearAll = useCallback(async () => {
    if (!user || items.length === 0) return;
    const { error } = await supabase.from("notifications").delete().eq("user_id", user.id);
    if (error) toast.error("Couldn't clear notifications");
    else toast.success("All notifications cleared");
  }, [items.length, user]);

  return { items, loading, unreadCount, markAsRead, markAllAsRead, removeOne, clearAll, refresh: fetchNotifications };
};
