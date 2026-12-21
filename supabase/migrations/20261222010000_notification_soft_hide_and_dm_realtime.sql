ALTER TABLE public.pv21_notifications
  ADD COLUMN IF NOT EXISTS hidden_at timestamptz;

CREATE INDEX IF NOT EXISTS pv21_notifications_visible_user_created_idx
  ON public.pv21_notifications (user_id, created_at DESC)
  WHERE hidden_at IS NULL;

GRANT UPDATE (hidden_at) ON TABLE public.pv21_notifications TO authenticated;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.pv22_dm_messages;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.pv21_notifications;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
