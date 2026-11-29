// OTOMATİK ÜRETİLİR (araclar/dc_derle.mjs): sayfalar/planlama-yonetim.dc.html içindeki betik. Elle değiştirmeyin; .dc.html'i
// değiştirip `node araclar/dc_derle.mjs` çalıştırın.
window.DC.sinif('/sayfalar/planlama-yonetim.dc.html', function (DCLogic) {
class Component extends DCLogic {
  constructor(props) {
    super(props);
    // Canlıda veri js/planlama-yonetim.js'ten (window.FCPLV); önizlemede örnek
    const bugun = window.FC_ORTAK ? window.FC_ORTAK.bugun() : new Date().toISOString().slice(0, 10);
    const ileri = (n) => { const d = new Date(`${bugun}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
    const V = window.FCPLV || {
      bugun, ben: 'y1',
      yoneticiler: [{ user_id: 'y1', ad: 'İlker' }, { user_id: 'y2', ad: 'Pelin' }],
      etkinlikler: [{ id: 1, tarih: ileri(6), saat: '14:00', ad: 'Sunset Club | Christmas Market', tur: 'bulusma', durum: 'yayinda' }, { id: 2, tarih: ileri(2), saat: '10:00', ad: 'Morning Flow', tur: 'bulusma', durum: 'yayinda' }],
      isler: [{ id: 1, baslik: 'Bilet fiyatını belirle, siteye gir', etkinlik_id: 1, sorumlu: null, son_tarih: ileri(-1), yapildi: false, notlar: null },
        { id: 2, baslik: 'Afişi hazırla', etkinlik_id: 1, sorumlu: 'y2', son_tarih: bugun, yapildi: false, notlar: null },
        { id: 3, baslik: 'WhatsApp grubunu düzenle', etkinlik_id: null, sorumlu: 'y1', son_tarih: ileri(4), yapildi: false, notlar: 'yeni üyeleri ekle' },
        { id: 4, baslik: 'Matları say', etkinlik_id: 2, sorumlu: 'y1', son_tarih: ileri(-2), yapildi: true, notlar: null }],
      sablonlar: [{ id: 1, sablon: 'Sunset Club', baslik: 'Müzisyeni kesinleştir', gun: 21, sira: 1 }, { id: 2, sablon: 'Sunset Club', baslik: 'Fotoğrafları paylaş', gun: -2, sira: 2 }],
    };
    this.BOS = { id: null, baslik: '', etkinlik_id: '', sorumlu: '', son_tarih: '', notlar: '' };
    this.state = { ...V, yeniBiten: [], filtre: 'acik', form: null, formHata: '', silSor: null, mesaj: '', secim: {}, sablonAcik: false, kalem: { sablon: '', baslik: '', gun: '0' } };
  }
  renderVals() {
    const st = this.state;
    const P = window.FCPL;
    const bugun = st.bugun;
    const ileri = (n) => { const d = new Date(`${bugun}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
    const haftaSonu = ileri(7);
    const tYaz = (t) => (t ? t.slice(0, 10).split('-').reverse().join('.') : '');
    const GUNLER = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
    const gunAdi = (t) => GUNLER[new Date(`${t}T12:00:00Z`).getUTCDay()];
    const etkById = Object.fromEntries(st.etkinlikler.map((e) => [String(e.id), e]));
    const yonAd = Object.fromEntries(st.yoneticiler.map((y) => [y.user_id, y.ad]));
    const bilgi = (m) => this.setState({ mesaj: m });
    const yaz = (is, tamam) => (P ? is().then(tamam, (h) => bilgi(`Kaydedilemedi: ${h.message}`)) : tamam());
    const guncelle = (satir) => this.setState((s) => ({ isler: s.isler.some((x) => x.id === satir.id) ? s.isler.map((x) => (x.id === satir.id ? { ...x, ...satir } : x)) : [...s.isler, satir] }));

    const acik = st.isler.filter((i) => !i.yapildi);
    const geciken = (i) => !i.yapildi && i.son_tarih && i.son_tarih < bugun;
    const bugunku = (i) => !i.yapildi && i.son_tarih === bugun;
    const buHafta = (i) => !i.yapildi && i.son_tarih && i.son_tarih <= haftaSonu;
    const FILTRE = [
      // Az önce işaretlenen iş sayfa yenilenene dek listede üstü çizili kalır (geri almak kolay olsun)
      ['acik', 'Açık işler', (i) => !i.yapildi || st.yeniBiten.includes(i.id)], ['benim', 'Benim', (i) => (!i.yapildi || st.yeniBiten.includes(i.id)) && (i.sorumlu === st.ben || !i.sorumlu)],
      ['geciken', 'Geciken', geciken], ['bugun', 'Bugün', bugunku], ['hafta', 'Bu hafta', buHafta], ['bitti', 'Tamamlanan', (i) => i.yapildi],
    ];
    const f = FILTRE.find((x) => x[0] === st.filtre) || FILTRE[0];
    const sirala = (a, b) => (a.son_tarih || '9999').localeCompare(b.son_tarih || '9999') || a.id - b.id;
    const liste = st.isler.filter(f[2]).sort(st.filtre === 'bitti' ? (a, b) => String(b.yapildi_at || b.son_tarih || '').localeCompare(String(a.yapildi_at || a.son_tarih || '')) : sirala);

    const rozet = (i) => {
      if (i.yapildi) return ['Yapıldı', 'pl-rozet pl-tamam'];
      if (!i.son_tarih) return ['Tarihsiz', 'pl-rozet pl-ileri'];
      if (i.son_tarih < bugun) return [`Gecikti · ${tYaz(i.son_tarih)}`, 'pl-rozet pl-gec'];
      if (i.son_tarih === bugun) return ['Bugün', 'pl-rozet pl-bugun'];
      return [`${tYaz(i.son_tarih)} ${gunAdi(i.son_tarih)}`, 'pl-rozet pl-ileri'];
    };
    const etkYaz = (e) => (e ? `${e.ad} · ${tYaz(e.tarih)}` : '');

    // Şablon önerisi: etkinliğin adına / türüne göre, yalnız var olan listelerden
    const sablonAdlari = [...new Set(st.sablonlar.map((s) => s.sablon))];
    const oner = (e) => {
      const bul = (re) => sablonAdlari.find((s) => re.test(s)) || '';
      if (/sunset/i.test(e.ad)) return bul(/sunset/i);
      if (/breakfast|common table/i.test(e.ad)) return bul(/breakfast|common/i);
      if (/seri/i.test(e.ad)) return bul(/seri/i);
      if (/katkı/i.test(e.ad)) return bul(/katkı/i);
      if (/market/i.test(e.ad)) return bul(/market|özel gün|iş birliği/i);
      if (e.tur === 'atolye') return bul(/atölye/i);
      if (['yoga', 'hareket'].includes(e.tur) || /yoga|flow|chi|tai/i.test(e.ad)) return bul(/ders/i);
      return '';
    };
    const DURUM = { yayinda: 'Yayında', iptal: 'İptal', ertelendi: 'Ertelendi', taslak: 'Taslak' };
    const yakin = st.etkinlikler.filter((e) => e.tarih >= bugun && e.tarih <= ileri(45) && e.durum !== 'iptal');
    const fAlanYap = (k) => (e) => this.setState((s) => ({ form: { ...s.form, [k]: e.target.value }, formHata: '' }));
    const kAlanYap = (k) => (e) => this.setState((s) => ({ kalem: { ...s.kalem, [k]: e.target.value } }));
    const gunYazi = (g) => (g === 0 ? 'Etkinlik günü' : g > 0 ? `${g} gün önce` : `${-g} gün sonra`);

    return {
      mesaj: st.mesaj, mesajVar: !!st.mesaj,
      ozet: [['geciken', 'Geciken', st.isler.filter(geciken).length], ['bugun', 'Bugün', st.isler.filter(bugunku).length],
        ['hafta', 'Bu hafta', st.isler.filter(buHafta).length], ['acik', 'Açık iş', acik.length]].map(([id, ad, sayi]) => ({
        ad, sayi: String(sayi), secili: String(st.filtre === id), sec: () => this.setState({ filtre: id, silSor: null }) })),
      filtreler: FILTRE.map(([id, ad]) => ({ ad, secili: String(st.filtre === id), sinif: st.filtre === id ? 'fc-sekme fc-sekme-aktif' : 'fc-sekme', sec: () => this.setState({ filtre: id, silSor: null }) })),
      listeBos: liste.length === 0,
      bosYazi: st.filtre === 'bitti' ? 'Henüz tamamlanan iş yok.' : st.filtre === 'geciken' ? 'Geciken iş yok 🌿' : 'Burada iş yok. "+ Yeni iş" ile ekleyebilir ya da aşağıdan bir etkinliğe hazır liste ekleyebilirsin.',
      liste: liste.map((i) => {
        const [r, rs] = rozet(i);
        const e = i.etkinlik_id ? etkById[String(i.etkinlik_id)] : null;
        return {
          baslik: i.baslik, yapildi: !!i.yapildi, sinif: i.yapildi ? 'pl-satir pl-bitti' : 'pl-satir', etiket: `${i.baslik}: yapıldı`,
          rozet: r, rozetSinif: rs, etk: etkYaz(e) || (i.etkinlik_id ? 'Geçmiş etkinlik' : ''), etkVar: !!i.etkinlik_id,
          notlar: i.notlar || '', notVar: !!i.notlar, sorumlu: i.sorumlu || '',
          isaretle: (ev) => {
            const v = ev.target.checked;
            guncelle({ id: i.id, yapildi: v });
            if (v) this.setState((s) => ({ yeniBiten: [...s.yeniBiten, i.id] }));
            yaz(() => P.yapildi(i.id, v).catch((h) => { guncelle({ id: i.id, yapildi: !v }); throw h; }), () => {});
          },
          sorumluDegis: (ev) => { const v = ev.target.value; guncelle({ id: i.id, sorumlu: v || null }); yaz(() => P.sorumlu(i.id, v), () => {}); },
          duzenle: () => this.setState({ form: { id: i.id, baslik: i.baslik, etkinlik_id: i.etkinlik_id ? String(i.etkinlik_id) : '', sorumlu: i.sorumlu || '', son_tarih: i.son_tarih || '', notlar: i.notlar || '' }, formHata: '' }),
          silSor: st.silSor === i.id, silYok: st.silSor !== i.id, silEtiket: `${i.baslik}: sil`,
          sil: () => this.setState({ silSor: i.id }),
          silEvet: () => yaz(() => P.sil(i.id), () => this.setState((s) => ({ isler: s.isler.filter((x) => x.id !== i.id), silSor: null, mesaj: 'İş silindi.' }))),
        };
      }),

      yeniIs: () => this.setState({ form: { ...this.BOS }, formHata: '' }),
      formAcik: !!st.form, form: st.form || this.BOS, formBaslik: st.form && st.form.id ? 'İşi düzenle' : 'Yeni iş',
      formHata: st.formHata, formHataVar: !!st.formHata,
      fAlan: { baslik: fAlanYap('baslik'), etkinlik_id: fAlanYap('etkinlik_id'), sorumlu: fAlanYap('sorumlu'), son_tarih: fAlanYap('son_tarih'), notlar: fAlanYap('notlar') },
      formKapat: () => this.setState({ form: null, formHata: '' }),
      formKaydet: () => {
        const fm = st.form;
        if (!fm.baslik.trim()) return this.setState({ formHata: 'İşi yaz.' });
        const yerel = { baslik: fm.baslik.trim(), etkinlik_id: fm.etkinlik_id ? Number(fm.etkinlik_id) : null, sorumlu: fm.sorumlu || null, son_tarih: fm.son_tarih || null, notlar: fm.notlar.trim() || null };
        const tamam = (satir) => { guncelle({ yapildi: false, ...yerel, ...satir }); this.setState({ form: null, mesaj: fm.id ? 'İş güncellendi ✓' : 'İş eklendi ✓' }); };
        if (!P) return tamam({ id: fm.id || Date.now() });
        P.kaydet(fm).then(tamam, (h) => this.setState({ formHata: `Kaydedilemedi: ${h.message}` }));
      },
      etkSecenek: st.etkinlikler.filter((e) => e.tarih >= ileri(-7)).map((e) => ({ id: String(e.id), ad: `${tYaz(e.tarih)} · ${e.ad}` })),
      yonSecenek: st.yoneticiler.map((y) => ({ id: y.user_id, ad: y.ad })),

      hazirlikBos: yakin.length === 0,
      sablonAdlari,
      hazirlik: yakin.map((e) => {
        const isler = st.isler.filter((i) => String(i.etkinlik_id) === String(e.id));
        const biten = isler.filter((i) => i.yapildi).length;
        const sablon = st.secim[e.id] != null ? st.secim[e.id] : oner(e);
        return {
          ad: e.ad, tarih: `${tYaz(e.tarih)} ${gunAdi(e.tarih)}${e.saat ? ` · ${e.saat}` : ''}`,
          durum: isler.length ? `Hazırlık ${biten}/${isler.length}` : 'Henüz iş yok',
          toplam: String(isler.length), biten: String(biten), cubukEtiket: `${e.ad}: ${biten}/${isler.length} iş tamam`,
          cubuk: `width:${isler.length ? Math.round((biten / isler.length) * 100) : 0}%`,
          sablon, sablonSec: (ev) => { const v = ev.target.value; this.setState((s) => ({ secim: { ...s.secim, [e.id]: v } })); },
          uygula: () => {
            if (!sablon) return bilgi('Önce bir hazır liste seç.');
            if (!P) return bilgi(`Önizleme: "${sablon}" listesi eklendi.`);
            P.sablonUygula(e.id, sablon).then(({ eklenen, isler: yeni }) => {
              this.setState((s) => ({ isler: [...s.isler.filter((x) => String(x.etkinlik_id) !== String(e.id)), ...yeni],
                mesaj: eklenen ? `${e.ad}: ${eklenen} iş eklendi ✓` : `${e.ad}: bu listedeki işler zaten var.` }));
            }, (h) => bilgi(`Eklenemedi: ${h.message}`));
          },
        };
      }),

      sablonAcik: st.sablonAcik, sablonAcikYazi: String(st.sablonAcik), sablonDugme: st.sablonAcik ? 'Kapat' : 'Listeleri gör / düzenle',
      sablonAcKapa: () => this.setState((s) => ({ sablonAcik: !s.sablonAcik })),
      sablonBos: st.sablonlar.length === 0,
      sablonGruplari: sablonAdlari.map((ad) => {
        const k = st.sablonlar.filter((s) => s.sablon === ad).sort((a, b) => b.gun - a.gun || a.sira - b.sira || a.id - b.id);
        return { ad, sayi: String(k.length), kalemler: k.map((x) => ({ baslik: x.baslik, gunYazi: gunYazi(x.gun), silEtiket: `${x.baslik}: listeden çıkar`,
          sil: () => yaz(() => P.kalemSil(x.id), () => this.setState((s) => ({ sablonlar: s.sablonlar.filter((y) => y.id !== x.id) }))) })) };
      }),
      kalem: st.kalem, kAlan: { sablon: kAlanYap('sablon'), baslik: kAlanYap('baslik'), gun: kAlanYap('gun') },
      kalemEkle: () => {
        const k = st.kalem;
        const g = Number(k.gun);
        if (!k.sablon.trim() || !k.baslik.trim()) return bilgi('Liste adını ve işi yaz.');
        if (!Number.isInteger(g) || g < -60 || g > 120) return bilgi('"Kaç gün önce" -60 ile 120 arasında tam sayı olmalı.');
        const tamam = (satir) => this.setState((s) => ({ sablonlar: [...s.sablonlar, { sablon: k.sablon.trim(), baslik: k.baslik.trim(), gun: g, sira: 0, ...satir }], kalem: { sablon: k.sablon, baslik: '', gun: k.gun }, mesaj: 'Listeye eklendi ✓' }));
        if (!P) return tamam({ id: Date.now() });
        P.kalemEkle({ ...k, gun: g }).then(tamam, (h) => bilgi(`Eklenemedi: ${h.message}`));
      },
    };
  }
}
return Component;
});
