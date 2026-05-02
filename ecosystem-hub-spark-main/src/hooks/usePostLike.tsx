import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type LikeItemType = "startup_post" | "creator_content";

/**
 * Like/unlike toggle backed by the `post_likes` table.
 * Demo cards (non-UUID ids) get an optimistic local toggle only.
 */
export function usePostLike(itemId: string | undefined, itemType: LikeItemType, seedCount = 0) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(seedCount);
  const [loading, setLoading] = useState(false);

  const isRealId = !!itemId && UUID_RE.test(itemId);

  useEffect(() => {
    if (!isRealId || !itemId) return;
    let cancelled = false;
    (async () => {
      const { count } = await supabase
        .from("post_likes")
        .select("id", { count: "exact", head: true })
        .eq("item_id", itemId)
        .eq("item_type", itemType);
      if (!cancelled) setLikeCount(count ?? 0);

      if (user) {
        const { data } = await supabase
          .from("post_likes")
          .select("id")
          .eq("item_id", itemId)
          .eq("item_type", itemType)
          .eq("user_id", user.id)
          .maybeSingle();
        if (!cancelled) setIsLiked(!!data);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [itemId, itemType, user, isRealId]);

  const toggle = useCallback(async () => {
    if (!user) {
      toast.info("Sign in to like posts");
      navigate("/login");
      return;
    }
    if (!itemId || loading) return;

    const wasLiked = isLiked;
    setLoading(true);
    setIsLiked(!wasLiked);
    setLikeCount((c) => c + (wasLiked ? -1 : 1));

    if (!isRealId) {
      setLoading(false);
      return;
    }

    try {
      if (wasLiked) {
        const { error } = await supabase
          .from("post_likes")
          .delete()
          .eq("item_id", itemId)
          .eq("item_type", itemType)
          .eq("user_id", user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("post_likes")
          .insert({ item_id: itemId, item_type: itemType, user_id: user.id });
        if (error) throw error;
      }
    } catch (e) {
      setIsLiked(wasLiked);
      setLikeCount((c) => c + (wasLiked ? 1 : -1));
      toast.error("Couldn't update like. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [user, itemId, itemType, isLiked, loading, navigate, isRealId]);

  return { isLiked, likeCount, toggle, loading };
}
