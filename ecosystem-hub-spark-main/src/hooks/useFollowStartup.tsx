// Backward-compatible alias. Prefer `useFollow("startup", id, seedCount)` going forward.
import { useFollow } from "@/hooks/useFollow";

export function useFollowStartup(startupId: string | undefined, seedCount = 0) {
  return useFollow("startup", startupId, seedCount);
}
