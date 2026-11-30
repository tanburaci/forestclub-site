-- Forest Club Urla (30.11.2026): Aralık tek sayfalık afiş v2 — Sunset Club ve Breakfast Club altındaki ücret ifadeleri
-- ("biletli", "üyeliğe dahil") kaldırıldı; CHRISTMAS'taki noktalı İ düzeltildi.
update public.ayarlar
  set deger = deger || jsonb_build_object('resim', '/_blob/f31fffc555291b959331d5fe6d5b193e.jpg', 'resimler', jsonb_build_array('/_blob/f31fffc555291b959331d5fe6d5b193e.jpg'))
  where anahtar = 'aylik_duyuru' and deger ->> 'ay' = 'Aralık';
