-- Forest Club Urla · etkinliği duyurusuz sil (pgTAP, 01.12.2026): yalnız yönetici; kayıtlar birlikte silinir, mail
-- gitmez, bekleyen hatırlatma silinir; para izi (muhasebe) olan etkinlik silinmez.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(7);

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000d1', 'sil-yon@test.invalid'),
  ('00000000-0000-4000-8000-0000000000d2', 'sil-uye@test.invalid');
insert into yoneticiler (user_id, ad) values ('00000000-0000-4000-8000-0000000000d1', 'Sil Yönetici');
insert into uyeler (kod, ad, eposta, tel, baslangic, bitis, durum, user_id) values
  ('FC-U-8911', 'Sil Üye', 'sil-uye@test.invalid', '05321118888', istanbul_bugun() - 5, istanbul_bugun() + 25, 'aktif',
   '00000000-0000-4000-8000-0000000000d2');
insert into etkinlikler (tarih, saat, tur, ad, kontenjan, durum) values
  (istanbul_bugun() + 3, '10.00', 'yoga', 'Sil Yoga', 10, 'yayinda'),
  (istanbul_bugun() + 4, '10.00', 'yoga', 'Paralı Yoga', 10, 'yayinda');
insert into etkinlik_kayitlari (etkinlik_id, uye_id, durum)
  select (select id from etkinlikler where ad = 'Sil Yoga'), (select id from uyeler where kod = 'FC-U-8911'), 'kayitli';
insert into eposta_kuyrugu (sablon, alici, etkinlik_id, tekil)
  select (select id from eposta_sablonlari limit 1), 'sil-uye@test.invalid', (select id from etkinlikler where ad = 'Sil Yoga'), 'sil-test:1';
insert into muhasebe_hareketleri (tarih, tur, tutar, kasa, etkinlik_id, aciklama)
  select istanbul_bugun(), 'gelir', 100, (enum_range(null::kasa))[1], (select id from etkinlikler where ad = 'Paralı Yoga'), 'test';
create function pg_temp.ol(sub text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', sub, 'role', 'authenticated', 'aal', 'aal2')::text, true);
$$;
create temp table onceki_kuyruk as select count(*) n from eposta_kuyrugu;
grant select on onceki_kuyruk to authenticated;

set local role authenticated;
select pg_temp.ol('00000000-0000-4000-8000-0000000000d2');
select throws_ok($$ select etkinlik_sil((select id from etkinlikler where ad = 'Sil Yoga')) $$, 'P0001', 'Yalnız yönetici silebilir.',
  'üye silemez');
select pg_temp.ol('00000000-0000-4000-8000-0000000000d1');
select is((select (etkinlik_sil((select id from etkinlikler where ad = 'Sil Yoga')) ->> 'kayit')::int), 1, 'yönetici sildi (1 kayıtlı)');
select throws_like($$ select etkinlik_sil((select id from etkinlikler where ad = 'Paralı Yoga')) $$, '%muhasebe kaydı var; silinemez%',
  'muhasebe kaydı olan etkinlik silinmez');
reset role;

select is((select count(*) from etkinlikler where ad = 'Sil Yoga')::int, 0, 'etkinlik silindi');
select is((select count(*) from etkinlik_kayitlari k join uyeler u on u.id = k.uye_id where u.kod = 'FC-U-8911')::int, 0, 'kaydı da silindi');
select is((select count(*) from eposta_kuyrugu where tekil = 'sil-test:1')::int, 0, 'bekleyen maili silindi');
select is((select count(*) from eposta_kuyrugu)::int, (select n::int from onceki_kuyruk) - 1, 'yeni mail yazılmadı');

select * from finish();
rollback;
