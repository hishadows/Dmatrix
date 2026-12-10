-- DMatrix: tables, row level security, admin allowlist and the student-link lookup.

create table public.admins (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique check (email = lower(email)),
  role text not null default 'admin' check (role in ('owner', 'admin')),
  created_at timestamptz not null default now()
);

create table public.settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null
);

create table public.programs (
  id text primary key,
  name jsonb not null,
  "desc" jsonb not null,
  sort int not null default 0
);

create table public.batches (
  id text primary key,
  program_id text not null references public.programs(id) on delete cascade,
  name jsonb not null,
  days int[] not null default '{}',
  start_time text not null default '',
  end_time text not null default '',
  fee int not null default 0,
  capacity int not null default 0,
  visible boolean not null default true,
  sort int not null default 0
);

create table public.students (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  name text not null,
  phone text not null,
  parent_name text,
  age_group text not null default 'adult' check (age_group in ('adult', 'teen', 'kid')),
  batch_id text references public.batches(id) on delete set null,
  join_date date not null default current_date,
  monthly_fee int not null default 0,
  due_day int not null default 5 check (due_day between 1 and 28),
  active boolean not null default true,
  notes text,
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  month text not null check (month ~ '^\d{4}-\d{2}$'),
  amount int not null,
  method text not null check (method in ('cash', 'gpay', 'paytm', 'upi')),
  paid_on date not null,
  created_at timestamptz not null default now(),
  unique (student_id, month)
);
create index payments_student_idx on public.payments(student_id);
create index students_batch_idx on public.students(batch_id);
create index batches_program_idx on public.batches(program_id);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  interest text not null default '',
  source text not null default 'website',
  note text,
  created_at timestamptz not null default now()
);

-- Is the signed-in user on the admin list?
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- Only emails on the admin list can create a login.
create or replace function public.only_admins_sign_up() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins a where a.email = lower(new.email)) then
    raise exception 'This email is not on the DMatrix admin list';
  end if;
  return new;
end;
$$;
revoke execute on function public.only_admins_sign_up() from public, anon, authenticated;
create trigger only_admins_sign_up before insert on auth.users
  for each row execute function public.only_admins_sign_up();

-- A student's personal page, found by the secret token in their link.
create or replace function public.student_portal(p_token text) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'student', to_jsonb(s) - 'created_at',
    'batch', to_jsonb(b),
    'program', to_jsonb(p),
    'payments', coalesce((select jsonb_agg(to_jsonb(x) - 'created_at' order by x.month desc) from public.payments x where x.student_id = s.id), '[]'::jsonb)
  )
  from public.students s
  left join public.batches b on b.id = s.batch_id
  left join public.programs p on p.id = b.program_id
  where s.token = p_token and length(p_token) >= 10;
$$;
revoke execute on function public.student_portal(text) from public;
grant execute on function public.student_portal(text) to anon, authenticated;

alter table public.admins enable row level security;
alter table public.settings enable row level security;
alter table public.programs enable row level security;
alter table public.batches enable row level security;
alter table public.students enable row level security;
alter table public.payments enable row level security;
alter table public.leads enable row level security;

-- Public website reads programs, batches and studio settings.
create policy "public read" on public.settings for select to anon, authenticated using (true);
create policy "public read" on public.programs for select to anon, authenticated using (true);
create policy "public read" on public.batches for select to anon, authenticated using (true);

create policy "admins insert" on public.settings for insert to authenticated with check ((select public.is_admin()));
create policy "admins update" on public.settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins insert" on public.programs for insert to authenticated with check ((select public.is_admin()));
create policy "admins update" on public.programs for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete" on public.programs for delete to authenticated using ((select public.is_admin()));
create policy "admins insert" on public.batches for insert to authenticated with check ((select public.is_admin()));
create policy "admins update" on public.batches for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete" on public.batches for delete to authenticated using ((select public.is_admin()));
create policy "admins only" on public.students for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins only" on public.payments for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins only" on public.leads for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins read" on public.admins for select to authenticated using ((select public.is_admin()));
create policy "admins add" on public.admins for insert to authenticated with check ((select public.is_admin()) and role = 'admin');
create policy "admins remove" on public.admins for delete to authenticated using ((select public.is_admin()) and role = 'admin');
