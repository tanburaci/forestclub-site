-- Forest Club Urla (30.11.2026): etkinlik adlarında " | " el yazısı başlıkta I harfine benziyordu → " · " (bugünden sonrakiler)
update public.etkinlikler set ad = replace(ad, ' | ', ' · ')
 where tarih >= '2026-11-30' and ad like '% | %'
   and not exists (select 1 from public.etkinlikler x where x.tarih = etkinlikler.tarih and x.ad = replace(etkinlikler.ad, ' | ', ' · '));
