import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

type AnyRecord = Record<string, any>;

interface Options {
  table: string;
  select?: string;
  orderBy?: { column: string; ascending?: boolean };
  limit?: number;
  filter?: (q: any) => any; // chain .eq/.in etc
  enabled?: boolean;
}

export function useRealtimeTable<T = AnyRecord>(opts: Options) {
  const { table, select = "*", orderBy, limit, filter, enabled = true } = opts;
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const filterRef = useRef(filter);
  filterRef.current = filter;

  const fetchAll = useCallback(async () => {
    if (!enabled) { setLoading(false); return; }
    let query: any = supabase.from(table as any).select(select);
    if (filterRef.current) query = filterRef.current(query);
    if (orderBy) query = query.order(orderBy.column, { ascending: orderBy.ascending ?? false });
    if (limit) query = query.limit(limit);
    const { data, error } = await query;
    if (error) setError(error.message);
    else setRows((data ?? []) as T[]);
    setLoading(false);
  }, [table, select, orderBy?.column, orderBy?.ascending, limit, enabled]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    if (!enabled) return;
    const channel = supabase
      .channel(`rt-${table}-${Math.random().toString(36).slice(2, 8)}`)
      .on("postgres_changes", { event: "*", schema: "public", table }, () => {
        fetchAll();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [table, enabled, fetchAll]);

  return { rows, loading, error, refetch: fetchAll };
}

export function useRealtimeCount(table: string, filter?: (q: any) => any, enabled = true) {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const filterRef = useRef(filter);
  filterRef.current = filter;

  const fetchCount = useCallback(async () => {
    if (!enabled) { setLoading(false); return; }
    let q: any = supabase.from(table as any).select("id", { count: "exact", head: true });
    if (filterRef.current) q = filterRef.current(q);
    const { count } = await q;
    setCount(count || 0);
    setLoading(false);
  }, [table, enabled]);

  useEffect(() => { fetchCount(); }, [fetchCount]);

  useEffect(() => {
    if (!enabled) return;
    const channel = supabase
      .channel(`rt-count-${table}-${Math.random().toString(36).slice(2, 8)}`)
      .on("postgres_changes", { event: "*", schema: "public", table }, () => fetchCount())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [table, enabled, fetchCount]);

  return { count, loading };
}
