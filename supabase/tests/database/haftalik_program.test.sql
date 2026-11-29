-- Forest Club Urla · haftalık program özeti (pgTAP, 29.11.2026)
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(7);

-- Sabit bir hafta: 30 Kasım 2026 Pazartesi – 6 Aralık Pazar
insert into uyeler (kod, ad, eposta, tel, durum, baslangic, bitis) values
  (yeni_uye_kodu(), 'Haftalık Ayşe Yılmaz', 'hp-aktif@test.invalid', '05320000011', 'aktif', current_date - 5, current_date + 400),
  (yeni_uye_kodu(), 'Haftalık Pasif', 'hp-pasif@test.invalid', '05320000012', 'doldu', current_date - 90, current_date - 30);
insert into etkinlikler (tarih, saat, tur, ad, kontenjan, bilet_fiyati, uyelere, durum) values
  ('2026-12-01', '10.00', 'hareket', 'HP Morning Flow', 20, null, 'ucretsiz', 'yayinda'),
  ('2026-12-01', '18.00', 'hareket', 'HP Ses Banyosu', 20, 800, 'yuzde50', 'yayinda'),
  ('2026-12-05', '10.00', 'hareket', 'HP Tai Chi', 20, null, null, 'yayinda'),
  ('2026-12-03', '10.00', 'hareket', 'HP Taslak', 20, null, null, 'taslak'),
  ('2026-12-08', '10.00', 'hareket', 'HP Gelecek Hafta', 20, null, null, 'yayinda');
insert into ayarlar (anahtar, deger) values ('aylik_duyuru', jsonb_build_object('tur', 'resim', 'ay', 'Aralık', 'resimler', jsonb_build_array('/_blob/h1.jpg', '/_blob/h2.jpg')))
  on conflict (anahtar) do update set deger = excluded.deger;

create temp table t_v as select haftalik_program_verisi('2026-12-03') as v;
select is((select v ->> 'aralik' from t_v), '30 Kasım–6 Aralık', 'hafta aralığı iki ayda doğru yazılır');
select ok((select v ->> 'program' from t_v) like E'%SALI · 1 ARALIK%🌿 **10.00** · HP Morning Flow · üyeliğe dahil%🌿 **18.00** · HP Ses Banyosu · üyelere \\%50 indirimli%CUMARTESİ · 5 ARALIK%🌿 **10.00** · HP Tai Chi%',
  'günler sırayla, saatler kalın, üye kuralı yazılır');
select ok((select v ->> 'program' from t_v) not like '%Taslak%' and (select v ->> 'program' from t_v) not like '%Gelecek%' and (select v ->> 'program' from t_v) not like '%TL%',
  'taslak ve başka haftanın etkinliği yok, fiyat yok');
select is((select v -> 'resimler' from t_v), '["/_blob/h1.jpg"]'::jsonb, 'ayın 1. haftasının afişi eklenir');
select is(haftalik_program_verisi('2027-03-10'), null, 'etkinliksiz hafta: veri yok (mail gitmez)');

select is((haftalik_program_epostasi('2026-12-03') ->> 'haftalik')::int, (select count(*)::int from uye_duyurusu_alicilar('aktif') where durum <> 'donduruldu'), 'yalnız aktif üyelere kuyruğa eklendi');
select is((haftalik_program_epostasi('2026-12-03') ->> 'haftalik')::int, 0, 'aynı hafta ikinci kez gitmez');

select * from finish();
rollback;
