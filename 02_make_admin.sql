-- =====================================================================
-- Make the Supabase Auth user an ADMIN with username "Pranjal".
-- STEP 1: First create the user in Supabase Dashboard:
--         Authentication > Users > Add user > Create new user
--         Email:    (your admin email)    Password: (initial password)
--         Tick "Auto Confirm User".
-- STEP 2: Replace the email below with that SAME email, then Run.
-- No password is written in this file.
-- =====================================================================
insert into public.admin_users (user_id, username)
select id, 'Pranjal' from auth.users where email = lower('YOUR-ADMIN-EMAIL@example.com')
on conflict (user_id) do update set username = excluded.username;

-- Check: this must show 1 row.
select a.username, u.email, a.created_at from public.admin_users a join auth.users u on u.id = a.user_id;
