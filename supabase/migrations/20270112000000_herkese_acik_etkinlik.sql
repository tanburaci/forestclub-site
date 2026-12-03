-- Forest Club Urla (03.12.2026): bilet satılmayan ama herkese açık etkinlik (ör. Christmas Market). Önceden bilet yoksa
-- site "Üyelere ücretsiz · Yalnız üyeler" yazıyordu; herkese_acik = true olan etkinlikte "Herkese açık · Giriş ücretsiz".
alter table public.etkinlikler add column if not exists herkese_acik boolean not null default false;
update public.etkinlikler set herkese_acik = true where id = 63 and ad = 'Christmas Market';
