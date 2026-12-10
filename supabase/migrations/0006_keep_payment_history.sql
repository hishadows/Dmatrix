-- Payment history is permanent: admins can read and add payments, but never change or delete them.
drop policy if exists "admins only" on public.payments;
create policy "admins read payments" on public.payments for select to authenticated using ((select public.is_admin()));
create policy "admins add payments" on public.payments for insert to authenticated with check ((select public.is_admin()));

-- A student with payments can't be deleted either (mark them inactive instead).
alter table public.payments drop constraint payments_student_id_fkey;
alter table public.payments add constraint payments_student_id_fkey
  foreign key (student_id) references public.students(id) on delete restrict;
