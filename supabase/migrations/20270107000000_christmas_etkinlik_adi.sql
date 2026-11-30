-- Forest Club Urla (30.11.2026): Christmas Market etkinlik adında "|" el yazısı başlıkta I harfine benziyordu → "·"
update public.etkinlikler set ad = 'Sunset Club · Christmas Market' where tarih = '2026-12-19' and ad = 'Sunset Club | Christmas Market';
