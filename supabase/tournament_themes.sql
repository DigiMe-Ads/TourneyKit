-- Allow the 'volt' public theme. Run once in the Supabase SQL editor.
alter table public.tournaments drop constraint if exists tournaments_theme_check;
alter table public.tournaments
  add constraint tournaments_theme_check
  check (theme is null or theme in ('classic', 'midnight', 'editorial', 'volt', 'playful'));
