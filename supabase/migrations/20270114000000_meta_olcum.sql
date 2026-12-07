-- Forest Club Urla · Meta Dönüşüm API'si (Conversions API) için bilet satış bildirimi (07.12.2026).
-- Ziyaretçi sitedeki çerez bandında "Kabul et" dediyse bilet isteği açılırken tarayıcı kimlikleri (_fbp, _fbc,
-- sayfa adresi) ve isteğin IP / tarayıcı bilgisi bilet_istekleri.olcum'a yazılır (form-gonder). İstek onaylanınca
-- (havale dekontu yönetimde, Shopier ödemesi bildirimle) satış meta_olaylari kuyruğuna düşer ve meta-olay Edge
-- Function'ı çağrılır; o da Meta'ya Purchase gönderir (eventID = bilet-<istek no>; tarayıcıdaki pikselle aynı, Meta bir
-- kez sayar). Onay vermemiş ziyaretçinin satışı Meta'ya gitmez. Gönderilemeyen olay 10 dakikada bir yeniden denenir
-- (en çok 5 kez; Meta 7 günden eski olayı kabul etmez).
-- Gerekli Edge Function secret'ı: META_CAPI_ANAHTARI (Meta Olay Yöneticisi › Ayarlar › Dönüşüm API'si › erişim
-- anahtarı oluştur). Yoksa olaylar kuyrukta bekler, hiçbir şey gönderilmez.

alter table public.bilet_istekleri add column if not exists olcum jsonb;
comment on column public.bilet_istekleri.olcum is
  'Meta ölçümü (yalnız çerez onayı verildiyse): fbp, fbc, sayfa, ip, ua. Satış bildirildikten 30 gün sonra silinir.';

create table if not exists public.meta_olaylari (
  istek_id bigint primary key references public.bilet_istekleri (id) on delete cascade,
  durum text not null default 'bekliyor' check (durum in ('bekliyor', 'gonderildi', 'hata')),
  deneme int not null default 0,
  hata text,
  created_at timestamptz not null default now(),
  gonderildi_at timestamptz
);
alter table public.meta_olaylari enable row level security;  -- politika yok: yalnız service_role
revoke all on public.meta_olaylari from anon, authenticated;

create or replace function public.meta_satis_kuyruga()
  returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.durum = 'onaylandi' and old.durum is distinct from 'onaylandi' and new.olcum is not null then
    insert into meta_olaylari (istek_id) values (new.id) on conflict (istek_id) do nothing;
    if found then perform edge_cagir('meta-olay'); end if;
  end if;
  return new;
end $$;
revoke execute on function public.meta_satis_kuyruga() from public, anon, authenticated;

drop trigger if exists bilet_istekleri_meta on public.bilet_istekleri;
create trigger bilet_istekleri_meta after update of durum on public.bilet_istekleri
  for each row execute function public.meta_satis_kuyruga();

-- Yeniden deneme (yalnız bekleyen varsa çağırır) ve eski ölçüm kimliklerinin temizliği (KVKK: amaç bitince)
create or replace function public.meta_olay_bakim()
  returns void language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from meta_olaylari where durum = 'bekliyor') then perform edge_cagir('meta-olay'); end if;
  update bilet_istekleri set olcum = null
    where olcum is not null and created_at < now() - interval '30 days';
end $$;
revoke execute on function public.meta_olay_bakim() from public, anon, authenticated;

select cron.schedule('meta-olay', '*/10 * * * *', $$ select public.meta_olay_bakim() $$);

-- Gizlilik / aydınlatma metni 1.2 (07.12.2026: Meta pikseli ve Dönüşüm API'si eklendi)
create or replace function public.riza_metin_surumu() returns text language sql immutable as $$ select '2026-12-07' $$;
revoke execute on function public.riza_metin_surumu() from public, anon, authenticated;
