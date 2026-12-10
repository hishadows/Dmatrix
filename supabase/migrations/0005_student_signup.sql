-- Self sign-up for current students via the studio QR code.

alter table public.students add column photo_path text;
alter table public.students add column source text not null default 'admin' check (source in ('admin', 'qr'));
create index students_phone_idx on public.students(phone);

-- Private bucket for profile photos. Anyone may upload a small JPEG into selfie/; only admins can view.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('student-photos', 'student-photos', false, 1048576, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "anyone uploads a selfie" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'student-photos' and (storage.foldername(name))[1] = 'selfie');
create policy "admins read photos" on storage.objects for select to authenticated
  using (bucket_id = 'student-photos' and (select public.is_admin()));
create policy "admins update photos" on storage.objects for update to authenticated
  using (bucket_id = 'student-photos' and (select public.is_admin()));
create policy "admins delete photos" on storage.objects for delete to authenticated
  using (bucket_id = 'student-photos' and (select public.is_admin()));

-- Public sign-up. Phone + name identifies a student (siblings may share a parent's phone). Returns the student's personal token for new sign-ups.
create or replace function public.register_student(
  p_name text, p_phone text, p_batch_id text, p_age_group text default 'adult',
  p_parent_name text default null, p_photo_path text default null, p_notes text default null
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_phone text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  v_batch public.batches%rowtype;
  v_token text;
  v_existing public.students%rowtype;
begin
  if length(v_phone) = 10 then v_phone := '91' || v_phone; end if;
  if v_phone !~ '^91[6-9]\d{9}$' then return jsonb_build_object('status', 'bad_phone'); end if;
  if length(v_name) < 2 or length(v_name) > 80 then return jsonb_build_object('status', 'bad_name'); end if;
  if p_age_group not in ('adult', 'teen', 'kid') then p_age_group := 'adult'; end if;
  if p_photo_path is not null and p_photo_path !~ '^selfie/[A-Za-z0-9._-]{8,80}$' then p_photo_path := null; end if;

  -- Basic flood protection for a public link.
  if (select count(*) from public.students where source = 'qr' and created_at > now() - interval '1 hour') >= 60 then
    return jsonb_build_object('status', 'busy');
  end if;

  select * into v_existing from public.students where phone = v_phone and lower(name) = lower(v_name) limit 1;
  if found then
    -- Already registered: only fill in a missing photo, never overwrite admin data.
    if v_existing.photo_path is null and p_photo_path is not null then
      update public.students set photo_path = p_photo_path where id = v_existing.id;
    end if;
    return jsonb_build_object('status', 'exists');
  end if;

  select * into v_batch from public.batches where id = p_batch_id;
  if not found then return jsonb_build_object('status', 'bad_batch'); end if;

  v_token := left(replace(gen_random_uuid()::text, '-', ''), 20);
  insert into public.students (token, name, phone, parent_name, age_group, batch_id, join_date, monthly_fee, due_day, active, notes, photo_path, source)
  values (v_token, left(v_name, 80), v_phone, nullif(left(btrim(coalesce(p_parent_name, '')), 80), ''), p_age_group, v_batch.id,
          current_date, v_batch.fee, least(extract(day from current_date)::int, 28), true,
          nullif(left(btrim(coalesce(p_notes, '')), 500), ''), p_photo_path, 'qr');
  return jsonb_build_object('status', 'ok', 'token', v_token);
end;
$$;
revoke execute on function public.register_student(text, text, text, text, text, text, text) from public;
grant execute on function public.register_student(text, text, text, text, text, text, text) to anon, authenticated;
