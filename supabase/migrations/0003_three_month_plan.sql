-- 3-month plan price per batch (0 = no plan). Aerobics, Yoga, Dance: 1,200/month or 3,000 for 3 months.
alter table public.batches add column fee_3m int not null default 0;
update public.batches set fee = 1200, fee_3m = 3000 where program_id in ('aerobics', 'yoga', 'dance');
