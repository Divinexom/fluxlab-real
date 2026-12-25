-- ============================================================
-- FLUX LAB — DATABASE SCHEMA
-- ============================================================
-- Run this once, in full, in the Supabase SQL Editor for a
-- new project (Supabase dashboard -> SQL Editor -> New query
-- -> paste this whole file -> Run).
-- ============================================================

create extension if not exists pgcrypto;


-- ------------------------------------------------------------
-- 1. PROFILES
-- ------------------------------------------------------------
-- One row per person who can log in: clients, editors, you.
-- Sits on top of Supabase's built-in auth.users table.
-- ------------------------------------------------------------

create type user_role as enum ('client', 'editor', 'admin');

create table public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    role user_role not null default 'client',
    full_name text,
    email text not null,
    created_at timestamptz not null default now()
);

-- Every new signup automatically gets a profile row, always as
-- 'client'. Editor and admin accounts are never created through
-- public signup - you promote them by hand later (change the
-- role directly in the Supabase Table Editor), so there's no
-- way for a stranger to sign up as staff.

create function public.handle_new_user()
returns trigger as $$
begin
    insert into public.profiles (id, email, full_name, role)
    values (new.id, new.email, new.raw_user_meta_data->>'full_name', 'client');
    return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();


-- ------------------------------------------------------------
-- 2. PROJECTS
-- ------------------------------------------------------------
-- One row per submitted video project.
-- ------------------------------------------------------------

create type project_status as enum (
    'pending_payment',   -- created, waiting on Stripe checkout
    'awaiting_quote',    -- Motion Graphics, needs a manual price
    'paid',              -- payment received, waiting on an editor
    'assigned',          -- an editor has it
    'in_progress',       -- editor is working on it
    'delivered'          -- final video is up, client notified
);

create table public.projects (
    id uuid primary key default gen_random_uuid(),
    client_id uuid not null references public.profiles(id) on delete cascade,
    editor_id uuid references public.profiles(id) on delete set null,

    service_type text not null,
    video_length text,
    reference_link text,
    creative_brief text not null,
    delivery_hours integer,

    price_cents integer,
    status project_status not null default 'pending_payment',

    stripe_checkout_session_id text,
    stripe_payment_intent_id text,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index projects_client_id_idx on public.projects(client_id);
create index projects_editor_id_idx on public.projects(editor_id);
create index projects_status_idx on public.projects(status);

create function public.set_updated_at()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

create trigger projects_updated_at
    before update on public.projects
    for each row execute function public.set_updated_at();


-- ------------------------------------------------------------
-- 3. PROJECT FILES
-- ------------------------------------------------------------
-- The actual video bytes live in Cloudflare R2, not here - this
-- table just points at them (storage_key = the R2 object key).
-- ------------------------------------------------------------

create type file_kind as enum ('raw_footage', 'final_delivery');

create table public.project_files (
    id uuid primary key default gen_random_uuid(),
    project_id uuid not null references public.projects(id) on delete cascade,
    uploaded_by uuid not null references public.profiles(id),

    kind file_kind not null,
    storage_key text not null,
    file_name text not null,
    file_size_bytes bigint,

    created_at timestamptz not null default now()
);

create index project_files_project_id_idx on public.project_files(project_id);


-- ------------------------------------------------------------
-- 4. ROW LEVEL SECURITY
-- ------------------------------------------------------------
-- Once this is on, NOTHING is readable or writable unless a
-- policy below explicitly allows it - this is what keeps one
-- client from seeing another client's videos, or a random
-- signup from seeing anyone's data at all.
-- ------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_files enable row level security;

-- Helper that looks up the logged-in user's own role.
-- security definer avoids a policy-checking-itself loop when
-- this gets used inside a policy on the profiles table below.
create function public.get_my_role()
returns user_role as $$
    select role from public.profiles where id = auth.uid();
$$ language sql stable security definer;


-- PROFILES
create policy "view own profile"
    on public.profiles for select
    using (auth.uid() = id);

create policy "staff view all profiles"
    on public.profiles for select
    using (public.get_my_role() in ('editor', 'admin'));

create policy "update own profile"
    on public.profiles for update
    using (auth.uid() = id);


-- PROJECTS
create policy "clients view own projects"
    on public.projects for select
    using (client_id = auth.uid());

create policy "clients insert own projects"
    on public.projects for insert
    with check (client_id = auth.uid());

create policy "editors view assigned projects"
    on public.projects for select
    using (editor_id = auth.uid());

create policy "editors update assigned projects"
    on public.projects for update
    using (editor_id = auth.uid());

create policy "admin full access to projects"
    on public.projects for all
    using (public.get_my_role() = 'admin');


-- PROJECT FILES
create policy "view files of accessible projects"
    on public.project_files for select
    using (
        exists (
            select 1 from public.projects p
            where p.id = project_files.project_id
            and (
                p.client_id = auth.uid()
                or p.editor_id = auth.uid()
                or public.get_my_role() = 'admin'
            )
        )
    );

create policy "upload files to accessible projects"
    on public.project_files for insert
    with check (
        exists (
            select 1 from public.projects p
            where p.id = project_files.project_id
            and (
                p.client_id = auth.uid()
                or p.editor_id = auth.uid()
                or public.get_my_role() = 'admin'
            )
        )
    );
