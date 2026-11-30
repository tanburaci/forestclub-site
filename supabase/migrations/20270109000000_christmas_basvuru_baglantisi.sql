-- Forest Club Urla (30.11.2026): Christmas Market etkinliğinin bağlantısı tezgâh başvuru formu; etkinlik sayfasında
-- "Tezgâh açmak için başvur" kutusu çıkar (site, /form/?k= içeren bağlantıyı başvuru sayar, Instagram düğmesi göstermez).
update public.etkinlikler set link = 'https://www.forestcluburla.com/form/?k=2454c7b8c5250e9309f22f2c7af9367a'
 where id = 63 and tarih = '2026-12-19';
-- Saat aralığı afiştekiyle aynı (14.00–21.00)
update public.etkinlikler set saat = '14.00–21.00' where id = 63 and tarih = '2026-12-19' and saat = '14.00';
