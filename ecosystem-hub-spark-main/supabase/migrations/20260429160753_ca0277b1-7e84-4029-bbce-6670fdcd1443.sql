DROP POLICY IF EXISTS "Startup owner can update conversations" ON public.conversations;

CREATE POLICY "Conversation participants can update conversations"
ON public.conversations
FOR UPDATE
USING (
  auth.uid() = participant_user_id
  OR EXISTS (
    SELECT 1
    FROM public.startup_profiles sp
    WHERE sp.id = conversations.startup_id
      AND sp.user_id = auth.uid()
  )
)
WITH CHECK (
  auth.uid() = participant_user_id
  OR EXISTS (
    SELECT 1
    FROM public.startup_profiles sp
    WHERE sp.id = conversations.startup_id
      AND sp.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Participants can send messages" ON public.messages;

CREATE POLICY "Participants can send messages"
ON public.messages
FOR INSERT
WITH CHECK (
  auth.uid() = sender_user_id
  AND EXISTS (
    SELECT 1
    FROM public.conversations c
    WHERE c.id = messages.conversation_id
      AND (
        c.participant_user_id = auth.uid()
        OR EXISTS (
          SELECT 1
          FROM public.startup_profiles sp
          WHERE sp.id = c.startup_id
            AND sp.user_id = auth.uid()
        )
      )
  )
);