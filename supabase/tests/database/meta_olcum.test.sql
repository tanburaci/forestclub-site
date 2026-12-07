-- Forest Club Urla · Meta Dönüşüm API'si kuyruğu (pgTAP). Çalıştırma: supabase test db
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(6);

insert into etkinlikler (tarih, saat, tur, ad, kontenjan, bilet_fiyati, uyelere, durum) values
  (current_date + 7, '10.00', 'yoga', 'Meta Yoga', 10, 1000, 'tam', 'yayinda');
create temp table t_i as
  select (bilet_istegi_ac('Onaylı Kişi', 'onayli@test.invalid', '05320000000',
            jsonb_build_array(jsonb_build_object('etkinlik', (select id from etkinlikler where ad = 'Meta Yoga'), 'adet', 1)), null,
            'yeni/1730000000000-meta00001') ->> 'id')::bigint as onayli,
         (bilet_istegi_ac('Reddeden Kişi', 'reddeden@test.invalid', '05320000001',
            jsonb_build_array(jsonb_build_object('etkinlik', (select id from etkinlikler where ad = 'Meta Yoga'), 'adet', 1)), null,
            'yeni/1730000000000-meta00002') ->> 'id')::bigint as reddeden;
update bilet_istekleri set olcum = '{"fbp": "fb.1.1700000000000.123"}' where id = (select onayli from t_i);

update bilet_istekleri set durum = 'onaylandi', karar_at = now() where id in (select onayli from t_i union select reddeden from t_i);
select is((select count(*)::int from meta_olaylari where istek_id = (select onayli from t_i)), 1, 'çerez onaylı ziyaretçinin satışı kuyruğa düştü');
select is((select count(*)::int from meta_olaylari where istek_id = (select reddeden from t_i)), 0, 'onay vermeyenin satışı Meta''ya gitmez');
select is((select durum from meta_olaylari where istek_id = (select onayli from t_i)), 'bekliyor', 'olay gönderilmeyi bekliyor');

update bilet_istekleri set sonuc = 'tekrar', durum = 'onaylandi' where id = (select onayli from t_i);
select is((select count(*)::int from meta_olaylari), 1, 'aynı satış ikinci kez kuyruğa girmez');

select ok(not has_table_privilege('anon', 'public.meta_olaylari', 'select')
  and not has_table_privilege('authenticated', 'public.meta_olaylari', 'select'), 'kuyruk yalnız service_role');
select is(riza_metin_surumu(), '2026-12-07', 'aydınlatma metni sürümü 07.12.2026');

select * from finish();
rollback;
