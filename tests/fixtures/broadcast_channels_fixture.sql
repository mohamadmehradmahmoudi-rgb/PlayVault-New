DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='anon') THEN CREATE ROLE anon; END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN CREATE ROLE authenticated; END IF;
END $$;
CREATE SCHEMA IF NOT EXISTS auth;
CREATE SCHEMA IF NOT EXISTS private;
CREATE TABLE auth.users(id uuid primary key);
CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
 SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
GRANT USAGE ON SCHEMA auth TO authenticated,anon;
GRANT EXECUTE ON FUNCTION auth.uid() TO authenticated,anon;
CREATE TABLE private.pv_test_emergency(enabled boolean not null default true);
INSERT INTO private.pv_test_emergency(enabled) VALUES(true);
CREATE OR REPLACE FUNCTION private.pv_emergency_access_allowed() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT coalesce((SELECT enabled FROM private.pv_test_emergency LIMIT 1),true) $$;
CREATE TABLE public.pv22_account_controls(user_id uuid primary key references auth.users(id),status text not null default 'active');
CREATE TABLE public.pv22_user_sanctions(id uuid primary key default gen_random_uuid(),user_id uuid not null references auth.users(id),action text not null,expires_at timestamptz,created_at timestamptz not null default now());
INSERT INTO public.pv22_account_controls(user_id,status) SELECT id,'active' FROM auth.users ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION public.pv22_is_admin() RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT false $$;
CREATE OR REPLACE FUNCTION public.pv22_is_owner() RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT false $$;
INSERT INTO auth.users(id) VALUES
 ('11111111-1111-4111-8111-111111111111'),
 ('22222222-2222-4222-8222-222222222222'),
 ('33333333-3333-4333-8333-333333333333')
ON CONFLICT DO NOTHING;

INSERT INTO public.pv22_account_controls(user_id,status) SELECT id,'active' FROM auth.users ON CONFLICT DO NOTHING;

CREATE TABLE public.pv_channel_test_context(channel_id uuid,post_id uuid,admin_id uuid);
GRANT SELECT,INSERT ON public.pv_channel_test_context TO authenticated;
