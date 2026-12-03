-- Forest Club Urla (03.12.2026): Christmas Market saati 13.00–20.00 → 12.00–20.00 (iki gün de)
update public.etkinlikler
   set saat = '12.00–20.00',
       aciklama = replace(aciklama, '13.00–20.00', '12.00–20.00')
 where id = 63 and ad = 'Christmas Market';
