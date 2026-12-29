-- Keep payment destination configuration owner-only.
-- Enabled payment details remain readable for checkout; admins no longer receive
-- a separate bypass that exposes disabled configuration.
drop policy if exists pv24_payment_settings_read_active_checkout
  on public.pv24_payment_settings;

notify pgrst,'reload schema';
