REVOKE EXECUTE ON FUNCTION public.notify_creator_new_follower() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.notify_creator_new_follower() FROM anon;
REVOKE EXECUTE ON FUNCTION public.notify_creator_new_follower() FROM authenticated;

REVOKE EXECUTE ON FUNCTION public.notify_conversation_message() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.notify_conversation_message() FROM anon;
REVOKE EXECUTE ON FUNCTION public.notify_conversation_message() FROM authenticated;