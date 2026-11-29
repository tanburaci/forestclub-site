-- Forest Club Urla: sitedeki aylık rozet Aralık programına geçer (29.11.2026). Rozete tıklayınca 5 haftalık program
-- afişi sırayla (1. hafta → 5. hafta) açılır. Afişler sitede statik dosya (/_blob). Rengi ve yazılar Kasım'daki gibi kalır;
-- yalnız ay, resimler ve görünürlük değişir. Sonraki aylarda yönetim panelinden (Site › Aylık rozet) değiştirilir.
insert into public.ayarlar (anahtar, deger, herkese_acik)
values ('aylik_duyuru', jsonb_build_object('goster', true, 'ay', 'Aralık', 'ust', '{ay} programı için', 'ana', 'tıklayınız!', 'alt', '',
  'tur', 'resim', 'formId', '', 'renk', 'nane'), true)
on conflict (anahtar) do nothing;
update public.ayarlar
  set deger = deger || jsonb_build_object(
    'goster', true, 'ay', 'Aralık', 'tur', 'resim',
    'resim', '/_blob/f88eff4d2b1568b12f9c8d94d23dd6f0.jpg',
    'resimler', jsonb_build_array(
      '/_blob/f88eff4d2b1568b12f9c8d94d23dd6f0.jpg',   -- 1. hafta · 1-6 Aralık
      '/_blob/555bfbe382821ae70e0eb93459a36c4a.jpg',   -- 2. hafta · 7-13 Aralık
      '/_blob/62dc0abf0a33e4ee2798a7c7872ad20e.jpg',   -- 3. hafta · 14-20 Aralık
      '/_blob/33f61ebbdeba88b0b6c52c3bf580f854.jpg',   -- 4. hafta · 21-27 Aralık
      '/_blob/b4613d0164ebaf2675012db455da0cf4.jpg'))  -- 5. hafta · 28-31 Aralık
  where anahtar = 'aylik_duyuru';
