-- Remove redundant display-name triggers; keep the existing advisory-lock-protected
-- pv_guard_unique_display_name trigger, which preserves legacy duplicate names.
drop trigger if exists pv_unique_display_name_profiles on public.profiles;
drop trigger if exists pv_unique_display_name_pv21_profiles on public.pv21_profiles;
drop function if exists public.pv_enforce_unique_display_name();
