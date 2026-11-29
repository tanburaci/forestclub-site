-- Forest Club Urla (29.11.2026): haftalık program özeti kullanıcı onayıyla ("ok") başlar: her Pazartesi 09.05 (TR)
-- aktif üyelere o haftanın programı (haftalik_program_epostasi). İlk gönderim 30 Kasım 2026.
select cron.unschedule('fc-haftalik-program') where exists (select 1 from cron.job where jobname = 'fc-haftalik-program');
select cron.schedule('fc-haftalik-program', '5 6 * * 1', $$select public.haftalik_program_epostasi()$$);
