-- Forest Club Urla (29.11.2026): üyelere duyuru maili kulüp görünümlü gider (eposta-gonder: logo, kart, düğme) ve
-- istenirse sitedeki aylık program afişleri (ayarlar.aylik_duyuru.resimler, 1. hafta → son hafta) mailin altına eklenir.
-- Üç işlev p_afisler (varsayılan false) alır; veriye 'resimler' (site içi /_blob yolları) konur.

create or replace function public.uye_duyurusu_afisleri(p_afisler boolean)
  returns jsonb language sql stable security definer set search_path = public as $$
  select case when not coalesce(p_afisler, false) then '[]'::jsonb else coalesce((
    select case when jsonb_typeof(deger -> 'resimler') = 'array' and jsonb_array_length(deger -> 'resimler') > 0 then deger -> 'resimler'
                when coalesce(deger ->> 'resim', '') <> '' then jsonb_build_array(deger ->> 'resim') end
      from ayarlar where anahtar = 'aylik_duyuru' and deger ->> 'tur' = 'resim'), '[]'::jsonb) end
$$;
revoke execute on function public.uye_duyurusu_afisleri(boolean) from public, anon, authenticated;

drop function if exists public.uye_duyurusu_onizle(text, text, bigint, text);
create function public.uye_duyurusu_onizle(p_konu text, p_metin text, p_etkinlik bigint default null, p_ad text default 'Ayşe',
                                           p_afisler boolean default false)
  returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  s eposta_sablonlari;
  ek text;
  v jsonb;
  k text;
  m text;
  a text;
begin
  if not yonetici_mi() then raise exception 'Bu işlem yalnız yönetici içindir.'; end if;
  select * into s from eposta_sablonlari where id = 'uye_duyuru';
  if s.id is null then raise exception 'Üye duyurusu şablonu bulunamadı.'; end if;
  ek := uye_duyurusu_etkinlik_metni(p_etkinlik);
  v := jsonb_build_object('ad', coalesce(nullif(trim(p_ad), ''), 'Ayşe'), 'konu', trim(coalesce(p_konu, '')), 'metin', trim(coalesce(p_metin, '')), 'etkinlik', ek);
  k := s.konu; m := s.metin;
  for a in select jsonb_object_keys(v) loop
    k := replace(k, '{' || a || '}', v ->> a);
    m := replace(m, '{' || a || '}', v ->> a);
  end loop;
  return jsonb_build_object('konu', k, 'metin', m, 'afis', jsonb_array_length(uye_duyurusu_afisleri(p_afisler)));
end $$;
revoke execute on function public.uye_duyurusu_onizle(text, text, bigint, text, boolean) from public, anon;
grant execute on function public.uye_duyurusu_onizle(text, text, bigint, text, boolean) to authenticated;

drop function if exists public.uye_duyurusu_deneme(text, text, bigint);
create function public.uye_duyurusu_deneme(p_konu text, p_metin text, p_etkinlik bigint default null, p_afisler boolean default false)
  returns text language plpgsql security definer set search_path = public as $$
declare
  k text := trim(coalesce(p_konu, ''));
  m text := trim(coalesce(p_metin, ''));
  ep text;
  ad text;
begin
  if not yonetici_mi() then raise exception 'Bu işlem yalnız yönetici içindir.'; end if;
  if length(k) < 3 or length(k) > 150 then raise exception 'Konu 3–150 karakter olmalı.'; end if;
  if length(m) < 10 or length(m) > 5000 then raise exception 'Metin 10–5000 karakter olmalı.'; end if;
  select lower(email) into ep from auth.users where id = auth.uid();
  if ep is null then raise exception 'Giriş adresin bulunamadı.'; end if;
  select y.ad into ad from yoneticiler y where y.user_id = auth.uid();
  if eposta_ekle('uye_duyuru', ep, jsonb_build_object('ad', split_part(coalesce(ad, 'Yönetici'), ' ', 1), 'konu', '[DENEME] ' || k, 'metin', m,
                 'etkinlik', uye_duyurusu_etkinlik_metni(p_etkinlik), 'resimler', uye_duyurusu_afisleri(p_afisler)),
                 'uye_duyuru_deneme:' || auth.uid() || ':' || extract(epoch from clock_timestamp())) is null then
    raise exception 'Deneme maili bu adrese gönderilemiyor (%).', ep;
  end if;
  return ep;
end $$;
revoke execute on function public.uye_duyurusu_deneme(text, text, bigint, boolean) from public, anon;
grant execute on function public.uye_duyurusu_deneme(text, text, bigint, boolean) to authenticated;

drop function if exists public.uye_duyurusu_gonder(text, text, text, bigint);
create function public.uye_duyurusu_gonder(p_hedef text, p_konu text, p_metin text, p_etkinlik bigint default null, p_afisler boolean default false)
  returns jsonb language plpgsql security definer set search_path = public as $$
declare
  k text := trim(coalesce(p_konu, ''));
  m text := trim(coalesce(p_metin, ''));
  ek text;
  r jsonb;
  d bigint;
  u uyeler;
  n int := 0;
begin
  if not yonetici_mi() then raise exception 'Bu işlem yalnız yönetici içindir.'; end if;
  if p_hedef not in ('aktif', 'pasif', 'hepsi') then raise exception 'Kime gideceğini seç.'; end if;
  if length(k) < 3 or length(k) > 150 then raise exception 'Konu 3–150 karakter olmalı.'; end if;
  if length(m) < 10 or length(m) > 5000 then raise exception 'Metin 10–5000 karakter olmalı.'; end if;
  if (select count(*) from uye_duyurulari where created_at > now() - interval '1 day') >= 10 then
    raise exception 'Bugün çok fazla duyuru gönderildi; yarın tekrar dene.';
  end if;
  ek := uye_duyurusu_etkinlik_metni(p_etkinlik);
  r := uye_duyurusu_afisleri(p_afisler);
  insert into uye_duyurulari (hedef, konu, metin, gonderen, etkinlik_id) values (p_hedef, k, m, auth.uid(), p_etkinlik) returning id into d;
  for u in select * from uye_duyurusu_alicilar(p_hedef) loop
    if eposta_ekle('uye_duyuru', u.eposta, jsonb_build_object('ad', split_part(u.ad, ' ', 1), 'konu', k, 'metin', m, 'etkinlik', ek, 'resimler', r),
                   'uye_duyuru:' || d || ':' || u.id, u.id, p_etkinlik) is not null then
      n := n + 1;
    end if;
  end loop;
  update uye_duyurulari set alici = n where id = d;
  return jsonb_build_object('id', d, 'alici', n);
end $$;
revoke execute on function public.uye_duyurusu_gonder(text, text, text, bigint, boolean) from public, anon;
grant execute on function public.uye_duyurusu_gonder(text, text, text, bigint, boolean) to authenticated;
