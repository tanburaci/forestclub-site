-- Forest Club Urla (29.11.2026): Aralık programı afişlerindeki etkinlikler (panelden elle girilenler hariç:
-- Salı Morning Flow ve Çarşamba Ağrısız Yaşam Serileri zaten var). Kullanıcı kararı:
--   üyelere ücretsiz → üye olmayana bilet 1.000 TL; üyelere %50 → üye olmayana 1.500 TL;
--   Sunset Club Christmas Market ve Breakfast Club'ın ücreti belli değil → bilet boş (satılmaz), sonra panelden.
-- Saati afişte olmayanlar (Üyelerin Katkıları, 31 Aralık Breakfast Club) saatsiz girilir; panelden tamamlanır.
-- Aynı gün aynı adlı etkinlik varsa dokunulmaz (unique tarih+ad). Yayına girmek kimseye mail göndermez.
insert into public.etkinlikler (tarih, saat, tur, ad, kim, kontenjan, bilet_fiyati, uyelere, durum, tanisma_kontenjan, min_kisi, aciklama) values
  -- 1. hafta
  ('2026-12-02', '11:00', 'hareket', 'Chi Gong', 'Oya Uçarcı', 12, 1000, 'ucretsiz', 'yayinda', 5, 3, null),
  ('2026-12-03', null, 'bulusma', 'Üyelerin Katkıları | Topluluk Buluşması', null, 12, 1000, 'ucretsiz', 'yayinda', 5, 3, null),
  ('2026-12-05', '10:00', 'hareket', 'Tai Chi', 'Aybars Düzey', 12, 1000, 'ucretsiz', 'yayinda', 5, 3, null),
  ('2026-12-06', '16:00', 'bulusma', 'Bedenin Kökleri', 'Nazlı Ceyhan Sümter', 12, 1000, 'ucretsiz', 'yayinda', 5, 3, null),
  -- 2. hafta
  ('2026-12-09', '11:00', 'hareket', 'Chi Gong', 'Oya Uçarcı', 12, 1000, 'ucretsiz', 'yayinda', 5, 3, null),
  ('2026-12-10', null, 'bulusma', 'Üyelerin Katkıları | Topluluk Buluşması', null, 12, 1000, 'ucretsiz', 'yayinda', 5, 3, null),
  ('2026-12-12', '10:00', 'hareket', 'Tai Chi', 'Aybars Düzey', 12, 1000, 'ucretsiz', 'yayinda', 5, 3, null),
  ('2026-12-12', '16:00', 'atolye', 'Sound Healing | Tibet Ses Çanakları', 'Sultan Eroğlu', 12, 1500, 'yuzde50', 'yayinda', 5, 3, null),
  ('2026-12-13', '15:00', 'yoga', 'Orman Yogası', 'Deniz Öngeç', 12, 1000, 'ucretsiz', 'yayinda', 5, 3, null),
  ('2026-12-13', '16:00', 'atolye', 'Yılbaşı Süsü Atölyesi', 'Forest Club Urla', 12, 1500, 'yuzde50', 'yayinda', 5, 3, null),
  -- 3. hafta
  ('2026-12-16', '11:00', 'hareket', 'Chi Gong', 'Oya Uçarcı', 12, 1000, 'ucretsiz', 'yayinda', 5, 3, null),
  ('2026-12-17', null, 'bulusma', 'Üyelerin Katkıları | Topluluk Buluşması', null, 12, 1000, 'ucretsiz', 'yayinda', 5, 3, null),
  ('2026-12-19', '10:00', 'hareket', 'Tai Chi', 'Aybars Düzey', 12, 1000, 'ucretsiz', 'yayinda', 5, 3, null),
  ('2026-12-19', '14:00', 'bulusma', 'Sunset Club | Christmas Market', null, 35, null, null, 'yayinda', 5, null, '19 Aralık Cumartesi | 14.00–21.00'),
  ('2026-12-20', '15:00', 'atolye', 'Şefkat Meditasyonu', 'Hürriyet Keskin', 12, 1500, 'yuzde50', 'yayinda', 5, 3, null),
  -- 4. hafta
  ('2026-12-23', '11:00', 'hareket', 'Chi Gong', 'Oya Uçarcı', 12, 1000, 'ucretsiz', 'yayinda', 5, 3, null),
  ('2026-12-24', null, 'bulusma', 'Üyelerin Katkıları | Topluluk Buluşması', null, 12, 1000, 'ucretsiz', 'yayinda', 5, 3, null),
  ('2026-12-26', '10:00', 'hareket', 'Tai Chi', 'Aybars Düzey', 12, 1000, 'ucretsiz', 'yayinda', 5, 3, null),
  ('2026-12-27', '15:00', 'yoga', 'Orman Yogası', 'Deniz Öngeç', 12, 1500, 'yuzde50', 'yayinda', 5, 3, null),
  -- 5. hafta
  ('2026-12-31', null, 'bulusma', 'Breakfast Club × The Common Table | Yılın Son Buluşması', null, 35, null, null, 'yayinda', 5, null, null)
on conflict (tarih, ad) do nothing;
