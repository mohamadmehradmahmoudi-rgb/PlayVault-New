DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='anon') THEN CREATE ROLE anon; END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN CREATE ROLE authenticated; END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='service_role') THEN CREATE ROLE service_role BYPASSRLS; END IF;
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

CREATE TABLE public.pv_channel_test_context(channel_id uuid,post_id uuid,admin_id uuid,poll_id uuid,report_id uuid);
GRANT SELECT,INSERT ON public.pv_channel_test_context TO authenticated;

CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;
CREATE SCHEMA IF NOT EXISTS storage;
CREATE TABLE IF NOT EXISTS storage.objects(
 id uuid primary key default gen_random_uuid(),
 bucket_id text not null,
 name text not null,
 unique(bucket_id,name)
);
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
CREATE TABLE IF NOT EXISTS storage.buckets(
 id text primary key,name text not null,public boolean not null default false,
 file_size_limit bigint,allowed_mime_types text[]
);
CREATE OR REPLACE FUNCTION storage.foldername(p_name text) RETURNS text[] LANGUAGE sql IMMUTABLE AS $$
 SELECT string_to_array(p_name,'/')
$$;
CREATE TABLE IF NOT EXISTS private.pv_storage_scan_queue(
 id uuid primary key default gen_random_uuid(),storage_object_id uuid,bucket_id text not null check(bucket_id in ('pv-game-files','pv24-payment-proofs')),
 object_name text not null,status text not null default 'pending',sha256 text,scanner text,scan_detail text,
 attempts integer not null default 0,created_at timestamptz not null default now(),updated_at timestamptz not null default now(),scanned_at timestamptz,
 unique(bucket_id,object_name)
);
CREATE OR REPLACE FUNCTION private.pv_storage_object_is_clean(p_bucket_id text,p_object_name text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT EXISTS(SELECT 1 FROM private.pv_storage_scan_queue q WHERE q.bucket_id=p_bucket_id AND q.object_name=p_object_name AND q.status='clean')
$$;
CREATE OR REPLACE FUNCTION public.pv_emergency_is_owner_self() RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT auth.uid()='11111111-1111-4111-8111-111111111111'::uuid
$$;
GRANT USAGE ON SCHEMA storage,extensions TO authenticated,anon;
GRANT ALL ON ALL TABLES IN SCHEMA storage TO authenticated,anon;

CREATE OR REPLACE FUNCTION auth.role() RETURNS text LANGUAGE sql STABLE AS $$ SELECT coalesce(current_setting('request.jwt.claim.role',true),'authenticated') $$;
GRANT EXECUTE ON FUNCTION auth.role() TO authenticated,anon,service_role;

CREATE TABLE IF NOT EXISTS public.pv21_notifications(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null,body text not null,idempotency_key text not null unique,
 created_at timestamptz not null default now(),read_at timestamptz,hidden_at timestamptz
);
GRANT SELECT,INSERT ON public.pv21_notifications TO authenticated;
