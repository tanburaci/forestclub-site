// Forest Club Urla · Yönetim › Planlama: etkinlik hazırlık işleri ve genel işler (sorumlu, son tarih, yapıldı) + hazır iş
// listeleri (şablon). Sayfa (sayfalar/planlama-yonetim.dc.html) sekme ilk açıldığında #fc-planlama kutusuna bağlanır;
// veriyi kendisi okur ve yazar (RLS: yalnız yönetici).
(function () {
  'use strict';
  const A = window.FC_AYAR;
  const { sb } = window.FC_ORTAK;
  const SUTUN = 'id, baslik, notlar, etkinlik_id, sorumlu, son_tarih, yapildi, yapildi_at, sablon, created_at';
  const tekil = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

  window.FCPL = {
    // Yeni (id yok) → insert, var → update. Dönüş: kaydedilen satır
    kaydet: async (is) => {
      const satir = { baslik: String(is.baslik || '').trim(), notlar: is.notlar ? String(is.notlar).trim() : null,
        etkinlik_id: is.etkinlik_id ? Number(is.etkinlik_id) : null, sorumlu: is.sorumlu || null, son_tarih: is.son_tarih || null };
      const q = is.id ? sb.from('planlama_isleri').update(satir).eq('id', is.id) : sb.from('planlama_isleri').insert(satir);
      return tekil(await q.select(SUTUN).single());
    },
    yapildi: async (id, yapildi) => tekil(await sb.from('planlama_isleri').update({ yapildi }).eq('id', id).select(SUTUN).single()),
    sorumlu: async (id, sorumlu) => tekil(await sb.from('planlama_isleri').update({ sorumlu: sorumlu || null }).eq('id', id).select(SUTUN).single()),
    sil: async (id) => tekil(await sb.from('planlama_isleri').delete().eq('id', id).select('id').single()),
    // Şablonu etkinliğe uygular; dönüş: etkinliğin güncel işleri
    sablonUygula: async (etkinlikId, sablon) => {
      const { data: n, error } = await sb.rpc('planlama_sablon_uygula', { p_etkinlik: Number(etkinlikId), p_sablon: sablon });
      if (error) throw new Error(error.message);
      const isler = tekil(await sb.from('planlama_isleri').select(SUTUN).eq('etkinlik_id', Number(etkinlikId)));
      return { eklenen: n, isler };
    },
    kalemEkle: async (k) => tekil(await sb.from('planlama_sablonlari').insert({ sablon: k.sablon.trim(), baslik: k.baslik.trim(), gun: Number(k.gun) || 0, sira: Number(k.sira) || 0 })
      .select('*').single()),
    kalemSil: async (id) => tekil(await sb.from('planlama_sablonlari').delete().eq('id', id).select('id').single()),
  };

  window.FCPlanlamaAc = async () => {
    const el = document.getElementById('fc-planlama');
    if (!el || el.__planlama) return;
    el.__planlama = true;
    el.textContent = 'Yükleniyor…';
    try {
      const bugun = window.FC_ORTAK.bugun();
      const once = new Date(`${bugun}T12:00:00Z`); once.setUTCDate(once.getUTCDate() - 30);
      const [isler, sablonlar, etk, yon, kim] = await Promise.all([
        sb.from('planlama_isleri').select(SUTUN).order('son_tarih', { ascending: true, nullsFirst: false }).order('id').limit(1000),
        sb.from('planlama_sablonlari').select('*').order('sablon').order('gun', { ascending: false }).order('sira').order('id'),
        sb.from('etkinlikler').select('id, tarih, saat, ad, tur, durum').gte('tarih', once.toISOString().slice(0, 10)).order('tarih').order('saat').limit(500),
        sb.from('yoneticiler').select('user_id, ad').order('ad'),
        sb.auth.getUser(),
      ]);
      [isler, sablonlar, etk, yon].forEach((r) => { if (r.error) throw r.error; });
      window.FCPLV = { isler: isler.data, sablonlar: sablonlar.data, etkinlikler: etk.data, yoneticiler: yon.data,
        ben: kim.data && kim.data.user ? kim.data.user.id : null, bugun };
      const style = el.getAttribute('style');
      await window.DC.bagla('/sayfalar/planlama-yonetim.dc.html', el, { varliklar: A.varliklar });
      if (style) el.setAttribute('style', style);  // bagla kutunun stilini siler; sekme gizliyse gizli kalsın
    } catch (h) {
      el.__planlama = false;
      el.textContent = `Planlama açılamadı: ${h.message}. Sayfayı yenileyip tekrar deneyin.`;
      console.error(h);
    }
  };
})();
