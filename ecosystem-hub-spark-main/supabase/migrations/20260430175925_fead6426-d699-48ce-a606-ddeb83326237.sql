
-- Tighten security_events insert
DROP POLICY IF EXISTS "System inserts security" ON public.security_events;
CREATE POLICY "Authenticated insert own security event" ON public.security_events
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- Restrict EXECUTE on the SECURITY DEFINER functions
REVOKE EXECUTE ON FUNCTION public.admin_send_broadcast(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_send_broadcast(text, text, text) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.log_signup_security_event() FROM PUBLIC, anon, authenticated;
-- Only the trigger (runs as table owner) needs it; no role grants required.
