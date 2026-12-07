// Forest Club Urla · onaylanan bilet satışlarını Meta Dönüşüm API'sine (Conversions API) Purchase olarak bildirir
// (07.12.2026). Yalnız çerez bandında onay vermiş ziyaretçinin satışı kuyruğa düşer (göç 20270114000000_meta_olcum).
// Çağıran: bilet_istekleri onaylanınca tetikleyici ve 10 dakikada bir bakım işi (x-zamanlayici başlığıyla).
// eventID = bilet-<istek no>: tarayıcıdaki piksel aynı satışı aynı kimlikle gönderdiyse Meta bir kez sayar.
// E-posta ve telefon Meta'ya yalnız SHA-256 özeti olarak gider.
//
// Secrets: META_CAPI_ANAHTARI (zorunlu; yoksa hiçbir şey gönderilmez, olaylar bekler), ZAMANLAYICI_ANAHTARI,
//          isteğe bağlı META_PIKSEL (varsayılan 995217873343840), META_API_SURUMU (varsayılan v24.0),
//          META_TEST_KODU (Olay Yöneticisi › Olayları test et kodu; doluysa olaylar yalnız test ekranına düşer)
import { json, servisIstemcisi, zamanlayiciMi } from '../_ortak/ortak.ts';

const ADET = 50;
const EN_COK_DENEME = 5;
const YEDI_GUN = 7 * 24 * 3600;

async function ozet(metin: string): Promise<string> {
  const b = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(metin)));
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}

// Meta telefonu ülke koduyla, yalnız rakam ister: 0532 111 22 33 → 905321112233
export function telefonDuzelt(tel: string | null): string | null {
  let r = String(tel || '').replace(/\D/g, '');
  if (r.startsWith('00')) r = r.slice(2);
  if (r.length === 11 && r.startsWith('0')) r = `9${r}`;
  else if (r.length === 10 && r.startsWith('5')) r = `90${r}`;
  return r.length >= 11 ? r : null;
}

type Istek = {
  id: number; eposta: string; tel: string | null; tutar: number; karar_at: string | null;
  kalemler: { etkinlik_id?: number; etkinlik?: number; adet?: number }[]; olcum: Record<string, string> | null;
};

export async function olayYap(i: Istek): Promise<Record<string, unknown>> {
  const o = i.olcum || {};
  const kullanici: Record<string, unknown> = {};
  if (i.eposta) kullanici.em = [await ozet(i.eposta.trim().toLowerCase())];
  const tel = telefonDuzelt(i.tel);
  if (tel) kullanici.ph = [await ozet(tel)];
  if (o.fbp) kullanici.fbp = o.fbp;
  if (o.fbc) kullanici.fbc = o.fbc;
  if (o.ip) kullanici.client_ip_address = o.ip;
  if (o.ua) kullanici.client_user_agent = o.ua;
  const kalemler = Array.isArray(i.kalemler) ? i.kalemler : [];
  return {
    event_name: 'Purchase',
    event_time: Math.floor(new Date(i.karar_at || Date.now()).getTime() / 1000),
    event_id: `bilet-${i.id}`,
    action_source: 'website',
    ...(o.sayfa ? { event_source_url: o.sayfa } : {}),
    user_data: kullanici,
    custom_data: {
      currency: 'TRY', value: Number(i.tutar), order_id: `bilet-${i.id}`, content_type: 'product',
      content_ids: kalemler.map((k) => String(k.etkinlik_id ?? k.etkinlik)).filter((x) => x !== 'undefined'),
      num_items: kalemler.reduce((t, k) => t + (Number(k.adet) || 0), 0),
    },
  };
}

Deno.serve(async (istek) => {
  if (!zamanlayiciMi(istek)) return json(401, { hata: 'Yetkisiz.' });
  const anahtar = Deno.env.get('META_CAPI_ANAHTARI');
  if (!anahtar) return json(200, { sonuc: 'META_CAPI_ANAHTARI yok; olaylar bekliyor' });
  const piksel = Deno.env.get('META_PIKSEL') || '995217873343840';
  const surum = Deno.env.get('META_API_SURUMU') || 'v24.0';
  const testKodu = Deno.env.get('META_TEST_KODU') || '';
  const sb = servisIstemcisi();

  const { data: bekleyen, error } = await sb.from('meta_olaylari').select('istek_id, deneme')
    .eq('durum', 'bekliyor').order('created_at').limit(ADET);
  if (error) return json(500, { hata: error.message });
  if (!bekleyen?.length) return json(200, { sonuc: 'bekleyen yok' });
  const { data: istekler } = await sb.from('bilet_istekleri').select('id, eposta, tel, tutar, karar_at, kalemler, olcum')
    .in('id', bekleyen.map((b) => b.istek_id));

  const simdi = Math.floor(Date.now() / 1000);
  let giden = 0;
  for (const b of bekleyen) {
    const i = (istekler || []).find((x) => x.id === b.istek_id) as Istek | undefined;
    const sonuc = async (durum: string, hata: string | null) => {
      await sb.from('meta_olaylari').update({ durum, hata: hata ? hata.slice(0, 300) : null, deneme: b.deneme + 1,
        ...(durum === 'gonderildi' ? { gonderildi_at: new Date().toISOString() } : {}) }).eq('istek_id', b.istek_id);
    };
    if (!i) { await sonuc('hata', 'istek yok'); continue; }
    const olay = await olayYap(i);
    if (simdi - (olay.event_time as number) > YEDI_GUN) { await sonuc('hata', 'Meta 7 günden eski olayı kabul etmez'); continue; }
    try {
      const yanit = await fetch(`https://graph.facebook.com/${surum}/${piksel}/events?access_token=${encodeURIComponent(anahtar)}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: [olay], ...(testKodu ? { test_event_code: testKodu } : {}) }),
        signal: AbortSignal.timeout(10_000),
      });
      const govde = await yanit.json().catch(() => ({}));
      if (yanit.ok && govde.events_received) { await sonuc('gonderildi', null); giden++; continue; }
      const mesaj = `${yanit.status} ${govde?.error?.message || ''}`;
      console.error('meta-olay', b.istek_id, mesaj);
      await sonuc(b.deneme + 1 >= EN_COK_DENEME ? 'hata' : 'bekliyor', mesaj);
    } catch (h) {
      console.error('meta-olay', b.istek_id, h);
      await sonuc(b.deneme + 1 >= EN_COK_DENEME ? 'hata' : 'bekliyor', String(h));
    }
  }
  return json(200, { sonuc: `${giden} olay gönderildi` });
});
