DO $$
BEGIN
  ALTER TABLE public.creator_content REPLICA IDENTITY FULL;
  ALTER TABLE public.creator_followers REPLICA IDENTITY FULL;
  ALTER TABLE public.creator_profiles REPLICA IDENTITY FULL;
  ALTER TABLE public.messages REPLICA IDENTITY FULL;
  ALTER TABLE public.conversations REPLICA IDENTITY FULL;
  ALTER TABLE public.notifications REPLICA IDENTITY FULL;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Replica identity setup skipped where already configured: %', SQLERRM;
END $$;

DO $$
BEGIN
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.creator_content; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.creator_followers; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.creator_profiles; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.messages; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations; EXCEPTION WHEN duplicate_object THEN NULL; END;
  BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications; EXCEPTION WHEN duplicate_object THEN NULL; END;
END $$;

CREATE OR REPLACE FUNCTION public.notify_creator_new_follower()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  follower_name text;
BEGIN
  SELECT COALESCE(cp.full_name, p.full_name, 'Someone')
    INTO follower_name
  FROM public.profiles p
  LEFT JOIN public.creator_profiles cp ON cp.user_id = p.user_id
  WHERE p.user_id = NEW.user_id
  LIMIT 1;

  INSERT INTO public.notifications (user_id, type, title, description, redirect_url)
  VALUES (
    NEW.creator_id,
    'follow',
    COALESCE(follower_name, 'Someone') || ' started following you',
    'Your creator audience has a new follower.',
    '/creator-dashboard'
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_notify_creator_new_follower ON public.creator_followers;
CREATE TRIGGER trigger_notify_creator_new_follower
AFTER INSERT ON public.creator_followers
FOR EACH ROW
WHEN (NEW.creator_id IS DISTINCT FROM NEW.user_id)
EXECUTE FUNCTION public.notify_creator_new_follower();

CREATE OR REPLACE FUNCTION public.notify_conversation_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_user uuid;
  sender_name text;
BEGIN
  SELECT CASE
           WHEN c.participant_user_id = NEW.sender_user_id THEN sp.user_id
           ELSE c.participant_user_id
         END
    INTO target_user
  FROM public.conversations c
  LEFT JOIN public.startup_profiles sp ON sp.id = c.startup_id
  WHERE c.id = NEW.conversation_id
  LIMIT 1;

  IF target_user IS NULL OR target_user = NEW.sender_user_id THEN
    RETURN NEW;
  END IF;

  SELECT COALESCE(cp.full_name, p.full_name, 'Someone')
    INTO sender_name
  FROM public.profiles p
  LEFT JOIN public.creator_profiles cp ON cp.user_id = p.user_id
  WHERE p.user_id = NEW.sender_user_id
  LIMIT 1;

  INSERT INTO public.notifications (user_id, type, title, description, redirect_url)
  VALUES (
    target_user,
    'mention',
    'New message from ' || COALESCE(sender_name, 'someone'),
    LEFT(NEW.message_text, 140),
    '/creator-dashboard/messages'
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_notify_conversation_message ON public.messages;
CREATE TRIGGER trigger_notify_conversation_message
AFTER INSERT ON public.messages
FOR EACH ROW
EXECUTE FUNCTION public.notify_conversation_message();