-- Forest Club Urla (30.11.2026): Aralık rozetine tıklayınca tek sayfalık (düzeltilmiş) Aralık programı afişi açılır.
-- Haftalık özet maillerinde haftalık afişler kalır: eski 5 afiş 'haftalik' anahtarına taşınır (haftalik_ay = Aralık).
update public.ayarlar
  set deger = deger || jsonb_build_object(
    'haftalik', case when jsonb_typeof(deger -> 'haftalik') = 'array' then deger -> 'haftalik' else deger -> 'resimler' end,
    'haftalik_ay', 'Aralık',
    'resim', '/_blob/0cc7915111ad35a1a326c345fae5a1b8.jpg',
    'resimler', jsonb_build_array('/_blob/0cc7915111ad35a1a326c345fae5a1b8.jpg'))
  where anahtar = 'aylik_duyuru' and deger ->> 'ay' = 'Aralık';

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
  -- Haftalık afişler ayrıca tutulabilir (haftalik + haftalik_ay): rozette tek aylık afiş, haftalık mailde haftanınki
  if a is not null and jsonb_typeof(a -> 'haftalik') = 'array' and a ->> 'haftalik_ay' = AYLAR[extract(month from pzt + 3)::int] then
    hafta := ((pzt - date_trunc('week', date_trunc('month', pzt + 3))::date) / 7) + 1;
    if a -> 'haftalik' -> (hafta - 1) is not null then resimler := jsonb_build_array(a -> 'haftalik' ->> (hafta - 1)); end if;
  elsif a is not null and a ->> 'ay' = AYLAR[extract(month from pzt + 3)::int] and jsonb_typeof(a -> 'resimler') = 'array' then
    hafta := ((pzt - date_trunc('week', date_trunc('month', pzt + 3))::date) / 7) + 1;
    if a -> 'resimler' -> (hafta - 1) is not null then resimler := jsonb_build_array(a -> 'resimler' ->> (hafta - 1)); end if;
  end if;

  return jsonb_build_object('aralik', aralik, 'program', program, 'resimler', resimler, 'pazartesi', pzt);
end $$;
revoke execute on function public.haftalik_program_verisi(date) from public, anon, authenticated;

