-- Forest Club Urla (29.11.2026): Yönetim › Planlama. Etkinlik hazırlık işleri (ve etkinliğe bağlı olmayan genel işler):
-- sorumlu yönetici, son tarih, yapıldı işareti. Hazır iş listeleri (şablon): etkinliğe tek tıkla eklenir, son tarihler
-- etkinlik tarihinden geri sayılır (gun: kaç gün önce; eksi = etkinlikten sonra). Her sabah 09.00 (TR) her yöneticiye
-- kendi + sahipsiz bugünkü/geciken işleri mail olarak gider (iş yoksa gitmez). Yalnız yönetici görür ve yazar (RLS).

create table if not exists public.planlama_isleri (
  id bigint generated always as identity primary key,
  baslik text not null check (length(trim(baslik)) between 1 and 200),
  notlar text check (notlar is null or length(notlar) <= 1000),
  etkinlik_id bigint references public.etkinlikler (id) on delete cascade,
  sorumlu uuid references public.yoneticiler (user_id) on delete set null,
  son_tarih date,
  yapildi boolean not null default false,
  yapildi_at timestamptz,
  yapan uuid,
  sablon text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid()
);
create index if not exists planlama_isleri_acik on public.planlama_isleri (yapildi, son_tarih);
create index if not exists planlama_isleri_etkinlik on public.planlama_isleri (etkinlik_id);
alter table public.planlama_isleri enable row level security;
drop policy if exists yonetici_tam on public.planlama_isleri;
create policy yonetici_tam on public.planlama_isleri for all to authenticated using (public.yonetici_mi()) with check (public.yonetici_mi());
revoke all on public.planlama_isleri from anon;
grant select, insert, update, delete on public.planlama_isleri to authenticated;

-- Yapıldı işaretlenince kim/ne zaman kendiliğinden yazılır; geri alınınca silinir
create or replace function public.planlama_yapildi_isaretle() returns trigger language plpgsql set search_path = public as $$
begin
  if new.yapildi and (tg_op = 'INSERT' or not old.yapildi) then new.yapildi_at := now(); new.yapan := auth.uid();
  elsif not new.yapildi then new.yapildi_at := null; new.yapan := null; end if;
  return new;
end $$;
revoke execute on function public.planlama_yapildi_isaretle() from public, anon, authenticated;
drop trigger if exists planlama_yapildi on public.planlama_isleri;
create trigger planlama_yapildi before insert or update of yapildi on public.planlama_isleri
  for each row execute function public.planlama_yapildi_isaretle();

create table if not exists public.planlama_sablonlari (
  id bigint generated always as identity primary key,
  sablon text not null check (length(trim(sablon)) between 1 and 60),
  baslik text not null check (length(trim(baslik)) between 1 and 200),
  gun int not null default 0 check (gun between -60 and 120),
  sira int not null default 0
);
alter table public.planlama_sablonlari enable row level security;
drop policy if exists yonetici_tam on public.planlama_sablonlari;
create policy yonetici_tam on public.planlama_sablonlari for all to authenticated using (public.yonetici_mi()) with check (public.yonetici_mi());
revoke all on public.planlama_sablonlari from anon;
grant select, insert, update, delete on public.planlama_sablonlari to authenticated;

-- Şablonu etkinliğe uygular; o etkinlikte aynı başlıklı iş varsa atlar. Dönüş: eklenen iş sayısı
create or replace function public.planlama_sablon_uygula(p_etkinlik bigint, p_sablon text)
  returns int language plpgsql security definer set search_path = public as $$
declare
  t date;
  n int;
begin
  if not yonetici_mi() then raise exception 'Bu işlem yalnız yönetici içindir.'; end if;
  select tarih into t from etkinlikler where id = p_etkinlik;
  if t is null then raise exception 'Etkinlik bulunamadı.'; end if;
  if not exists (select 1 from planlama_sablonlari where sablon = p_sablon) then raise exception 'Şablon bulunamadı.'; end if;
  insert into planlama_isleri (baslik, etkinlik_id, son_tarih, sablon)
    select s.baslik, p_etkinlik, t - s.gun, p_sablon from planlama_sablonlari s
     where s.sablon = p_sablon
       and not exists (select 1 from planlama_isleri i where i.etkinlik_id = p_etkinlik and lower(i.baslik) = lower(s.baslik))
     order by s.gun desc, s.sira, s.id;
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.planlama_sablon_uygula(bigint, text) from public, anon;
grant execute on function public.planlama_sablon_uygula(bigint, text) to authenticated;

-- Hazır iş listeleri kullanıcıyla birlikte hazırlanıyor (Excel dosyası); gelince ayrı göçle yüklenir.

-- Sabah özeti maili (yöneticilere)
insert into public.eposta_sablonlari (id, ad, ne_zaman, acik, gun, konu, metin, alanlar) values
  ('planlama', 'Planlama: bugünün işleri (yöneticilere)', 'Her sabah 09.00''da, bugün ya da daha önce son tarihi olan açık işi olan yöneticiye gider.', true, null,
   'Bugünün planlama işleri ({sayi})',
   E'Merhaba {ad},\n\nBUGÜN VE GECİKEN İŞLER\n\n{isler}\n\nYaptıkça Yönetim › Planlama''dan üstünü çiz.\n\nhttps://www.forestcluburla.com/yonetim/\n\nForest Club Urla',
   array['ad', 'sayi', 'isler'])
  on conflict (id) do nothing;

