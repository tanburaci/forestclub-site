-- Forest Club Urla (29.11.2026): her Pazartesi 09.00 (TR) aktif üyelere tek mail: o haftanın programı.
-- Etkinlik başına herkese ayrı hatırlatma yerine haftada bir özet (kullanıcı kararı). Kayıtlılara 3 gün önceki
-- "Etkinlik hatırlatması" aynen sürer; iptal/erteleme yalnız kayıtlılara ve bekleme listesine gider (değişmedi).
-- Mail kulüp görünümlü (eposta-gonder: logo, kart, düğme); aylık rozette o haftanın afişi varsa altına eklenir.
-- Para/fiyat yazmaz. Yönetim › E-postalar › "Haftanın programı": deneme maili gerçek haftanın verisiyle gider.
-- ZAMANLAYICI BU GÖÇTE KURULMAZ: kullanıcı deneme mailini onaylayınca ayrı göçle (cron) başlatılır.

insert into public.eposta_sablonlari (id, ad, ne_zaman, acik, gun, konu, metin, alanlar) values
  ('haftalik', 'Haftanın programı', 'Her Pazartesi 09.00''da aktif üyelere o haftanın etkinlikleriyle gider.', true, null,
   'Bu hafta ormanda 🌲 {aralik}',
   E'Merhaba {ad},\n\nBU HAFTA ORMANDA 🌲\n\nBu haftanın programı aşağıda. Görüşmek üzere!\n\n{program}\n\nForest Club Urla',
   array['ad', 'aralik', 'program'])
  on conflict (id) do nothing;

