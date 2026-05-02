CREATE OR REPLACE FUNCTION public.notify_creator_new_follower()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  follower_name text;
  target_user uuid;
BEGIN
  SELECT user_id INTO target_user
  FROM public.creator_profiles
  WHERE id = NEW.creator_id
  LIMIT 1;

  target_user := COALESCE(target_user, NEW.creator_id);

  IF target_user IS NULL OR target_user = NEW.user_id THEN
    RETURN NEW;
  END IF;

  SELECT COALESCE(cp.full_name, p.full_name, 'Someone')
    INTO follower_name
  FROM public.profiles p
  LEFT JOIN public.creator_profiles cp ON cp.user_id = p.user_id
  WHERE p.user_id = NEW.user_id
  LIMIT 1;

  INSERT INTO public.notifications (user_id, type, title, description, redirect_url)
  VALUES (
    target_user,
    'follow',
    COALESCE(follower_name, 'Someone') || ' started following you',
    'Your creator audience has a new follower.',
    '/creator-dashboard'
  );

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.notify_creator_new_follower() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.notify_creator_new_follower() FROM anon;
REVOKE EXECUTE ON FUNCTION public.notify_creator_new_follower() FROM authenticated;