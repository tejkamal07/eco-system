import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type FollowTarget = "creator" | "startup";

/**
 * Unified follow hook for creators and startups.
 * - For real UUIDs, persists to `creator_followers` or `startup_followers`.
 * - For demo/seed cards (non-UUID ids), keeps an optimistic local toggle so the UI still feels alive.
 */
export function useFollow(target: FollowTarget, targetId: string | undefined, seedCount = 0) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(seedCount);
  const [loading, setLoading] = useState(false);

  const table = target === "creator" ? "creator_followers" : "startup_followers";
  const idColumn = target === "creator" ? "creator_id" : "startup_id";
  const isRealId = !!targetId && UUID_RE.test(targetId);

  useEffect(() => {
    if (!isRealId || !targetId) return;
    let cancelled = false;
    (async () => {
      const { count } = await supabase
        .from(table as any)
        .select("id", { count: "exact", head: true })
        .eq(idColumn, targetId);
      if (!cancelled) setFollowerCount(count ?? 0);

      if (user) {
        const { data } = await supabase
          .from(table as any)
          .select("id")
          .eq(idColumn, targetId)
          .eq("user_id", user.id)
          .maybeSingle();
        if (!cancelled) setIsFollowing(!!data);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [targetId, user, isRealId, table, idColumn]);

  const toggle = useCallback(async () => {
    if (!user) {
      toast.info(`Sign in to follow ${target}s`);
      navigate("/login");
      return;
    }
    if (!targetId || loading) return;

    const wasFollowing = isFollowing;
    setLoading(true);
    setIsFollowing(!wasFollowing);
    setFollowerCount((c) => c + (wasFollowing ? -1 : 1));

    if (!isRealId) {
      toast.success(wasFollowing ? "Unfollowed" : "Following");
      setLoading(false);
      return;
    }

    try {
      if (wasFollowing) {
        const { error } = await supabase
          .from(table as any)
          .delete()
          .eq(idColumn, targetId)
          .eq("user_id", user.id);
        if (error) throw error;
        toast.success("Unfollowed");
      } else {
        const { error } = await supabase
          .from(table as any)
          .insert({ [idColumn]: targetId, user_id: user.id } as any);
        if (error) throw error;
        toast.success("Following");
      }
    } catch (e) {
      setIsFollowing(wasFollowing);
      setFollowerCount((c) => c + (wasFollowing ? 1 : -1));
      toast.error("Couldn't update follow. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [user, targetId, isFollowing, loading, navigate, isRealId, table, idColumn, target]);

  return { isFollowing, followerCount, toggle, loading };
}
