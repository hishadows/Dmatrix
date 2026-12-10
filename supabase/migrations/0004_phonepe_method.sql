-- Payment methods offered in the app: cash and PhonePe (older values kept valid).
alter table public.payments drop constraint payments_method_check;
alter table public.payments add constraint payments_method_check check (method in ('cash', 'phonepe', 'gpay', 'paytm', 'upi'));
