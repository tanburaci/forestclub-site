-- Forest Club Urla (01.12.2026): etkinliği duyurusuz sil. Kullanıcı isteği: "duyuru yapmadan, kimse görmeden silinsin".
-- Yalnız yönetici. Kimseye mail gitmez; bu etkinlik için kuyrukta bekleyen mailler (hatırlatma vb.) da silinir.
-- Para izi olan etkinlik (bilet, bilet dekontu, ürün siparişi, muhasebe hareketi, tanışma bileti) silinmez:
-- onlar için "İptal / ertele" kullanılır. Kayıtlar, anket, etkinlik ürünleri ve planlama işleri birlikte silinir (cascade).
create or replace function public.etkinlik_sil(p_id bigint)
  returns jsonb language plpgsql security definer set search_path = public as $$
declare
  e etkinlikler;
  kayit int;
  neden text;
begin
  if not public.yonetici_mi() then raise exception 'Yalnız yönetici silebilir.'; end if;
  select * into e from etkinlikler where id = p_id for update;
  if e.id is null then raise exception 'Etkinlik bulunamadı.'; end if;
  neden := case
    when exists (select 1 from biletler where etkinlik_id = p_id) then 'satılmış bilet'
    when exists (select 1 from bilet_istekleri b, jsonb_array_elements(b.kalemler) k where (k ->> 'etkinlik_id')::bigint = p_id)
      then 'bilet ödemesi (dekont)'
    when exists (select 1 from urun_siparisleri where etkinlik_id = p_id) then 'ürün siparişi'
    when exists (select 1 from muhasebe_hareketleri where etkinlik_id = p_id) then 'muhasebe kaydı'
    when exists (select 1 from tanisma_biletleri where etkinlik_id = p_id) then 'tanışma rezervasyonu'
  end;
  if neden is not null then
    raise exception 'Bu etkinlikte % var; silinemez. Kayıtlılara haber vererek kapatmak için "İptal / ertele"yi kullanın.', neden;
  end if;
  select count(*) into kayit from etkinlik_kayitlari where etkinlik_id = p_id;
  delete from eposta_kuyrugu where etkinlik_id = p_id and durum in ('bekliyor', 'hata');
  delete from etkinlikler where id = p_id;
  return jsonb_build_object('silindi', p_id, 'ad', e.ad, 'tarih', e.tarih, 'kayit', kayit);
end $$;
revoke execute on function public.etkinlik_sil(bigint) from public, anon;
grant execute on function public.etkinlik_sil(bigint) to authenticated;
