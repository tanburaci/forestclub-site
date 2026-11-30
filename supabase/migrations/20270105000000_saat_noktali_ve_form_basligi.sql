-- Forest Club Urla (30.11.2026)
-- 1) Etkinlik saatleri tek biçim: "11:00" → "11.00" (Aralık etkinlikleri iki noktalı girilmişti; üye paneli 10.00 gösteriyordu)
update public.etkinlikler set saat = regexp_replace(saat, '(\d{1,2}):(\d{2})', '\1.\2', 'g') where saat ~ '\d:\d{2}';
-- 2) Christmas Market form başlığında "|" el yazısı başlıkta I harfine benziyordu → "·"
update public.formlar set baslik = replace(baslik, ' | ', ' · ') where anahtar = '2454c7b8c5250e9309f22f2c7af9367a';
