-- Disable granting or revoking administrator roles from the public website.
-- The postgres project owner can still perform reviewed break-glass changes
-- directly through the protected database console when explicitly required.
revoke all on function public.pv22_owner_set_admin(uuid, boolean) from public, anon, authenticated;
