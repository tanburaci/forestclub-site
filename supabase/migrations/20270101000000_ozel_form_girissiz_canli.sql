-- Forest Club Urla (30.11.2026): özel form girişsiz çalışmıyordu (Christmas Market başvuru bağlantısı başkalarında açılmıyor).
-- Neden: 20261125000000_ozel_form.sql canlıya ilk haliyle uygulandı (ozel_form yalnız authenticated); dosyadaki "girişsiz"
-- düzeltmesi sonradan aynı dosyaya yazıldı, göç tekrar çalışmadığı için canlıya gitmedi. Aşağısı o dosyanın güncel hali
-- (veri_kopyasi hariç: 20261206'da daha yenisi var). Hepsi tekrar çalıştırılabilir.
alter table public.formlar add column if not exists ozel boolean not null default false;
alter table public.formlar add column if not exists anahtar text not null default replace(gen_random_uuid()::text, '-', '');
create unique index if not exists formlar_anahtar on public.formlar (anahtar);

drop policy if exists uye_acik on public.formlar;
create policy uye_acik on public.formlar for select to authenticated using (acik and not ozel);

-- Özel form cevabı üyeye bağlı değil: ad ve e-postayla tutulur
alter table public.form_yanitlari drop constraint if exists form_yanitlari_pkey;
alter table public.form_yanitlari alter column uye_id drop not null;
alter table public.form_yanitlari add column if not exists ad text check (length(ad) <= 120);
alter table public.form_yanitlari add column if not exists eposta text check (length(eposta) <= 160);
alter table public.form_yanitlari drop constraint if exists form_yanitlari_kimlik;
alter table public.form_yanitlari add constraint form_yanitlari_kimlik check (uye_id is not null or (ad is not null and eposta is not null));
create unique index if not exists form_yanitlari_uye on public.form_yanitlari (form_id, uye_id);
create unique index if not exists form_yanitlari_eposta on public.form_yanitlari (form_id, eposta) where uye_id is null;
drop trigger if exists ad_denetle on public.form_yanitlari;
create trigger ad_denetle before insert or update of ad on public.form_yanitlari for each row when (new.ad is not null) execute function public.ad_denetle();

-- Bağlantıdaki anahtarla özel formu getirir (yalnız açıksa); bağlantıyı bilen herkes açabilir
create or replace function public.ozel_form(p_anahtar text)
  returns table (id bigint, baslik text, aciklama text, sorular jsonb)
  language sql stable security definer set search_path = public
  as $$ select f.id, f.baslik, f.aciklama, f.sorular from formlar f where f.ozel and f.acik and f.anahtar = p_anahtar $$;
revoke execute on function public.ozel_form(text) from public;
grant execute on function public.ozel_form(text) to anon, authenticated;

-- Cevapları sorulara göre doğrular; bilinmeyen alanlar atılır. Dönüş: temiz cevaplar
create or replace function public.form_cevap_temizle(f formlar, p_cevaplar jsonb)
  returns jsonb language plpgsql stable set search_path = public as $$
declare
  s jsonb;
  v jsonb;
  temiz jsonb := '{}';
  metin text;
  secim text;
begin
  if p_cevaplar is null or jsonb_typeof(p_cevaplar) <> 'object' then raise exception 'Cevaplar okunamadı.'; end if;
  for s in select * from jsonb_array_elements(f.sorular) loop
    v := p_cevaplar -> (s ->> 'id');
    if s ->> 'tur' = 'coklu' then
      if v is not null and jsonb_typeof(v) <> 'array' then raise exception '"%" için seçim okunamadı.', s ->> 'metin'; end if;
      v := coalesce(v, '[]');
      for secim in select jsonb_array_elements_text(v) loop
        if not (coalesce(s -> 'secenekler', '[]') ? secim) then raise exception '"%" için geçersiz seçim.', s ->> 'metin'; end if;
      end loop;
      if coalesce((s ->> 'zorunlu')::boolean, false) and jsonb_array_length(v) = 0 then
        raise exception '"%" sorusunu cevapla.', s ->> 'metin';
      end if;
      if jsonb_array_length(v) > 0 then temiz := temiz || jsonb_build_object(s ->> 'id', v); end if;
    else
      metin := case when v is null or jsonb_typeof(v) = 'null' then '' when jsonb_typeof(v) = 'string' then trim(v #>> '{}') else null end;
      if metin is null then raise exception '"%" için cevap okunamadı.', s ->> 'metin'; end if;
      if coalesce((s ->> 'zorunlu')::boolean, false) and metin = '' then raise exception '"%" sorusunu cevapla.', s ->> 'metin'; end if;
      if s ->> 'tur' = 'tek' and metin <> '' and not (coalesce(s -> 'secenekler', '[]') ? metin) then
        raise exception '"%" için geçersiz seçim.', s ->> 'metin';
      end if;
      if length(metin) > (case when s ->> 'tur' = 'uzun' then 2000 else 200 end) then
        raise exception '"%" cevabı çok uzun.', s ->> 'metin';
      end if;
      if metin <> '' then temiz := temiz || jsonb_build_object(s ->> 'id', metin); end if;
    end if;
  end loop;
  return temiz;
end $$;
revoke execute on function public.form_cevap_temizle(formlar, jsonb) from public, anon, authenticated;

drop function if exists public.form_yanitla(bigint, jsonb, text);
-- Üye cevabı (açık, özel olmayan form): tekrar gönderilirse güncellenir
create or replace function public.form_yanitla(p_form bigint, p_cevaplar jsonb)
  returns jsonb language plpgsql security definer set search_path = public as $$
declare
  u uyeler;
  f formlar;
  temiz jsonb;
begin
  select * into u from uyeler where user_id = auth.uid();
  if u.id is null then raise exception 'Üye kaydı bulunamadı.'; end if;
  select * into f from formlar where id = p_form;
  if f.id is null or not f.acik or f.ozel then raise exception 'Bu form artık cevap almıyor.'; end if;
  temiz := form_cevap_temizle(f, p_cevaplar);
  insert into form_yanitlari (form_id, uye_id, cevaplar) values (f.id, u.id, temiz)
    on conflict (form_id, uye_id) do update set cevaplar = excluded.cevaplar, updated_at = now();
  return temiz;
end $$;
revoke execute on function public.form_yanitla(bigint, jsonb) from public, anon;
grant execute on function public.form_yanitla(bigint, jsonb) to authenticated;

-- Özel form cevabı (girişsiz): anahtar, ad ve e-postayla; aynı e-posta tekrar gönderirse güncellenir
create or replace function public.ozel_form_yanitla(p_anahtar text, p_ad text, p_eposta text, p_cevaplar jsonb)
  returns jsonb language plpgsql security definer set search_path = public as $$
declare
  f formlar;
  ad text := trim(coalesce(p_ad, ''));
  ep text := lower(trim(coalesce(p_eposta, '')));
  temiz jsonb;
begin
  select * into f from formlar where ozel and acik and anahtar = coalesce(p_anahtar, '');
  if f.id is null then raise exception 'Bu form artık cevap almıyor.'; end if;
  if length(ad) < 3 or length(ad) > 120 then raise exception 'Adını ve soyadını yaz.'; end if;
  if ep !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(ep) > 160 then raise exception 'Geçerli bir e-posta yaz.'; end if;
  if (select count(*) from form_yanitlari where form_id = f.id) >= 1000 then raise exception 'Bu form artık cevap almıyor.'; end if;
  temiz := form_cevap_temizle(f, p_cevaplar);
  insert into form_yanitlari (form_id, ad, eposta, cevaplar) values (f.id, ad, ep, temiz)
    on conflict (form_id, eposta) where uye_id is null do update set ad = excluded.ad, cevaplar = excluded.cevaplar, updated_at = now();
  return temiz;
end $$;
revoke execute on function public.ozel_form_yanitla(text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.ozel_form_yanitla(text, text, text, jsonb) to service_role;


-- KVKK: anonimleştirilen üyenin aynı e-postayla verdiği özel form cevapları da silinir
create or replace function public.form_yanit_temizle() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  delete from form_yanitlari where uye_id = new.id or (uye_id is null and eposta = lower(old.eposta));
  return new;
end $$;
revoke execute on function public.form_yanit_temizle() from public, anon, authenticated;

-- Christmas Market formu: "Kendim getireceğim" sorusu (ihtiyaç sorusunun hemen ardından); askılık ihtiyaç sorusundan çıktı
update public.formlar f
   set sorular = (
     select jsonb_agg(x.q order by x.n)
       from (
         select case when e.q ->> 'id' = 's8'
                     then jsonb_set(e.q, '{secenekler}', '["Masa", "Sandalye", "Elektrik", "Hiçbiri, kendi düzenimle gelirim"]'::jsonb)
                     else e.q end as q,
                e.i * 10 as n
           from jsonb_array_elements(f.sorular) with ordinality as e(q, i)
         union all
         select '{"id": "s13", "metin": "Kendim getireceğim", "tur": "coklu", "secenekler": ["Askılık / kıyafet rafı", "Boy aynası", "Kendi masam / tezgâhım", "Masa örtüsü / tezgâh süsü", "Işık (ışık zinciri, lamba)", "Uzatma kablosu", "Tente / şemsiye", "Kart ödeme cihazı (POS)"], "zorunlu": false}'::jsonb,
                (select e.i * 10 + 5 from jsonb_array_elements(f.sorular) with ordinality as e(q, i) where e.q ->> 'id' = 's8')
       ) x
   )
 where f.anahtar = '2454c7b8c5250e9309f22f2c7af9367a'
   and not (f.sorular @> '[{"id": "s13"}]');
