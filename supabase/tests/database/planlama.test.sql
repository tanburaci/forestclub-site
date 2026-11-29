-- Forest Club Urla · Planlama (pgTAP, 29.11.2026)
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(10);

insert into auth.users (id, email) values ('00000000-0000-4000-8000-0000000000c1', 'pl-yon@test.invalid'), ('00000000-0000-4000-8000-0000000000c2', 'pl-yon2@test.invalid'),
  ('00000000-0000-4000-8000-0000000000c3', 'pl-uye@test.invalid');
insert into yoneticiler (user_id, ad) values ('00000000-0000-4000-8000-0000000000c1', 'Pl Bir'), ('00000000-0000-4000-8000-0000000000c2', 'Pl İki');
insert into etkinlikler (tarih, saat, tur, ad, kontenjan, durum) values (current_date + 20, '18:00', 'bulusma', 'PL Sunset', 35, 'yayinda');
insert into planlama_sablonlari (sablon, baslik, gun, sira) values ('PL Liste', 'Afiş', 14, 1), ('PL Liste', 'Kurulum', 0, 2), ('PL Liste', 'Muhasebe', -3, 3);

-- Üye (yönetici olmayan) göremez, yazamaz
set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-8000-0000000000c3', 'role', 'authenticated', 'aal', 'aal1')::text, true);
select is((select count(*)::int from planlama_isleri), 0, 'yönetici olmayan işleri göremez');
select throws_ok($$ insert into planlama_isleri (baslik) values ('x') $$, '42501', null, 'yönetici olmayan iş ekleyemez');
select throws_ok($$ select planlama_sablon_uygula((select id from etkinlikler where ad = 'PL Sunset'), 'PL Liste') $$, 'P0001', 'Bu işlem yalnız yönetici içindir.', 'yönetici olmayan şablon uygulayamaz');

-- Yönetici: şablon uygula → son tarihler etkinlikten geri sayılır, ikinci kez eklenmez
select set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-4000-8000-0000000000c1', 'role', 'authenticated', 'aal', 'aal2')::text, true);
select is(planlama_sablon_uygula((select id from etkinlikler where ad = 'PL Sunset'), 'PL Liste'), 3, 'şablondan 3 iş eklendi');
select is((select son_tarih from planlama_isleri where baslik = 'Afiş'), current_date + 6, 'son tarih = etkinlik − 14 gün');
select is((select son_tarih from planlama_isleri where baslik = 'Muhasebe'), current_date + 23, 'eksi gün = etkinlikten sonra');
select is(planlama_sablon_uygula((select id from etkinlikler where ad = 'PL Sunset'), 'PL Liste'), 0, 'aynı iş ikinci kez eklenmez');

-- Yapıldı işareti kim/ne zaman yazar
update planlama_isleri set yapildi = true where baslik = 'Kurulum';
select ok((select yapildi_at is not null and yapan = '00000000-0000-4000-8000-0000000000c1' from planlama_isleri where baslik = 'Kurulum'), 'yapıldı: zaman ve yapan yazıldı');

-- Sabah özeti: bugün/geciken açık iş sorumluya ve sahipsizse herkese
insert into planlama_isleri (baslik, son_tarih, sorumlu) values ('PL geciken', istanbul_bugun() - 1, '00000000-0000-4000-8000-0000000000c2'), ('PL sahipsiz', istanbul_bugun(), null),
  ('PL yarın', istanbul_bugun() + 1, null);
reset role;
select planlama_gunluk_ozet();
select ok((select veri ->> 'isler' from eposta_kuyrugu where sablon = 'planlama' and alici = 'pl-yon2@test.invalid') like '%PL geciken%PL sahipsiz%'
  and (select veri ->> 'isler' from eposta_kuyrugu where sablon = 'planlama' and alici = 'pl-yon2@test.invalid') not like '%PL yarın%', 'sorumluya kendi + sahipsiz işler, yarınki yok');
select ok((select veri ->> 'isler' from eposta_kuyrugu where sablon = 'planlama' and alici = 'pl-yon@test.invalid') not like '%PL geciken%', 'başkasının işi diğer yöneticiye gitmez');

select * from finish();
rollback;
