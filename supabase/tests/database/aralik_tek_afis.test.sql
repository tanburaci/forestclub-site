-- Forest Club Urla · Aralık tek afiş (pgTAP): rozette tek afiş, haftalık mailde haftanın afişi.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(3);
update ayarlar set deger = deger || jsonb_build_object('ay', 'Aralık', 'tur', 'resim', 'resimler', '["/_blob/tek.jpg"]'::jsonb,
  'haftalik', '["/_blob/h1.jpg","/_blob/h2.jpg","/_blob/h3.jpg"]'::jsonb, 'haftalik_ay', 'Aralık') where anahtar = 'aylik_duyuru';
insert into etkinlikler (tarih, saat, tur, ad, kontenjan, durum) values ('2026-12-09', '10:00', 'bulusma', 'TA Ders', 12, 'yayinda');
select is(haftalik_program_verisi('2026-12-08') -> 'resimler', '["/_blob/h2.jpg"]'::jsonb, '2. hafta maili 2. haftalık afişi alır');
select is((select deger -> 'resimler' from ayarlar where anahtar = 'aylik_duyuru'), '["/_blob/tek.jpg"]'::jsonb, 'rozette tek afiş');
update ayarlar set deger = deger - 'haftalik' where anahtar = 'aylik_duyuru';
select is(haftalik_program_verisi('2026-12-08') -> 'resimler', '[]'::jsonb, 'haftalık yoksa tek afiş hafta sırasına karışmaz (2. eleman yok)');
select * from finish();
rollback;
