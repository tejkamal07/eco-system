
-- Conversations table
CREATE TABLE public.conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_user_id uuid NOT NULL,
  startup_id uuid NOT NULL,
  last_message_at timestamptz NOT NULL DEFAULT now(),
  subject text DEFAULT '',
  message_type text DEFAULT 'General',
  archived boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Conversations viewable by participants" ON public.conversations
  FOR SELECT TO public USING (auth.uid() = participant_user_id OR EXISTS (SELECT 1 FROM startup_profiles sp WHERE sp.id = conversations.startup_id AND sp.user_id = auth.uid()));

CREATE POLICY "Users can create conversations" ON public.conversations
  FOR INSERT TO public WITH CHECK (auth.uid() = participant_user_id);

CREATE POLICY "Startup owner can update conversations" ON public.conversations
  FOR UPDATE TO public USING (EXISTS (SELECT 1 FROM startup_profiles sp WHERE sp.id = conversations.startup_id AND sp.user_id = auth.uid()));

-- Messages table
CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_user_id uuid NOT NULL,
  message_text text NOT NULL DEFAULT '',
  attachment_url text,
  read_status boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Messages viewable by conversation participants" ON public.messages
  FOR SELECT TO public USING (EXISTS (SELECT 1 FROM conversations c WHERE c.id = messages.conversation_id AND (c.participant_user_id = auth.uid() OR EXISTS (SELECT 1 FROM startup_profiles sp WHERE sp.id = c.startup_id AND sp.user_id = auth.uid()))));

CREATE POLICY "Participants can send messages" ON public.messages
  FOR INSERT TO public WITH CHECK (auth.uid() = sender_user_id);

CREATE POLICY "Receiver can update read status" ON public.messages
  FOR UPDATE TO public USING (EXISTS (SELECT 1 FROM conversations c WHERE c.id = messages.conversation_id AND (c.participant_user_id = auth.uid() OR EXISTS (SELECT 1 FROM startup_profiles sp WHERE sp.id = c.startup_id AND sp.user_id = auth.uid()))));