-- p_gun: haftanın herhangi bir günü; o haftanın Pazartesi–Pazar etkinlikleri → {aralik, program, resimler} (etkinlik yoksa null)
create or replace function public.haftalik_program_verisi(p_gun date)
  returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  pzt date := date_trunc('week', coalesce(p_gun, istanbul_bugun()))::date;
  paz date := date_trunc('week', coalesce(p_gun, istanbul_bugun()))::date + 6;
  AYLAR text[] := array['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  GUNLER text[] := array['PAZAR', 'PAZARTESİ', 'SALI', 'ÇARŞAMBA', 'PERŞEMBE', 'CUMA', 'CUMARTESİ'];
  program text := '';
  gun date;
  satir text;
  aralik text;
  a jsonb;
  hafta int;
  resimler jsonb := '[]'::jsonb;
  r record;
begin
  for gun in select generate_series(pzt, paz, interval '1 day')::date loop
    satir := '';
    for r in select e.ad, e.saat, e.uyelere from etkinlikler e
              where e.tarih = gun and e.durum = 'yayinda' order by coalesce(e.saat, ''), e.ad loop
      satir := satir || E'\n🌿 ' || coalesce('**' || nullif(trim(r.saat), '') || '** · ', '') || r.ad
               || case r.uyelere when 'ucretsiz' then ' · üyeliğe dahil' when 'yuzde50' then ' · üyelere %50 indirimli' else '' end;
    end loop;
    if satir <> '' then
      program := program || case when program = '' then '' else E'\n\n' end
                 || GUNLER[extract(dow from gun)::int + 1] || ' · ' || extract(day from gun)::int || ' ' || upper(AYLAR[extract(month from gun)::int])
                 || E'\n' || substr(satir, 2);
    end if;
  end loop;
  if program = '' then return null; end if;  -- etkinlik yoksa mail yok

  aralik := extract(day from pzt)::int || case when extract(month from pzt) = extract(month from paz) then '' else ' ' || AYLAR[extract(month from pzt)::int] end
            || '–' || extract(day from paz)::int || ' ' || AYLAR[extract(month from paz)::int];

  -- Aylık rozetin afişleri haftalara göre sıralı (1. hafta = ayın 1'ini içeren hafta); bu haftanınki eklenir
  select deger into a from ayarlar where anahtar = 'aylik_duyuru' and deger ->> 'tur' = 'resim';
  if a is not null and a ->> 'ay' = AYLAR[extract(month from pzt + 3)::int] and jsonb_typeof(a -> 'resimler') = 'array' then
    hafta := ((pzt - date_trunc('week', date_trunc('month', pzt + 3))::date) / 7) + 1;
    if a -> 'resimler' -> (hafta - 1) is not null then resimler := jsonb_build_array(a -> 'resimler' ->> (hafta - 1)); end if;
  end if;

  return jsonb_build_object('aralik', aralik, 'program', program, 'resimler', resimler, 'pazartesi', pzt);
end $$;
revoke execute on function public.haftalik_program_verisi(date) from public, anon, authenticated;

-- Pazartesi sabahı zamanlayıcı: aktif (dondurulmamış) üyelere; şablon kapalıysa ya da hafta boşsa hiçbir şey yapmaz
create or replace function public.haftalik_program_epostasi(p_gun date default null)
  returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v jsonb;
  u uyeler;
  n int := 0;
begin
  if not exists (select 1 from eposta_sablonlari where id = 'haftalik' and acik) then return jsonb_build_object('haftalik', 0); end if;
  v := haftalik_program_verisi(coalesce(p_gun, istanbul_bugun()));
  if v is null then return jsonb_build_object('haftalik', 0); end if;
  for u in select * from uye_duyurusu_alicilar('aktif') where durum <> 'donduruldu' loop
    if eposta_ekle('haftalik', u.eposta, (v - 'pazartesi') || jsonb_build_object('ad', split_part(u.ad, ' ', 1)),
                   'haftalik:' || u.id || ':' || (v ->> 'pazartesi'), u.id) is not null then
      n := n + 1;
    end if;
  end loop;
  return jsonb_build_object('haftalik', n);
end $$;
revoke execute on function public.haftalik_program_epostasi(date) from public, anon, authenticated;

-- Yönetim › E-postalar › "Bana deneme maili gönder": haftalık özet yarının haftasıyla (Pazar denenirse gelecek hafta)
-- gerçek etkinliklerle dolar. Diğer şablonlar eskisi gibi.
create or replace function public.eposta_deneme(p_sablon text)
  returns bigint language plpgsql security definer set search_path = public as $$
declare
  alici text := lower(trim(auth.email()));
  yarin date := istanbul_bugun() + 3;
  v jsonb;
  n bigint;
begin
  if not yonetici_mi() then raise exception 'Bu işlem yalnız yönetici içindir.'; end if;
  if demo_adres_mi(alici) then raise exception 'Demo adresine mail gönderilmez.'; end if;
  if not exists (select 1 from eposta_sablonlari where id = p_sablon and acik) then
    raise exception 'Şablon kapalı: önce “Otomatik gönderilsin”i açın.';
  end if;
  if p_sablon = 'haftalik' then
    v := haftalik_program_verisi(istanbul_bugun() + 1);
    if v is null then raise exception 'Bu hafta yayında etkinlik yok: deneme maili boş olurdu.'; end if;
    return eposta_ekle('haftalik', alici, (v - 'pazartesi') || jsonb_build_object('ad', 'Deniz'),
                       'deneme:haftalik:' || auth.uid() || ':' || extract(epoch from clock_timestamp())::bigint);
  end if;
  n := eposta_ekle(p_sablon, alici,
                   jsonb_build_object('ad', 'Deniz', 'bitis', to_char(yarin, 'DD.MM.YYYY'), 'kod', 'FC-U-0001',
                                      'etkinlik', 'Breakfast Club', 'tarih', tr_tarih(yarin), 'saat', '10.00', 'yer', 'Pinya, Urla',
                                      'duyuru', 'Örnek duyuru metni.', 'neden', 'Örnek gerekçe.', 'ozelGun', 'Evlilik yıldönümü',
                                      'biletKodu', 'FC-T-ORNEK', 'ozet', '• Örnek uyarı'),
                   'deneme:' || p_sablon || ':' || auth.uid() || ':' || extract(epoch from clock_timestamp())::bigint);
  return n;
end $$;
revoke execute on function public.eposta_deneme(text) from public, anon;
grant execute on function public.eposta_deneme(text) to authenticated;