create or replace function public.planlama_gunluk_ozet()
  returns jsonb language plpgsql security definer set search_path = public as $$
declare
  bugun date := istanbul_bugun();
  y record;
  liste text;
  sayi int;
  n int := 0;
begin
  for y in select yo.user_id, yo.ad, lower(u.email) as eposta from yoneticiler yo join auth.users u on u.id = yo.user_id where u.email is not null loop
    select string_agg(
             case when i.son_tarih < bugun then '🔴 **' || to_char(i.son_tarih, 'DD.MM') || '** · ' else '🟡 **Bugün** · ' end
             || i.baslik || coalesce(' · ' || e.ad, '') || case when i.sorumlu is null then ' (sahipsiz)' else '' end,
             E'\n' order by i.son_tarih, i.id),
           count(*)
      into liste, sayi
      from planlama_isleri i left join etkinlikler e on e.id = i.etkinlik_id
     where not i.yapildi and i.son_tarih <= bugun and (i.sorumlu = y.user_id or i.sorumlu is null);
    if sayi > 0 and eposta_ekle('planlama', y.eposta, jsonb_build_object('ad', split_part(y.ad, ' ', 1), 'sayi', sayi, 'isler', liste),
                                'planlama:' || y.user_id || ':' || bugun) is not null then
      n := n + 1;
    end if;
  end loop;
  return jsonb_build_object('planlama', n);
end $$;
revoke execute on function public.planlama_gunluk_ozet() from public, anon, authenticated;

select cron.unschedule('fc-planlama-ozet') where exists (select 1 from cron.job where jobname = 'fc-planlama-ozet');
select cron.schedule('fc-planlama-ozet', '2 6 * * *', $$select public.planlama_gunluk_ozet()$$);

-- Aralık'ta açık kalan işler (yalnız Aralık programının girildiği veritabanında; test veritabanında etkinlikler yok)
insert into public.planlama_isleri (baslik, etkinlik_id, son_tarih)
select v.baslik, e.id, v.son::date from (values
  ('2026-12-19', 'Sunset Club | Christmas Market', 'Bilet fiyatını belirle, siteye gir', '2026-12-05'),
  ('2026-12-19', 'Sunset Club | Christmas Market', 'Satıcıları / katılımcıları belirle', '2026-12-05'),
  ('2026-12-19', 'Sunset Club | Christmas Market', 'Açıklamayı yaz', '2026-12-07'),
  ('2026-12-31', 'Breakfast Club × The Common Table | Yılın Son Buluşması', 'Bilet fiyatını belirle, siteye gir', '2026-12-20'),
  ('2026-12-31', 'Breakfast Club × The Common Table | Yılın Son Buluşması', 'Saatini belirle, siteye gir', '2026-12-20'),
  ('2026-12-31', 'Breakfast Club × The Common Table | Yılın Son Buluşması', 'Açıklamayı yaz', '2026-12-21'),
  ('2026-12-03', 'Üyelerin Katkıları | Topluluk Buluşması', 'Saatini ve konusunu belirle, siteye gir', '2026-12-01'),
  ('2026-12-10', 'Üyelerin Katkıları | Topluluk Buluşması', 'Saatini ve konusunu belirle, siteye gir', '2026-12-07'),
  ('2026-12-17', 'Üyelerin Katkıları | Topluluk Buluşması', 'Saatini ve konusunu belirle, siteye gir', '2026-12-14'),
  ('2026-12-24', 'Üyelerin Katkıları | Topluluk Buluşması', 'Saatini ve konusunu belirle, siteye gir', '2026-12-21'),
  ('2026-12-02', 'Ağrısız Yaşam Serileri #01 | Boyun Resetleme', 'Afişi yeni konuya (Boyun) göre güncelle', '2026-11-30'),
  ('2026-12-02', 'Ağrısız Yaşam Serileri #01 | Boyun Resetleme', '2 Aralık''a kayıtlı üyelere konu değişikliğini (Üst Sırt → Boyun) bildir', '2026-11-30'),
  ('2026-12-09', 'Ağrısız Yaşam Serileri #02 | Üst Sırt Resetleme', 'Afişi yeni konuya (Üst Sırt) göre güncelle', '2026-12-04'),
  ('2026-12-16', 'Ağrısız Yaşam Serileri #03 | Bel Resetleme', 'Afişi yeni konuya (Bel) göre güncelle', '2026-12-11'),
  ('2026-12-23', 'Ağrısız Yaşam Serileri #04 | Kalça Resetleme', 'Afişi yeni konuya (Kalça) göre güncelle', '2026-12-18'),
  ('2026-12-12', 'Sound Healing | Tibet Ses Çanakları', 'Açıklamayı yaz', '2026-12-05'),
  ('2026-12-13', 'Orman Yogası', 'Açıklamayı yaz', '2026-12-06'),
  ('2026-12-13', 'Yılbaşı Süsü Atölyesi', 'Açıklamayı yaz', '2026-12-06'),
  ('2026-12-13', 'Yılbaşı Süsü Atölyesi', 'Malzemeleri al / hazırla', '2026-12-10'),
  ('2026-12-20', 'Şefkat Meditasyonu', 'Açıklamayı yaz', '2026-12-13'),
  ('2026-12-27', 'Orman Yogası', 'Açıklamayı yaz', '2026-12-20')
) as v (tarih, ad, baslik, son)
join public.etkinlikler e on e.tarih = v.tarih::date and e.ad = v.ad
where not exists (select 1 from public.planlama_isleri);
