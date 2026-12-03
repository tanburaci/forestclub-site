// OTOMATİK ÜRETİLİR (araclar/dc_derle.mjs): sayfalar/site.dc.html içindeki betik. Elle değiştirmeyin; .dc.html'i
// değiştirip `node araclar/dc_derle.mjs` çalıştırın.
window.DC.sinif('/sayfalar/site.dc.html', function (DCLogic) {
class Component extends DCLogic {
  constructor(props) {
    super(props);
    // Tam ekran afiş Esc ile kapanır
    document.addEventListener('keydown', (e) => {
      // Etkinlik kartı klavyeyle de açılır (Tab ile gelinip Enter)
      if (e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('fs-kart-ac')) { e.preventDefault(); e.target.click(); return; }
      if (this.state.afisTam && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) return this.afisGit(e.key === 'ArrowRight' ? 1 : -1);
      if (e.key !== 'Escape') return;
      if (this.state.afisTam) return this.setState({ afisTam: '', afisListe: null });
      const dk = document.querySelector('.fs-dahil-kart-kapat');  // üyelik kartı: Esc kapatır
      if (dk) return dk.click();
      // Açık pencere (sepet, etkinlik kartı, formlar): Escape en üstteki pencerenin kapat düğmesine basar
      const pencereler = [...document.querySelectorAll('.fs-modal[role="dialog"]')].filter((m) => m.getClientRects().length);
      const kapat = pencereler.length && pencereler[pencereler.length - 1].querySelector('.fs-modal-kapat');
      if (kapat) kapat.click();
    });
    this.state = { uyeGirisli: false, gecmisTumu: false, sepet: {}, sepetAcik: false, sAdim: 'sepet', sAd: '', sEposta: '', sTel: '', sOnay: false, sHata: '', hak: null, sDosya: null, satilan: {}, biletler: [], tEtk: '', bAd: '', bTel: '', bEposta: '', bKosul: false, bDogal: false, bKvkk: false, bFoto: false, bHata: '', dDosya: null, dHata: '', dekontGitti: false, duyuruKapali: false, tanisma: '', tAd: '', tEposta: '', tOnay: false, tHata: '', uyeAdim: 'form', tur: 'tumu', asagi: false, kapali: false, cagriAcik: false, cagriAdim: 'afis', destek: '', dsTutar: 1000, dsElle: false, dsTutarYazi: '', dsHata: '', dsKopya: '', waSecAcik: false };
    this.bekle = null;
    this.kaydir = () => {
      if (this.bekle) return;
      this.bekle = requestAnimationFrame(() => {
        this.bekle = null;
        const asagi = window.scrollY > 620;
        const b = document.getElementById('bulusmalar');
        const uyelikTv = !!b && b.getBoundingClientRect().top < innerHeight * 0.6;
        // Etkinlik ürünleri ekrandayken telefondaki alt bilet çubuğu gizlenir (formu kapatmasın)
        const ur = document.getElementById('urunler');
        const urunEkranda = !!ur && ur.getBoundingClientRect().top < innerHeight - 90 && ur.getBoundingClientRect().bottom > 0;
        if (asagi !== this.state.asagi || uyelikTv !== !!this.state.uyelikTv || urunEkranda !== !!this.state.urunEkranda) this.setState({ asagi, uyelikTv, urunEkranda });
      });
    };
  }
  // Çoklu afişte bir ileri / geri (uçlarda durur)
  afisGit(yon) {
    const l = this.state.afisListe;
    if (!l || l.length < 2) return;
    const i = Math.min(l.length - 1, Math.max(0, (this.state.afisSira || 0) + yon));
    this.setState({ afisSira: i, afisTam: l[i] });
  }
  componentDidMount() {
    if (/^\/uyelik\/?$/.test(location.pathname)) document.title = 'Üyelik · Forest Club Urla';
    window.addEventListener('scroll', this.kaydir, { passive: true });
    this.kaydir();
    // Üye panelinde "Beni hatırla" ile giriş yapılmışsa düğme "Panelim" olur
    if (window.FCS && window.FCS.oturum) this.setState({ uyeGirisli: true });  // deneme sitesi: Supabase oturumu
    const uyeK = window.FCS && window.FCS.uye;  // ürün siparişi: üyenin bilgileri hazır, KVKK üyelikte onaylı
    if (uyeK && uyeK.ad && uyeK.eposta) this.setState({ uAd: uyeK.ad, uEposta: uyeK.eposta, uTel: uyeK.tel || '', uKvkk: true, uUye: true });
    this.etkinligeGit();
    window.addEventListener('hashchange', () => this.etkinligeGit());
    // Christmas Market pop-up'ı: 1,5 sn sonra; kapatan ya da düğmeye basan bir daha görmez
    if (!location.hash) setTimeout(() => {
      let kapali = false; try { kapali = !!localStorage.getItem('fc_xmas_kapali'); } catch (e) {}
      if (!kapali) this.setState({ xmasAcik: true });
    }, 1500);
    // Üyeliğe neler dahil pop-up'ı: 1,5 sn sonra; kapatan 7 gün boyunca görmez
    if (!location.hash) setTimeout(() => {
      let son = 0; try { son = Number(localStorage.getItem('fc_dahil_kapali')) || 0; } catch (e) {}
      if (Date.now() - son > 7 * 864e5) this.setState({ dahilAcik: true });
    }, 1500);
    // Shopier ödeme sayfasından dönüş: biletler bildirim gelince kesinleşir ve e-postayla gider
    if (location.hash === '#bilet-kart-tamam') {
      this.setState({ sepetAcik: true, sAdim: 'kartdonus' });
      history.replaceState(null, '', location.pathname + location.search);
    }
  }
  // Paylaşılan etkinlik bağlantısı (/#etkinlik-<id>): kart açılır (geçmişteyse geçmiş listesi genişler) ve ekrana kaydırılır
  etkinligeGit() {
    const m = /^#etkinlik-(\d+|\d{4}-\d{2}-\d{2})$/.exec(location.hash);
    if (!m) return;
    const liste = window.FCS ? window.FCS.etkinlikler : [];
    const b = liste.find((x) => String(x.id) === m[1] || (!x.id && x.tarih === m[1]));
    if (!b) return;
    if (b.id && !(window.FCS && window.FCS.tek)) { location.replace(`/e/${b.id}`); return; }
    this.setState({ tur: 'tumu', gecmisTumu: true, acikEtk: `${b.tarih}|${b.ad}` }, () => {
      const el = document.getElementById(location.hash.slice(1));
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
    });
  }
  // Shopier penceresindeki ödemeyi bekler: 4 sn'de bir sorulur, en çok 30 dk; gelince "Ödemen alındı" ve sepet boşalır
  kartTakipBaslat(id, eposta) {
    clearInterval(this.kartTakip);
    const bas = Date.now();
    this.kartTakip = setInterval(() => {
      if (Date.now() - bas > 30 * 60 * 1000 || !window.FCSBiletDurum) { clearInterval(this.kartTakip); return; }
      window.FCSBiletDurum(id, eposta).then((d) => {
        if (d === 'onaylandi') {
          clearInterval(this.kartTakip);
          this.setState({ sAdim: 'kartdonus', sepet: {}, hak: null, sepetAcik: true, sHata: '' });
        }
      }, () => {});
    }, 4000);
  }
  // Etkinliğe özel ürünler (/e/<id>): liste site.js'ten (FCS.urunler; sunucu yalnız etkinlik saatinin çevresinde verir),
  // sipariş form-gonder "urun_siparis" ile; tutar sunucuda. Kart: Shopier ayrı pencerede, ödeme gelince kod görünür;
  // havale: dekont; nakit: kod hemen görünür, standda ödenir (standda kart / POS yok)
  urunGorunum(tek, kartAcik) {
    const liste = (tek && window.FCS && window.FCS.urunler) || [];
    const st = this.state;
    const sec = st.uSec || {};
    const TL = (n) => `${Math.round(Number(n)).toLocaleString('tr-TR')} TL`;
    const toplam = liste.reduce((t, u) => t + (sec[u.id] || 0) * Number(u.fiyat), 0);
    const adim = st.uAdim || 'secim';
    const yol = st.uYol || (kartAcik ? 'kart' : '');
    const sip = st.uSiparis || {};
    // Stok: liste "kalan"ı verir (null / yok = sınırsız); en çok 20 ve kalan kadar
    const sinir = (id) => { const u = liste.find((x) => x.id === id); const k = u && u.kalan != null ? Math.floor(Number(u.kalan)) : 20; return Math.min(20, k); };
    const degis = (id, d) => this.setState((s) => {
      const eski = (s.uSec || {})[id] || 0;
      return { uSec: { ...(s.uSec || {}), [id]: Math.max(0, Math.min(sinir(id), eski + d)) }, uHata: '' };
    });
    const YOLLAR = [
      { id: 'kart', ad: 'Kredi / banka kartı', alt: kartAcik ? 'Shopier\'in güvenli ödeme sayfasında' : 'Şu an kapalı', kapali: !kartAcik },
      { id: 'havale', ad: 'Havale / EFT', alt: 'IBAN\'a gönder, dekontunu yükle' },
      { id: 'nakit', ad: 'Standda nakit', alt: 'Sipariş kodunu standda göster, nakit öde' },
    ];
    const TAMAM = {
      nakit: ['Siparişin alındı! 🌿', 'Bu kodu standdaki ekibimize göster, nakit öde; ürününü hemen al.'],
      kart: ['Ödemen alındı! 🌿', 'Teşekkürler! Bu kodu standdaki ekibimize göster, ürününü al. Onay e-postana da gönderildi.'],
      havale: ['Teşekkürler! 🌿', 'Dekontun bize ulaştı. Onaylanınca e-postana bilgi gelir; ürününü standdaki ekibimize bu kodu göstererek al.'],
    };
    const [tamamBaslik, tamamYazi] = TAMAM[sip.yol] || TAMAM.nakit;
    return {
      urunVar: liste.length > 0,
      urunler: liste.map((u) => ({
        ad: u.ad, foto: u.foto || '', fotoVar: !!u.foto, fiyatYazi: TL(u.fiyat), adet: String(sec[u.id] || 0),
        satilir: sinir(u.id) > 0, stokYazi: sinir(u.id) <= 0 ? 'Tükendi' : (u.kalan != null && Number(u.kalan) <= 5 ? `Son ${Math.floor(Number(u.kalan))} adet` : ''),
        arttirKapali: (sec[u.id] || 0) >= sinir(u.id),
        azalt: () => degis(u.id, -1), arttir: () => degis(u.id, 1), azaltEtiket: `${u.ad} adedini azalt`, arttirEtiket: `${u.ad} adedini arttır`,
      })),
      uSecimde: adim === 'secim', uDekontta: adim === 'dekont', uKartBekle: adim === 'kart', uTamam: adim === 'tamam',
      uAd: st.uAd || '', uEposta: st.uEposta || '', uTel: st.uTel || '', uKvkk: !!st.uKvkk, uHata: st.uHata || '',
      uUyeOzet: !!st.uUye, uAlanlar: !st.uUye, uUyeYazi: [st.uAd, st.uEposta, st.uTel].filter(Boolean).join(' · '),
      uUyeDegistir: () => this.setState({ uUye: false }),
      uAdYaz: (e) => this.setState({ uAd: e.target.value, uHata: '' }),
      uEpostaYaz: (e) => this.setState({ uEposta: e.target.value, uHata: '' }),
      uTelYaz: (e) => this.setState({ uTel: e.target.value, uHata: '' }),
      uKvkkDegis: () => this.setState((s) => ({ uKvkk: !s.uKvkk, uHata: '' })),
      uYollari: YOLLAR.map((y) => ({
        ...y, secili: yol === y.id ? 'true' : 'false', kapaliYazi: y.kapali ? 'true' : 'false', isaret: yol === y.id ? '●' : '○',
        sec: () => { if (!y.kapali) this.setState({ uYol: y.id, uHata: '' }); },
        stil: `display:flex;gap:12px;align-items:flex-start;text-align:left;width:100%;font:inherit;color:#111111;border:2.5px solid #111111;border-radius:12px;padding:12px 14px;cursor:${y.kapali ? 'not-allowed' : 'pointer'};${yol === y.id ? 'background:#C9E33A;box-shadow:3px 3px 0 #111111' : 'background:#FFFFFF'};${y.kapali ? 'opacity:.55' : ''}`,
      })),
      uDugme: toplam ? `Siparişi ver · ${TL(toplam)}` : 'Ürün seç',
      uGonder: () => {
        if (/…$/.test(st.uHata || '')) return;  // gönderim sürüyor: çift tıklama ikinci sipariş açmasın
        const kalemler = liste.filter((u) => sec[u.id] > 0).map((u) => ({ urun: u.id, adet: sec[u.id] }));
        const ad = (st.uAd || '').trim();
        const eposta = (st.uEposta || '').trim();
        const tel = (st.uTel || '').trim();
        if (!kalemler.length) return this.setState({ uHata: 'En az bir ürün seç.' });
        if (!ad) return this.setState({ uHata: 'Adını yaz.' });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eposta)) return this.setState({ uHata: 'Geçerli bir e-posta yaz.' });
        if (tel.replace(/\D/g, '').length < 10) return this.setState({ uHata: 'Telefon numaranı yaz.' });
        if (!yol) return this.setState({ uHata: 'Ödeme yöntemini seç.' });
        if (!st.uKvkk) return this.setState({ uHata: 'Devam etmek için KVKK metnini onayla.' });
        if (!window.FCSUrunSiparis) return this.setState({ uHata: 'Önizleme: gerçek sitede sipariş burada verilir.' });
        // Kart: pencere tıklama anında açılır (sonra açılırsa tarayıcı engeller), adres sunucudan gelince yüklenir
        let pencere = null;
        if (yol === 'kart') {
          pencere = window.FCShopierPencere ? window.FCShopierPencere() : null;
        }
        this.setState({ uHata: 'Gönderiliyor…' });
        window.FCSUrunSiparis({ etkinlik: tek.id, kalemler, ad, eposta, tel, yol, kvkk: true }).then((s) => {
          if (s.yol === 'kart' && /^https:\/\//.test(s.sayfa || '')) {
            if (window.FCShopierGit) window.FCShopierGit(pencere, s.sayfa);
            this.setState({ uAdim: 'kart', uSiparis: s, uSayfa: s.sayfa, uPencereYok: !pencere || pencere.closed, uHata: '', uSec: {} });
            this.urunTakip(s.id, eposta);
            return;
          }
          if (pencere && !pencere.closed) pencere.close();
          this.setState({ uAdim: s.yol === 'havale' ? 'dekont' : 'tamam', uSiparis: s, uHata: '', uSec: {} });
        }).catch((h) => { if (pencere && !pencere.closed) pencere.close(); this.setState({ uHata: h.message }); });
      },
      uKod: sip.kod || '', uTutarYazi: sip.tutar ? TL(sip.tutar) : '', uTamamBaslik: tamamBaslik, uTamamYazi: tamamYazi,
      uSayfa: st.uSayfa || '#', uPencereYazi: st.uPencereYok ? "Shopier'de öde" : 'Ödeme penceresini yeniden aç',
      uDekontSec: (e) => this.setState({ uDosya: (e.target.files && e.target.files[0]) || null, uHata: '' }),
      uDekontGonder: () => {
        if (/…$/.test(st.uHata || '')) return;
        const kutu = document.querySelector('.fe-urunler input[type="file"]');
        const dosya = st.uDosya || (kutu && kutu.files && kutu.files[0]) || null;
        if (!dosya) return this.setState({ uHata: 'Dekontu seç.' });
        this.setState({ uHata: 'Yükleniyor…' });
        window.FCSUrunDekont(sip, st.uEposta, dosya).then(() => this.setState({ uAdim: 'tamam', uDosya: null, uHata: '' }), (h) => this.setState({ uHata: h.message }));
      },
      uYeni: () => { clearInterval(this.urunTakipNo); this.setState({ uAdim: 'secim', uSiparis: null, uSec: {}, uHata: '' }); },
    };
  }
  // Shopier penceresindeki ürün ödemesini bekler: 4 sn'de bir sorulur, en çok 30 dk
  urunTakip(id, eposta) {
    clearInterval(this.urunTakipNo);
    const bas = Date.now();
    this.urunTakipNo = setInterval(() => {
      if (Date.now() - bas > 30 * 60 * 1000 || !window.FCSUrunDurum) { clearInterval(this.urunTakipNo); return; }
      window.FCSUrunDurum(id, eposta).then((d) => {
        if (d === 'onaylandi') { clearInterval(this.urunTakipNo); this.setState({ uAdim: 'tamam', uHata: '' }); }
        if (d === 'reddedildi') { clearInterval(this.urunTakipNo); this.setState({ uHata: 'Ödemen siparişle eşleşmedi; ücretin iade edilecek. Ayrıntı e-postanda.' }); }
      }, () => {});
    }, 4000);
  }
  componentWillUnmount() {
    clearInterval(this.urunTakipNo);
    clearInterval(this.kartTakip);
    clearInterval(this.uyeTakip);
    clearInterval(this.destekTakip);
    window.removeEventListener('scroll', this.kaydir);
    if (this.bekle) cancelAnimationFrame(this.bekle);
  }
  renderVals() {
    const { tur } = this.state;
    const pill = (bg, fg) => `background:${bg};color:${fg};font-size:12px;font-weight:700;border-radius:999px;padding:4px 10px`;
    // Instagram @forestcluburla gönderilerinden (eskiden yeniye); bugün: 24.10.2026
    const IG = 'https://www.instagram.com/p/';
    const BUGUN = window.FCS ? window.FCS.bugun : window.FCS_HATA ? window.FC_ORTAK.bugun() : '2026-10-24';  // deneme sitesinde gerçek bugün
    // Deneme sitesinde veri gelmezse örnek liste gösterilmez (site.js FCS_HATA); tasarım önizlemesinde örnekler kalır
    const tumu = (window.FCS ? window.FCS.etkinlikler : window.FCS_HATA ? [] : [
      { tarih: '2026-09-11', gun: '11', ay: 'EYLÜL', haftaGunu: 'Cuma', ad: 'Sunset Club', saat: '18.30', tur: 'bulusma', metin: 'Fruma Table ile fine casual sunset bites, Taylan Aktuğ ile Rhythm Lab ve drum circle, DJ Jamie S.', link: 'https://www.instagram.com/forestcluburla/' },
      { tarih: '2026-09-12', gun: '12–13', ay: 'EYLÜL', haftaGunu: 'Cmt–Paz', ad: 'Tai Chi Günleri', saat: '2 gün', tur: 'hareket', metin: 'Om Yoga Stüdyo × Forest Club, Urla.', link: 'https://www.instagram.com/forestcluburla/' },
      { tarih: '2026-09-27', gun: '27', ay: 'EYLÜL', haftaGunu: 'Pazar', ad: 'Sunset Club', saat: '17.30', tur: 'bulusma', metin: 'Fruma Table ile fine casual sunset bites, Tayga Live Set (Mehmet Denizci), Elif Bilgen ile orman banyosu.', link: IG + 'DeMtTC7D_9H/' },
      { tarih: '2026-09-30', gun: '30', ay: 'EYLÜL', haftaGunu: 'Çarşamba', ad: 'Breakfast Club', saat: '09.30–12.00', tur: 'bulusma', metin: '09.30 Body Sculpt (Merve Bircan) · 10.30 kahve molası · 11.00 Rhythm Lab (Taylan Aktuğ) · 12.00 ağaçların altında brunch.', link: IG + 'Dd05NIvM9Ec/' },
      { tarih: '2026-10-06', gun: '06', ay: 'EKİM', haftaGunu: 'Salı', ad: 'Vinyasa Yoga', saat: '09.00', tur: 'yoga', metin: 'Duygu İşcan ile.', link: IG + 'DeFDnS5DKWB/' },
      { tarih: '2026-10-06', gun: '06', ay: 'EKİM', haftaGunu: 'Salı', ad: 'Yin Yoga', saat: '19.00', tur: 'yoga', metin: 'Hürriyet Keskin ile.', link: IG + 'DeFDnS5DKWB/' },
      { tarih: '2026-10-07', gun: '07', ay: 'EKİM', haftaGunu: 'Çarşamba', ad: 'Forest Yoga', saat: '09.00', tur: 'yoga', metin: 'Deniz Öngeç ile.', link: IG + 'DeFDnS5DKWB/' },
      { tarih: '2026-10-08', gun: '08', ay: 'EKİM', haftaGunu: 'Perşembe', ad: 'Hatha Yoga', saat: '09.00', tur: 'yoga', metin: 'Aslı Albayrak ile.', link: IG + 'DeFDnS5DKWB/' },
      { tarih: '2026-10-08', gun: '08', ay: 'EKİM', haftaGunu: 'Perşembe', ad: 'Clay & Create Seramik Atölyesi', saat: '17.00–19.00', tur: 'atolye', metin: 'Şule Kunak ile seramik atölyesi.', link: IG + 'DeFDnS5DKWB/' },
      { tarih: '2026-10-09', gun: '09', ay: 'EKİM', haftaGunu: 'Cuma', ad: 'Sunset Club × Subkult', saat: '18.00–21.00', tur: 'bulusma', metin: 'Pizza Sunset Club: DJ Sivo ile scratch atölyesi, DJ Gasm müzik, akşam boyu pizza. Biletler Biletinial’da.', link: IG + 'DeFDnS5DKWB/' },
      { tarih: '2026-10-24', gun: '24', ay: 'EKİM', haftaGunu: 'Cumartesi', ad: 'The Common Table', saat: '09.30–12.00', tur: 'bulusma', metin: 'A Forest Club Gathering · Forest Club Urla, Pinya. Kontenjan sınırlı.', link: 'https://www.instagram.com/reel/De0pra3EXUJ/' },
      // Örnek ileri tarihli etkinlikler (demo): satis = fiyat, üye kuralı, kontenjan, şimdiye kadar kayıtlı/satılan
      { tarih: '2026-10-26', gun: '26', ay: 'EKİM', haftaGunu: 'Pazar', ad: 'Breakfast Club', saat: '10.00–12.00', tur: 'bulusma', metin: 'Örnek etkinlik (demo).', link: '#', satis: { fiyat: 600, uye: 'ucretsiz', kontenjan: 35, kayitli: 21 } },
      { tarih: '2026-11-02', gun: '02', ay: 'KASIM', haftaGunu: 'Pazar', ad: 'Sunset Club', saat: '17.30–20.30', tur: 'bulusma', metin: 'Örnek etkinlik (demo).', link: '#', satis: { fiyat: 900, uye: 'ucretsiz', kontenjan: 25, kayitli: 25 } },
      { tarih: '2026-11-07', gun: '07', ay: 'KASIM', haftaGunu: 'Cumartesi', ad: 'Seramik Atölyesi', saat: '14.00–17.00', tur: 'atolye', metin: 'Örnek atölye (demo). Malzeme dahil.', link: '#', satis: { fiyat: 1500, uye: 'yuzde50', kontenjan: 12, kayitli: 5 } },
      { tarih: '2026-11-09', gun: '09', ay: 'KASIM', haftaGunu: 'Pazartesi', ad: 'Vinyasa Yoga', saat: '09.00–10.30', tur: 'yoga', metin: 'Örnek ders (demo). Matını getir; yedek mat var.', link: '#', satis: { fiyat: 400, uye: 'yuzde50', kontenjan: 20, kayitli: 11 } },
      { tarih: '2026-11-14', gun: '14', ay: 'KASIM', haftaGunu: 'Cumartesi', ad: 'Sunset Club', saat: '17.00–20.00', tur: 'bulusma', metin: 'Örnek etkinlik (demo). Canlı müzik ve gün batımı ikramı.', link: '#', satis: { fiyat: 900, uye: 'ucretsiz', kontenjan: 50, kayitli: 32 } },
      { tarih: '2026-11-16', gun: '16', ay: 'KASIM', haftaGunu: 'Pazartesi', ad: 'Tai Chi Sabahı', saat: '10.00–11.30', tur: 'hareket', metin: 'Örnek ders (demo). Rahat kıyafet yeterli.', link: '#', satis: { fiyat: 450, uye: 'yuzde50', kontenjan: 20, kayitli: 10 } },
      { tarih: '2026-11-22', gun: '22', ay: 'KASIM', haftaGunu: 'Pazar', ad: 'Clay & Create Seramik', saat: '14.00–17.00', tur: 'atolye', metin: 'Örnek atölye (demo). Malzeme ve fırınlama dahil.', link: '#', satis: { fiyat: 1500, uye: 'yuzde50', kontenjan: 12, kayitli: 11 } },
      { tarih: '2026-11-30', gun: '30', ay: 'KASIM', haftaGunu: 'Pazar', ad: 'Breakfast Club', saat: '10.00–12.00', tur: 'bulusma', metin: 'Örnek etkinlik (demo).', link: '#', satis: { fiyat: 600, uye: 'ucretsiz', kontenjan: 35, kayitli: 13 } },
    ]).map((b) => {
      const gecti = b.tarih < BUGUN, bugun = b.tarih === BUGUN;
      // Google Takvim bağlantısı: saat yazılıysa o saat (bitiş yoksa 2 saat), yoksa tüm gün
      const g = b.tarih.replace(/-/g, '');
      const s = /(\d{2})\.(\d{2})(?:\s*[–-]\s*(\d{2})\.(\d{2}))?/.exec(b.saat);
      let tarihler;
      // Saatler takvimde İstanbul saati (ctz); bitiş başlangıçtan önceyse (gece yarısını geçen etkinlik) ertesi gün
      const an = (sa, dk) => new Date(`${b.tarih}T${sa}:${dk}:00Z`);
      const bas = s ? an(s[1], s[2]) : null;
      if (bas && !isNaN(bas)) {
        let bit = s[3] ? an(s[3], s[4]) : new Date(bas.getTime() + 2 * 3600e3);
        if (isNaN(bit)) bit = new Date(bas.getTime() + 2 * 3600e3);
        if (bit <= bas) bit = new Date(bit.getTime() + 24 * 3600e3);
        const yaz = (d) => `${d.toISOString().slice(0, 16).replace(/[-:]/g, '')}00`;
        tarihler = `${yaz(bas)}/${yaz(bit)}`;
      } else {
        const d = new Date(`${b.tarih}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1);
        tarihler = `${g}/${d.toISOString().slice(0, 10).replace(/-/g, '')}`;
      }
      const takvim = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Forest Club · ${b.ad}`)}&dates=${tarihler}&ctz=Europe/Istanbul&location=${encodeURIComponent('Pinya, Urla')}`;
      // Satış (örnek): fiyat TL, üye: ucretsiz | yuzde50 | tam; kontenjan ve kayıtlı (üye + satılan bilet)
      const sat = !gecti ? (b.satis || (!window.FCS && b.ad === 'The Common Table' ? { fiyat: 750, uye: 'ucretsiz', kontenjan: 35, kayitli: 20 } : null)) : null;
      // Kart önce kısa özet; karta (düğme ve bağlantılar dışında) dokununca açılır / kapanır
      const yakinda15 = !gecti && !bugun && (new Date(`${b.tarih}T12:00:00Z`) - new Date(`${BUGUN}T12:00:00Z`)) / 864e5 <= 15;
      const kartKey = `${b.tarih}|${b.ad}`;
      const acik = this.state.acikEtk === kartKey;
      // Paylaş: tek etkinliğin bağlantısı (/e/<id>: önizlemede afiş görünür, sonra /#etkinlik-<id>'ye gider); telefonda
      // paylaşım menüsü, değilse panoya kopyalanır
      const capa = b.id ? `etkinlik-${b.id}` : `etkinlik-${b.tarih}`;
      const paylasLink = b.id ? `${location.origin}/e/${b.id}` : `${location.origin}/#${capa}`;
      return {
        ...b, takvim, satis: sat ? { ...sat } : null, afisVar: !!b.afis, afisAcik: false, afisAlt: `${b.ad} afişi`, linkVar: !!b.link && b.link !== '#' && !/\/form\/\?k=/.test(b.link), basvuruVar: /\/form\/\?k=/.test(b.link || ''),
        acik: false, acikYazi: 'false', metinSinif: 'fs-ozet', acYazi: b.id ? 'Etkinlik sayfası →' : '',
        sayfa: b.id ? `/e/${b.id}` : '',
        // Karta dokununca etkinliğin kendi sayfası açılır (aşağı açılan kart yok)
        kartTikla: (e) => {
          if (e.target.closest('a, button, input, select, textarea, label')) return;
          if (b.id) location.href = `/e/${b.id}`;
        },
        afisAc: () => this.setState({ afisTam: b.afis, afisTamAlt: `${b.ad} afişi` }),
        capa, paylasEtiket: `${b.ad} etkinliğini paylaş`, paylasYazi: this.state.paylasildi === kartKey ? 'Bağlantı kopyalandı ✓' : 'Paylaş',
        paylas: () => {
          const metin = `${b.ad} · ${b.gun} ${b.ay} ${b.haftaGunu}${b.saat ? `, ${b.saat}` : ''} · Pinya, Urla`;
          const kopyala = () => {
            const tamam = () => this.setState({ paylasildi: kartKey });
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(paylasLink).then(tamam, () => window.prompt('Bağlantıyı kopyalayın:', paylasLink));
            else window.prompt('Bağlantıyı kopyalayın:', paylasLink);
          };
          if (navigator.share && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
            navigator.share({ title: `Forest Club Urla · ${b.ad}`, text: metin, url: paylasLink }).catch((h) => { if (h && h.name !== 'AbortError') kopyala(); });
          } else kopyala();
        },
        // "Yakında" yalnız 15 gün içindeki etkinliklerde; daha uzaktakilerde etiket yok
        kartSinif: b.iptal ? 'fs-urun fs-kart-ac fs-iptal' : b.ertelendi ? 'fs-urun fs-kart-ac fs-ertelendi' : 'fs-urun fs-kart-ac',
        etiket: b.iptal ? '' : gecti ? 'Gerçekleşti' : bugun ? 'Bugün' : yakinda15 ? 'Yakında' : '',
        rozet: b.iptal ? 'display:none' : gecti ? pill('#F0F0EE', '#3A3A3A') : bugun ? pill('#E4E4E2', '#111111') : yakinda15 ? pill('#111111', '#FFFFFF') : 'display:none',
        kart: `background:#FFFFFF;border-radius:20px;border:2.5px solid #111111;box-shadow:${bugun ? '7px 7px 0 #111111' : '4px 4px 0 #111111'};padding:18px;display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start;${gecti ? 'opacity:.78' : ''}`,
      };
    });
    const filtreler = [
      { id: 'tumu', ad: 'Hepsi' }, { id: 'bulusma', ad: 'Buluşmalar' }, { id: 'yoga', ad: 'Yoga' }, { id: 'hareket', ad: 'Tai Chi' }, { id: 'atolye', ad: 'Atölyeler' },
    ].map((f) => ({
      ...f,
      sec: () => this.setState({ tur: f.id }),
      stil: `font:600 14px Figtree,sans-serif;border-radius:999px;padding:10px 16px;min-height:44px;cursor:pointer;border:1px solid #111111;${f.id === tur ? 'background:#111111;color:#FFFFFF' : 'background:transparent;color:#111111'}`,
    }));
    const acik = this.state.asagi && !this.state.kapali;
    // Aylık duyuru (rozet + etkinlik şeridi): yönetim › Etkinlikler'den; {ay} seçilen ayla değişir
    const AYLIK = window.FC_AYLIK ? window.FC_AYLIK.oku(window.FCS && window.FCS.ayar && window.FCS.ayar.aylik_duyuru)
      : { goster: true, ay: 'Kasım', ust: 'Kasım programı için', ana: 'AÇIK ÇAĞRI!', alt: 'Fikrin mi var? Tıkla →', tur: 'cagri', formId: '', resim: '' };
    const ayDoldur = (m) => String(m || '').replace(/\{ay\}/g, AYLIK.ay);
    // Deneme sitesi: iletişim bilgileri yönetim panelindeki ayarlardan (ayarlar.iletisim)
    const IL = (window.FCS && window.FCS.ayar && window.FCS.ayar.iletisim) || {};
    const igAd = String(IL.instagram || '').replace(/^@/, '').trim();
    const ilt = {
      eposta: IL.eposta || 'forestcluburla@gmail.com', alan: IL.alan || 'Pinya, Urla',
      instagramLink: igAd ? `https://www.instagram.com/${encodeURIComponent(igAd)}/` : '#', instagramYazi: igAd ? `@${igAd}` : '[Instagram]',
      instagramVar: !!igAd || !(window.FCS || window.FCS_HATA), toplulukVar: /^https:\/\//.test(IL.topluluk || '') || !(window.FCS || window.FCS_HATA),
      toplulukLink: /^https:\/\//.test(IL.topluluk || '') ? IL.topluluk : '#', toplulukYazi: /^https:\/\//.test(IL.topluluk || '') ? 'WhatsApp topluluğu' : '[WhatsApp topluluğu]',
    };
    ilt.epostaLink = `mailto:${ilt.eposta}`;
    // Kulübün kurumsal telefonu (yönetim › Ayarlar › Kulüp bilgileri); girilmediyse hiç görünmez
    ilt.tel = /^[+0-9 ()-]{10,20}$/.test(String(IL.tel || '').trim()) ? String(IL.tel).trim() : '';
    ilt.telVar = !!ilt.tel;
    ilt.telLink = `tel:${ilt.tel.replace(/[^+0-9]/g, '')}`;
    // Tanışma bileti: önizlemede örnek listeler; gerçekte üyeler ve verilmiş biletler veritabanından bakılır
    const UYE_EPOSTA = ['deniz@ornek.com', 'ece@ornek.com', 'selin@ornek.com', 'can@ornek.com'];
    const BILETLI = ['misafir@ornek.com'];
    const t = this.state.tanisma;
    // Deneme sitesi: duyuru ve yakında modu ayarlardan (veri gelmediyse duyuru yok); önizlemede Tweaks › Duyuru
    const canli = !!(window.FCS || window.FCS_HATA);
    const AYAR = (window.FCS && window.FCS.ayar) || {};
    const yakinda = AYAR.yakinda === true;
    const YAKINDA_MESAJ = 'Üyelik başvuruları açılışla birlikte başlıyor. Instagram\'dan takipte kal!';
    // Duyuru: metin ya da {metin, bitis}; bitis günü geçtiyse görünmez (Türkiye saatiyle)
    const dy = canli ? AYAR.site_duyurusu : (this.props.duyuru ?? 'Örnek duyuru: Yağmur nedeniyle bu haftaki buluşma ertelendi; yeni tarih e-postana geldi.');
    const duyuruBugun = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
    const duyuruMetni = (dy && typeof dy === 'object' ? ((dy.bitis && dy.bitis < duyuruBugun) || (dy.bitisAt && Date.now() > Date.parse(dy.bitisAt)) ? '' : String(dy.metin || '')) : String(dy || '')).trim();
    // SEPET: etkinlik biletleri. Gerçek sitede ödeme iyzico'da; başarılı ödeme biletleri kesinleştirir, muhasebeye "Etkinlik katılım ücreti" geliri yazar
    const TL = (n) => (n ? `${n.toLocaleString('tr-TR')} TL` : 'Ücretsiz');
    // Destek ol: kart yalnız canlıda ve kart_odeme açıkken; kopyalama panoya, olmazsa metin seçilir
    // Tutar yönetimdeki aidat ayarından (ayarlar.aidat); IBAN ve alıcı ayar.js'ten
    const odemeBilgi = { ...((window.FC_AYAR && window.FC_AYAR.odeme) || { tutar: '3.000 TL', alici: '', iban: '' }),
      ...(Number(AYAR.aidat) > 0 ? { tutar: `${Number(AYAR.aidat).toLocaleString('tr-TR')} TL` } : {}) };
    const kartAcik = !canli || AYAR.kart_odeme === true;
    // Destek ol: kartla destek henüz iyzico'da (çalışmıyor); Shopier'e taşınana kadar yalnız IBAN
    const destekKartAcik = kartAcik;
    // Seçilen ödeme yolu: kart açıksa varsayılan kart; değilse kişi havale ya da nakidi bilerek seçer
    const sYol = this.state.sYolSecim || (kartAcik ? 'kart' : null);
    const destekTutar = this.state.dsElle ? Math.round(Number(String(this.state.dsTutarYazi).replace(/[^\d]/g, ''))) : this.state.dsTutar;
    const kopyala = (hangi, metin) => {
      const bitti = () => this.setState({ dsKopya: hangi });
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(metin).then(bitti, () => this.setState({ dsHata: `Kopyalanamadı; elle seç: ${metin}` }));
      else this.setState({ dsHata: `Kopyalanamadı; elle seç: ${metin}` });
    };
    const AKTIF_UYELER = ['deniz@ornek.com', 'ece@ornek.com', 'selin@ornek.com'];
    const sepet = this.state.sepet;
    const satilan = this.state.satilan;
    const urunler = tumu.filter((b) => b.satis);
    const kalanYer = (b) => b.satis.kontenjan - b.satis.kayitli - (satilan[`${b.tarih}|${b.ad}`] || 0);
    const uyeFiyati = (b) => (b.satis.uye === 'ucretsiz' ? 0 : b.satis.uye === 'yuzde50' ? Math.round(b.satis.fiyat / 2) : b.satis.fiyat);
    const sepetteKi = urunler.filter((b) => sepet[`${b.tarih}|${b.ad}`]);
    const uyeMi = AKTIF_UYELER.includes(this.state.sEposta.trim().toLowerCase());
    const araToplam = sepetteKi.reduce((t, b) => t + b.satis.fiyat * sepet[`${b.tarih}|${b.ad}`], 0);
    const indirim = uyeMi ? sepetteKi.reduce((t, b) => t + (b.satis.fiyat - uyeFiyati(b)), 0) : 0;
    // İndirim kodu (sepette "Uygula"): üye fiyatından sonra düşer; asıl tutar sunucuda yeniden hesaplanır
    const kodB = this.state.sKodBilgi;
    const onceKod = araToplam - indirim;
    const kodInd = kodB ? (kodB.tur === 'yuzde' ? Math.round(onceKod * Number(kodB.deger) / 100) : Math.min(Number(kodB.deger), onceKod)) : 0;
    const toplam = onceKod - kodInd;
    const adetDegis = (key, fark, max) => this.setState((st) => {
      const yeni = Math.max(0, Math.min(max, (st.sepet[key] || 0) + fark));
      const s2 = { ...st.sepet };
      if (yeni) s2[key] = yeni; else delete s2[key];
      return { sepet: s2, sHata: '' };
    });
    const sAdim = this.state.sAdim;
    const ADIMLAR = canli ? [{ id: 'sepet', ad: '1 · Randevu' }, { id: 'bilgi', ad: '2 · Bilgiler' }, { id: 'dekont', ad: '3 · Ödeme' }]
      : [{ id: 'sepet', ad: '1 · Randevu' }, { id: 'bilgi', ad: '2 · Bilgiler' }, { id: 'tamam', ad: '3 · Bilet' }];
    const hak = this.state.hak;
    const sepetToplamAdet = Object.values(sepet).reduce((t, n) => t + n, 0);
    // Etkinlik satış alanları (liste ve etkinlik sayfası aynı hesabı kullanır)
    const urunYap = (b) => {
        // İptal edilen etkinlik: satış kapalı, fiyat üstü çizili (CSS), düğme "İptal edildi"
        if (b.iptal) return { ...b, fiyatYazi: b.fiyatEski ? TL(b.fiyatEski) : '', uyeYazi: '', kalanYazi: '', kalanStil: '', dolu: true, dugme: 'İptal edildi', dugmeStil: 'opacity:.5;cursor:default', sepeteEkle: () => {} };
        // Bilet satılmayan etkinlik üyelere ücretsiz (üye panelinden "Geliyorum")
        // Herkese açık (bilet yok, giriş serbest): üyelik yazısı yok
        if (!b.satis && b.herkese) return { ...b, fiyatYazi: 'Giriş ücretsiz', uyeYazi: 'Herkese açık', kalanYazi: '', kalanStil: '', dolu: true, dugme: 'Kayıt gerekmez', dugmeStil: 'opacity:.5;cursor:default', sepeteEkle: () => {} };
        if (!b.satis) return { ...b, fiyatYazi: canli ? 'Üyelere ücretsiz' : '', uyeYazi: canli ? 'Üye panelinden yerini ayırt' : '', kalanYazi: '', kalanStil: '', dolu: true, dugme: canli ? 'Yalnız üyeler' : 'Yakında satışta', dugmeStil: 'opacity:.5;cursor:default', sepeteEkle: () => {} };
        if (yakinda) return { ...b, fiyatYazi: TL(b.satis.fiyat), uyeYazi: b.satis.uye === 'ucretsiz' ? 'Üyelere ücretsiz' : '', kalanYazi: '', kalanStil: '', dolu: true, dugme: 'Açılışta satışta', dugmeStil: 'opacity:.5;cursor:default', sepeteEkle: () => {} };
        const key = `${b.tarih}|${b.ad}`;
        const kalan = kalanYer(b);
        const sepette = sepet[key] || 0;
        return {
          ...b,
          fiyatYazi: TL(b.satis.fiyat),
          uyeYazi: b.satis.uye === 'ucretsiz' ? 'Üyelere ücretsiz' : b.satis.uye === 'yuzde50' ? `Üyelere %50 · ${TL(uyeFiyati(b))}` : 'Üyelere de aynı fiyat',
          kalanYazi: kalan <= 0 ? 'Tükendi' : kalan <= 5 ? `Son ${kalan} yer!` : `${kalan} yer kaldı`,
          kalanStil: `font-size:13px;font-weight:700;color:${kalan <= 5 ? '#82301F' : '#5E5E5E'}`,
          dolu: kalan <= sepette,
          dugme: kalan <= 0 ? 'Tükendi' : sepette ? `Randevuda ${sepette} kişi · bir kişi daha` : 'Randevu oluştur',
          dugmeStil: kalan <= sepette ? 'opacity:.5;cursor:default' : '',
          sepeteEkle: () => { if (kalan > sepette) adetDegis(key, 1, kalan); },
        };
    };
    // Etkinliğin kendi sayfası (/e/<id>): site.js FCS.tek'i yazar; önizlemede props.tek
    const tekId = window.FCS ? window.FCS.tek : (this.props.tek || null);
    // Üyelik sayfası (/uyelik/): yalnız başvuru bölümü (ana sayfadakinin ikizi)
    const uyelikSayfa = !tekId && /^\/uyelik\/?$/.test(location.pathname);
    const tekHam = tekId ? tumu.find((b) => String(b.id) === String(tekId)) : null;
    const tek = tekHam ? (tekHam.tarih >= BUGUN ? urunYap(tekHam) : { ...tekHam, fiyatYazi: '', uyeYazi: '', kalanYazi: '', dolu: true, dugme: 'Gerçekleşti', dugmeStil: 'opacity:.5;cursor:default', sepeteEkle: () => {} }) : null;
    const tekUyeYazi = tek && tek.satis ? (tek.satis.uye === 'ucretsiz' ? 'Üyeliğe dahil' : tek.satis.uye === 'yuzde50' ? 'Üyelere %50' : '') : (tek ? (tek.herkese ? 'Herkese açık' : 'Üyeliğe dahil') : '');
    const digerler = tumu.filter((b) => b.tarih >= BUGUN && !b.iptal && b.id && String(b.id) !== String(tekId)).slice(0, 3).map((b) => ({
      ...b, sayfa: `/e/${b.id}`, zaman: `${b.gun} ${b.ay.charAt(0)}${b.ay.slice(1).toLocaleLowerCase('tr-TR')} ${b.haftaGunu}${b.saat ? ` · ${b.saat}` : ''}`,
      uyeKisa: b.satis ? (b.satis.uye === 'ucretsiz' ? 'Üyeliğe dahil' : b.satis.uye === 'yuzde50' ? 'Üyelere %50' : '') : (b.herkese ? 'Herkese açık' : 'Üyeliğe dahil'), afisVar: !!b.afis,
    }));
    return {
      ...this.urunGorunum(tek, kartAcik),
      // Ana sayfa ↔ etkinliğin kendi sayfası
      anaSayfa: !tekId && !uyelikSayfa, tekSayfa: !!tekId, uyelikSayfa, basvuruGoster: !tekId, tekVar: !!tek, tekYok: !!tekId && !tek, tek: tek || {},
      tekUyeYazi, tekUyeVar: !!tekUyeYazi, tekKimVar: !!(tek && tek.kim), tekKim: tek && tek.kim ? `${tek.kim} ile` : '',
      tekZaman: tek ? `${tek.gun} ${tek.ay.charAt(0)}${tek.ay.slice(1).toLocaleLowerCase('tr-TR')} ${tek.haftaGunu}` : '',
      tekSaatVar: !!(tek && tek.saat), tekGecti: !!(tek && tek.tarih < BUGUN), tekGelecek: !!(tek && tek.tarih >= BUGUN && !tek.iptal), tekLinkVar: !!(tek && tek.linkVar),
      // Etkinliğin bağlantısı özel form ise (ör. Christmas Market üretici başvurusu) sayfada belirgin başvuru kutusu
      tekBasvuruVar: !!(tek && tek.basvuruVar && tek.tarih >= BUGUN && !tek.iptal), tekBasvuruLink: tek && tek.basvuruVar ? tek.link : '#',
      tekBasvuruYazi: tek && /market|pazar/i.test(tek.ad || '') ? 'Üretici olarak başvur' : 'Başvuru formunu doldur',
      tekAfisVar: !!(tek && tek.afis), tekSatisVar: !!(tek && tek.tarih >= BUGUN && !tek.iptal), tekIptal: !!(tek && tek.iptal), tekErtelendi: !!(tek && tek.ertelendi), tekAfisSinif: tek && tek.iptal ? 'fe-afis fe-iptal-afis' : 'fe-afis',
      cubukSinif: this.state.urunEkranda ? 'fe-cubuk fe-cubuk-gizli' : 'fe-cubuk',
      destekSinif: this.state.urunEkranda ? 'fs-destek fs-destek-gizli' : 'fs-destek',
      tekUyeGirisli: !!this.state.uyeGirisli, tekUyeDegil: !this.state.uyeGirisli,
      tekUyePanel: tek ? `/uye/?etkinlik=${tek.id}` : '/uye/',
      tekTv: !!tek && !this.state.uyeGirisli && !this.state.tekTvKapali && !this.state.sepetAcik,  // sepet açıkken TV pencerenin arkasında kalmasın
      tekTvKapat: () => this.setState({ tekTvKapali: true }),
      tekTvGit: () => { location.href = '/uyelik/'; },
      anaTv: !tek && !this.state.uyeGirisli && !yakinda,
      anaTvGit: () => { const b = document.getElementById('basvuru'); if (b) b.scrollIntoView({ behavior: 'smooth' }); else location.href = '/#basvuru'; },
      digerler, digerVar: digerler.length > 0,
      // Etkinlik sayfasında "Randevu oluştur": bir kişi ekler ve sepeti hemen açar
      tekRandevu: () => { if (!tek || tek.dolu) return; tek.sepeteEkle(); this.setState({ sepetAcik: true, sAdim: 'sepet', sHata: '' }); },
      uyeDugme: this.state.uyeGirisli ? 'Panelim' : 'Üye girişi',
      telUyeOl: !this.state.uyeGirisli,
      // Üretici başvurusu (Christmas Market formu, son gün 10 Aralık): üye olmayana Üye ol + Üretici yan yana, üyeye Üye ol yerine Üretici
      ureticiAcik: BUGUN <= '2026-12-10',
      uyeOlGoster: !this.state.uyeGirisli,
      telUretici: !!this.state.uyeGirisli && BUGUN <= '2026-12-10',
      telCiftSinif: BUGUN <= '2026-12-10' ? 'fs-tel-cift iki' : 'fs-tel-cift',
      // Ürün kartları
      urunVals: null,
      sepetVar: sepetToplamAdet > 0 && !this.state.sepetAcik,
      sepetAdet: String(sepetToplamAdet), sepetEtiket: `Randevuları aç, ${sepetToplamAdet} kişi`,
      sepetAcik: this.state.sepetAcik,
      sepetAc: () => this.setState({ sepetAcik: true, sAdim: 'sepet', sHata: '' }),
      sepetKapat: () => this.setState((st) => ({ sepetAcik: false, ...(['tamam', 'gonderildi', 'nakit', 'kartdonus'].includes(st.sAdim) ? { sAdim: 'sepet' } : {}) })),
      sAdimlar: ADIMLAR.map((a) => {
        const sira = ADIMLAR.findIndex((x) => x.id === ({ hata: 'bilgi', gonderildi: 'dekont', nakit: 'dekont', kartdonus: 'dekont', kartbekle: 'dekont' }[sAdim] || sAdim));
        const i = ADIMLAR.indexOf(a);
        return { ad: a.ad, stil: `border-radius:999px;padding:5px 10px;border:2px solid #111111;${i <= sira ? 'background:#111111;color:#FFFFFF' : 'background:#FFFFFF;color:#111111'}` };
      }),
      sSepette: sAdim === 'sepet', sBilgide: sAdim === 'bilgi', sTamam: sAdim === 'tamam', sHatali: sAdim === 'hata',
      sDekontta: sAdim === 'dekont', sGonderildi: sAdim === 'gonderildi',
      hakTutarYazi: hak ? TL(Number(hak.tutar)) : '', hakAdetYazi: hak ? `${hak.adet} bilet` : '', hakIndirimli: !!hak && Number(hak.tutar) < hak.araToplam,
      odemeAlici: odemeBilgi.alici, odemeIban: odemeBilgi.iban,
      sDekontSec: (e) => { const f = e.target.files && e.target.files[0]; this.setState({ sDosya: f || null, sHata: '' }); },
      sDekontGonder: () => {
        if (/…$/.test(this.state.sHata || '')) return;  // gönderim sürüyor: çift tıklama ikinci istek açmasın
        // Seçilen dosya kutudan da okunur (seçip hemen gönderince durum henüz güncellenmemiş olabilir)
        const kutu = document.querySelector('.fs-modal input[type="file"]');
        const dosya = this.state.sDosya || (kutu && kutu.files && kutu.files[0]) || null;
        if (!dosya) return this.setState({ sHata: 'Dekontu seç.' });
        this.setState({ sHata: 'Yükleniyor…' });
        window.FCSBiletDekont(hak, this.state.sEposta, dosya)
          .then(() => this.setState({ sAdim: 'gonderildi', sepet: {}, hak: null, sDosya: null, sHata: '' }))
          .catch((h) => this.setState({ sHata: h.message }));
      },
      sepetSatirlar: sepetteKi.map((b) => {
        const key = `${b.tarih}|${b.ad}`;
        const n = sepet[key];
        return {
          ad: b.ad, zaman: `${b.gun} ${b.ay} · ${b.saat}`, birimYazi: `kişi başı ${TL(b.satis.fiyat)}`,
          adetYazi: `${n} kişi`, tutarYazi: TL(b.satis.fiyat * n),
          azaltEtiket: `${b.ad} bilet sayısını azalt`, arttirEtiket: `${b.ad} bilet sayısını arttır`,
          azalt: () => adetDegis(key, -1, kalanYer(b)), arttir: () => adetDegis(key, 1, kalanYer(b)),
        };
      }),
      araToplamYazi: TL(araToplam), indirimYazi: indirim ? `−${TL(indirim)}` : '—', toplamYazi: toplam ? TL(toplam) : '0 TL',
      uyeIndirimi: !canli && uyeMi && indirim > 0,
      sKod: this.state.sKod || '', sKodHata: this.state.sKodHata || '', kodVar: !!kodB, kodYok: !kodB,
      kodAd: kodB ? kodB.kod : '', kodIndYazi: kodB ? `−${TL(kodInd)}` : '',
      kodAciklama: kodB ? `${kodB.kod} uygulandı · ${kodB.tur === 'yuzde' ? `%${Number(kodB.deger)}` : TL(Number(kodB.deger))} indirim` : '',
      sKodYaz: (e) => this.setState({ sKod: e.target.value.toUpperCase(), sKodHata: '' }),
      kodKaldir: () => this.setState({ sKodBilgi: null, sKod: '', sKodHata: '' }),
      kodUygula: () => {
        // Kutudaki güncel değer (yazıp hemen "Uygula"ya basılınca durum henüz güncellenmemiş olabilir)
        const kutu = document.getElementById('fs-kod');
        const kod = ((kutu && kutu.value) || this.state.sKod || '').trim().toUpperCase();
        if (!kod) return this.setState({ sKodHata: 'Kodu yaz.' });
        const bak = window.FCSIndirimBak ? window.FCSIndirimBak(kod)
          : (kod === 'FOREST20' ? Promise.resolve({ kod, tur: 'yuzde', deger: 20 }) : Promise.reject(new Error('Bu indirim kodu geçerli değil.')));
        this.setState({ sKodHata: 'Kontrol ediliyor…' });
        bak.then((k) => this.setState({ sKodBilgi: k, sKodHata: '' }), (h) => this.setState({ sKodBilgi: null, sKodHata: h.message }));
      },
      uyeFiyatNotu: canli ? 'Aktif üyeysen önce üye girişi yap; üye fiyatı ödeme adımında uygulanır (her etkinlikte 1 kişi için).'
        : 'Aktif üyeysen, üye fiyatı bir sonraki adımda e-postanla kontrol edilip uygulanır (her etkinlikte 1 kişi için).',
      // Ödeme yöntemi: kart (Shopier, yönetimde açıksa varsayılan) · havale / EFT (bilerek seçilir). Nakit yalnız kapıda (yönetimden satış)
      odemeYollari: [
        { id: 'kart', ad: 'Kredi / banka kartı', alt: kartAcik ? 'Shopier\'in güvenli ödeme sayfasında; biletin hemen gelir' : 'Çok yakında', kapali: !kartAcik },
        { id: 'havale', ad: 'Havale / EFT', alt: 'IBAN\'a gönder, dekontunu yükle; 5–60 dakika içinde biletin e-posta adresine gönderilir', kapali: false },
      ].map((y) => {
        const secili = sYol === y.id;
        return {
          ...y, secili, kapaliYazi: y.kapali ? 'true' : 'false',
          sec: () => { if (!y.kapali) this.setState({ sYolSecim: y.id, sHata: '' }); },
          stil: `display:flex;gap:12px;align-items:flex-start;text-align:left;width:100%;font:inherit;color:#111111;border:2.5px solid #111111;border-radius:12px;padding:12px 14px;cursor:${y.kapali ? 'not-allowed' : 'pointer'};${secili ? 'background:#C9E33A;box-shadow:3px 3px 0 #111111' : 'background:#FFFFFF'};${y.kapali ? 'opacity:.55' : ''}`,
          isaret: secili ? '●' : '○',
        };
      }),
      odemeDugme: !canli ? (toplam ? `Kartla öde · ${TL(toplam)}` : 'Biletleri al (ücretsiz)')
        : sYol === 'kart' ? `Kartla öde · ${TL(toplam || araToplam)}` : sYol === 'havale' ? 'Devam · havale / EFT' : 'Ödeme yöntemini seç',
      sKartDonus: sAdim === 'kartdonus', sKartBekle: sAdim === 'kartbekle',
      sOdemeSayfa: this.state.sOdemeSayfa || '#', sPencereYok: !!this.state.sPencereYok,
      sPencereYazi: this.state.sPencereYok ? "Shopier'de öde" : 'Ödeme penceresini yeniden aç',
      sAd: this.state.sAd, sEposta: this.state.sEposta, sTel: this.state.sTel, sOnay: this.state.sOnay, sHata: this.state.sHata,
      sAdYaz: (e) => this.setState({ sAd: e.target.value, sHata: '' }),
      sEpostaYaz: (e) => this.setState({ sEposta: e.target.value, sHata: '' }),
      sTelYaz: (e) => this.setState({ sTel: e.target.value, sHata: '' }),
      sOnayDegis: () => this.setState((st) => ({ sOnay: !st.sOnay, sHata: '' })),
      bilgiyeGec: () => (sepetToplamAdet ? this.setState({ sAdim: 'bilgi', sHata: '' }) : this.setState({ sHata: 'Sepetin boş.' })),
      sepeteDon: () => this.setState({ sAdim: 'sepet', sHata: '' }),
      odemeyeGec: () => {
        if (/…$/.test(this.state.sHata || '')) return;  // gönderim sürüyor: çift tıklama ikinci istek açmasın
        const { sAd, sEposta, sTel, sOnay } = this.state;
        if (!sAd.trim()) return this.setState({ sHata: 'Adını yaz.' });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sEposta.trim())) return this.setState({ sHata: 'Geçerli bir e-posta yaz.' });
        if (sTel.replace(/\D/g, '').length < 10) return this.setState({ sHata: 'Telefon numaranı yaz.' });
        if (!sOnay) return this.setState({ sHata: 'Devam etmek için metinleri onayla.' });
        // Ödeme sırasında kontenjan yeniden kontrol edilir
        const asan = sepetteKi.find((b) => sepet[`${b.tarih}|${b.ad}`] > kalanYer(b));
        if (asan) return this.setState({ sHata: `${asan.ad} için yeterli yer kalmadı.` });
        // Canlıda: sunucu isteği açar ve tutarı hesaplar (üye fiyatı oturumdan), sonra havale + dekont
        if (canli) {
          if (!window.FCSBiletAc) return this.setState({ sHata: 'Bilet satışı şu an yapılamıyor; biraz sonra tekrar dene.' });
          const kalemler = sepetteKi.map((b) => ({ etkinlik: window.FCS.anahtar[`${b.tarih}|${b.ad}`], adet: sepet[`${b.tarih}|${b.ad}`] }));
          this.setState({ sHata: 'Hazırlanıyor…' });
          if (!sYol) return this.setState({ sHata: 'Ödeme yöntemini seç.' });
          // Kart: Shopier ayrı pencerede açılır, bu sayfa kapanmaz; pencere tıklama anında açılmalı (sonra açılırsa
          // tarayıcı engeller), adres sunucudan gelince yüklenir. Engellenirse ekranda "Shopier'de öde" bağlantısı çıkar.
          let pencere = null;
          if (sYol === 'kart') {
            pencere = window.FCShopierPencere ? window.FCShopierPencere() : null;
            try { if (pencere) pencere.document.title = 'Shopier ödeme sayfası açılıyor…'; } catch (e) { /* başka kaynak */ }
          }
          window.FCSBiletAc({ kalemler, ad: sAd.trim(), eposta: sEposta.trim(), tel: sTel.trim(), yol: sYol, kod: kodB ? kodB.kod : null, kvkk: true })
            .then((h) => {
              if (h.yol === 'kart' && /^https:\/\//.test(h.sayfa || '')) {
                if (window.FCShopierGit) window.FCShopierGit(pencere, h.sayfa);
                this.setState({ sAdim: 'kartbekle', hak: { ...h, adet: sepetToplamAdet, araToplam }, sOdemeSayfa: h.sayfa, sPencereYok: !pencere || pencere.closed, sHata: '' });
                this.kartTakipBaslat(h.id, sEposta.trim());
                return;
              }
              if (pencere && !pencere.closed) pencere.close();
              this.setState({ sAdim: 'dekont', hak: { ...h, adet: sepetToplamAdet, araToplam }, sHata: '' });
            })
            .catch((h) => { if (pencere && !pencere.closed) pencere.close(); this.setState({ sHata: h.message }); });
          return;
        }
        let no = 4821;
        const biletler = [];
        sepetteKi.forEach((b) => { for (let i = 0; i < sepet[`${b.tarih}|${b.ad}`]; i++) biletler.push({ ad: b.ad, zaman: `${b.gun} ${b.ay} · ${b.saat}`, kod: `FC-B-${no++}` }); });
        this.setState((st) => {
          const yeniSatilan = { ...st.satilan };
          sepetteKi.forEach((b) => { const k = `${b.tarih}|${b.ad}`; yeniSatilan[k] = (yeniSatilan[k] || 0) + st.sepet[k]; });
          return { sAdim: 'tamam', satilan: yeniSatilan, biletler, sepet: {}, sHata: '' };
        });
      },
      sOdemeHata: () => this.setState({ sAdim: 'hata' }),
      tekrarDene: () => this.setState({ sAdim: 'bilgi' }),
      biletlerim: this.state.biletler,
      // "Tamam" denen duyuru bu tarayıcıda bir daha çıkmaz (yeni metinli duyuru yine çıkar)
      // Duyuru yalnız giriş yapmış üyeye (müşteri isteği 02.11.2026: üye olmayana iptal yazısı çıkmasın); önizlemede herkese
      duyuru: duyuruMetni, duyuruVar: !!duyuruMetni && (!canli || !!this.state.uyeGirisli) && !this.state.duyuruKapali && (() => { try { return localStorage.getItem('fc_duyuru_kapali') !== duyuruMetni; } catch (e) { return true; } })(),
      duyuruKapat: () => { try { localStorage.setItem('fc_duyuru_kapali', duyuruMetni); } catch (e) {} this.setState({ duyuruKapali: true }); },
      // Bilinen cevaplar yazıldı; kulübün kararı gerekenler köşeli parantezde (deneme sitesinde onlar görünmez)
      galeriVar: !canli, metinlerVar: !canli,
      sss: [
        { soru: 'Üyelik ne kadar, nasıl ödeniyor?', cevap: canli && AYAR.kart_odeme !== true
          ? `30 günlük üyelik ${Number(AYAR.aidat || 3000).toLocaleString('tr-TR')} TL. Havale / EFT ile ödersin, dekontunu sitedeki dekont sayfasından yüklersin; onaylanınca üyeliğin başlar. Otomatik ücret çekilmez; devam etmek istediğinde yeni dönemi ödersin.`
          : `30 günlük üyelik ${Number(AYAR.aidat || 3000).toLocaleString('tr-TR')} TL. Kartla ödersin, üyeliğin hemen başlar. Otomatik ücret çekilmez; devam etmek istediğinde yeni dönemi ödersin.` },
        { soru: 'Üye olmadan gelebilir miyim?', cevap: 'Bir üyemizden tanışma bileti aldıysan bir etkinliğe ücretsiz gelebilirsin: sitedeki “Tanışma biletimle rezervasyon oluştur” ile yerini ayır. Tanışma rezervasyonu etkinlikten 1 gün önce, yer varsa açılır; bilet bir kez kullanılır.' },
        { soru: 'Etkinliklere nasıl kayıt oluyorum?', cevap: 'Üye panelinde etkinliğin altındaki “Randevu oluştur”a bas. Kontenjan doluysa bekleme listesine yazılırsın; yer açılınca e-postayla haber veririz.' },
        { soru: 'Yağmur yağarsa ne olur?', cevap: 'Etkinlik iptal edilir ya da ertelenirse sitenin en üstünde duyuru çıkar ve kayıtlı herkese e-posta göndeririz.' },
        { soru: 'Üyeliğimi dondurabilir miyim?', cevap: canli
          ? `Evet, üye panelinden. Bir seferde ${((AYAR.dondurma && AYAR.dondurma.gunler) || [7, 14]).join(' ya da ')} gün dondurabilirsin, yılda en çok ${(AYAR.dondurma && AYAR.dondurma.yillik) || 2} kez. Dondurduğun günler üyelik sürenden düşmez, bitiş tarihine eklenir.`
          : 'Evet, üye panelinden. Dondurduğun günler üyelik sürenden düşmez. [DONDURMA KURALI: en fazla kaç gün, kaç kez]' },
        { soru: 'Ne giymeli, yanımda ne getirmeliyim?', cevap: '[KULÜBÜN CEVABI]' },
        { soru: 'Arkadaşımı, çocuğumu ya da köpeğimi getirebilir miyim?', cevap: '[KULÜBÜN CEVABI]' },
        { soru: 'Kişisel verilerim ne olacak?', cevap: 'Bilgilerin yalnız kulüp işleri için kullanılır. Üye panelinden verilerinin kopyasını isteyebilir ya da hesabının silinmesini talep edebilirsin.' },
      ].filter((x) => !canli || !/\[[A-ZÇĞİÖŞÜ ]+/.test(x.cevap)),
      // Tanışma rezervasyonu: yalnız sunucunun açık dediği etkinlikler (24 saat kala, katılım kontenjanın yarısından azsa,
      // üyelere ücretsiz buluşma); önizlemede üyelere ücretsiz yaklaşanlar
      tEtkYok: !tumu.some((b) => b.tarih >= BUGUN && (canli ? b.tanisma : (!b.satis || b.satis.uye === 'ucretsiz'))),
      tEtkSecenek: tumu.filter((b) => b.tarih >= BUGUN && (canli ? b.tanisma : (!b.satis || b.satis.uye === 'ucretsiz'))).map((b) => {
        const on = `${b.tarih}|${b.ad}` === this.state.tEtk;
        return {
          ad: `${b.gun} ${b.ay} · ${b.ad} · ${b.saat}`, basili: on ? 'true' : 'false',
          stil: `text-align:left;font:600 15px Figtree,sans-serif;border-radius:10px;padding:10px 14px;min-height:44px;cursor:pointer;border:2px solid #111111;${on ? 'background:#111111;color:#FFFFFF' : 'background:#FFFFFF;color:#111111'}`,
          sec: () => this.setState({ tEtk: `${b.tarih}|${b.ad}`, tHata: '' }),
        };
      }),
      tEtkYazi: (() => { const b = tumu.find((x) => `${x.tarih}|${x.ad}` === this.state.tEtk); return b ? `${b.ad} · ${b.gun} ${b.ay}` : ''; })(),
      tEtkTakvim: (() => { const b = tumu.find((x) => `${x.tarih}|${x.ad}` === this.state.tEtk); return b ? b.takvim : '#'; })(),
      ilt, yakindaVar: yakinda, tanismaSunuluyor: !yakinda && AYAR.tanisma_acik !== false,
      // Gerçek kod yalnız e-postayla gider (e-posta adresi böylece doğrulanmış olur)
      tKod: window.FCSTanisma ? 'E-POSTANDA' : 'FC-T-4821',
      // Canlıda ekran herkese aynı: sonuç (kod ya da neden) yalnız e-postayla gider, üyelik durumu ekranda belli olmaz
      tVerildiBaslik: window.FCSTanisma ? 'Talebin alındı!' : 'Rezervasyonun hazır!',
      tVerildiYazi: window.FCSTanisma ? 'Sonucu e-postana gönderdik: yerin ayrıldıysa bilet kodun o mailde. Girişte kodunu göstermen yeterli. Mail gelmezse gereksiz klasörüne de bak.'
        : 'Yerin ayrıldı ve biletini e-postana da gönderdik. Girişte kodunu göstermen yeterli.',
      tanismaAcik: !!t, tForm: t === 'form', tVerildi: t === 'verildi', tUye: t === 'uye', tKullanilmis: t === 'kullanilmis',
      tAd: this.state.tAd, tEposta: this.state.tEposta, tOnay: this.state.tOnay, tHata: this.state.tHata,
      tRef: this.state.tRef || '', tNo: this.state.tNo || '', tTel: this.state.tTel || '',
      tRefYaz: (e) => this.setState({ tRef: e.target.value, tHata: '' }),
      tNoYaz: (e) => this.setState({ tNo: e.target.value, tHata: '' }),
      tTelYaz: (e) => this.setState({ tTel: e.target.value, tHata: '' }),
      tAdYaz: (e) => this.setState({ tAd: e.target.value, tHata: '' }),
      tEpostaYaz: (e) => this.setState({ tEposta: e.target.value, tHata: '' }),
      tOnayDegis: () => this.setState((s) => ({ tOnay: !s.tOnay, tHata: '' })),
      tanismaAc: () => this.setState({ tanisma: 'form', tHata: '' }),
      tanismaKapat: () => this.setState({ tanisma: '' }),
      tanismaUyeOl: () => {
        this.setState({ tanisma: '' });
        const hedef = document.getElementById('basvuru');
        if (hedef) hedef.scrollIntoView({ behavior: 'smooth' });
      },
      tanismaGonder: (e) => {
        if (/…$/.test(this.state.tHata || '')) return;  // gönderim sürüyor: çift tıklama ikinci istek açmasın
        if (e && e.preventDefault) e.preventDefault();
        const ep = this.state.tEposta.trim().toLowerCase();
        if (String(this.state.tRef || '').trim().length < 3) return this.setState({ tHata: 'Bileti veren kişinin adını ve soyadını yaz.' });
        if (this.state.tAd.trim().length < 3) return this.setState({ tHata: 'Adını ve soyadını yaz.' });
        if (String(this.state.tNo || '').trim().length < 3) return this.setState({ tHata: 'Tanışma bileti numarasını yaz.' });
        if (String(this.state.tTel || '').replace(/\D/g, '').length < 10) return this.setState({ tHata: 'Telefon numaranı yaz.' });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ep)) return this.setState({ tHata: 'Geçerli bir e-posta yaz.' });
        if (!this.state.tEtk) return this.setState({ tHata: 'Geleceğin etkinliği seç.' });
        if (!this.state.tOnay) return this.setState({ tHata: 'Devam etmek için metinleri onayla.' });
        if (window.FCSTanisma) {  // deneme sitesi: kural sunucuda (üye mi, daha önce bilet aldı mı)
          this.setState({ tHata: 'Gönderiliyor…' });
          return window.FCSTanisma({ ad: this.state.tAd.trim(), eposta: ep, tel: this.state.tTel.trim(), kvkk: true, referans: this.state.tRef.trim(), biletNo: this.state.tNo.trim() }, this.state.tEtk)
            .then((sonuc) => this.setState({ tanisma: sonuc, tHata: '' }))
            .catch((h) => this.setState({ tHata: h.message }));
        }
        this.setState({ tanisma: UYE_EPOSTA.includes(ep) ? 'uye' : BILETLI.includes(ep) ? 'kullanilmis' : 'verildi' });
      },
      // Tasarım önizlemesine özel notlar (örnek e-postalar, örnek fiyatlar) canlıda görünmez
      onizleme: !canli,
      // DESTEK OL: hazır tutarlar ya da elle; kart iyzico'ya gider (kart_odeme açıkken), yoksa IBAN
      destekAcik: !!this.state.destek, destekForm: this.state.destek === 'form',
      destekTamam: this.state.destek === 'tamam', destekBasarisiz: this.state.destek === 'hata',
      destekAc: () => this.setState({ destek: 'form', dsHata: '', dsKopya: '' }),
      destekKapat: () => { clearInterval(this.destekTakip); this.setState({ destek: '', dsBekle: false }); },
      dsBekle: !!this.state.dsBekle, dsSayfa: this.state.dsSayfa || '#',
      destekTekrar: () => this.setState({ destek: 'form', dsHata: '' }),
      destekTutarlar: [1000, 2500, 5000, 0].map((n) => ({
        ad: n ? TL(n) : 'Başka tutar',
        basili: (n ? !this.state.dsElle && this.state.dsTutar === n : this.state.dsElle) ? 'true' : 'false',
        sec: () => this.setState(n ? { dsTutar: n, dsElle: false, dsHata: '' } : { dsElle: true, dsHata: '' }),
      })),
      destekElle: this.state.dsElle, destekTutarYazi: this.state.dsTutarYazi, destekHata: this.state.dsHata,
      destekTutarYaz: (e) => this.setState({ dsTutarYazi: e.target.value, dsHata: '' }),
      destekKartKapali: destekKartAcik ? 'false' : 'true', destekKartKapaliMi: !destekKartAcik,
      destekKartStil: destekKartAcik ? 'width:100%' : 'width:100%;opacity:.45;cursor:not-allowed',
      destekKartYazi: destekKartAcik ? `Kartla öde · ${TL(destekTutar)}` : 'Kartla öde',
      destekKartla: () => {
        if (!destekKartAcik) return this.setState({ dsHata: 'Kartla destek çok yakında; şimdilik IBAN ile gönderebilirsin.' });
        if (!(destekTutar >= 50)) return this.setState({ dsHata: 'En az 50 TL yaz.' });
        if (destekTutar > 100000) return this.setState({ dsHata: 'En çok 100.000 TL gönderebilirsin.' });
        if (!window.FCSDestek) return this.setState({ dsHata: 'Önizleme: gerçek sitede Shopier ödeme sayfası açılır.' });
        // Shopier ayrı pencerede; bu pencere ödemeyi bekler, gelince "Desteğin bize ulaştı"
        let pencere = null;
        pencere = window.FCShopierPencere ? window.FCShopierPencere() : null;
        this.setState({ dsHata: 'Ödeme sayfası açılıyor…' });
        window.FCSDestek(destekTutar).then((h) => {
          const sayfa = h.sayfa;
          if (window.FCShopierGit) window.FCShopierGit(pencere, sayfa);
          this.setState({ dsHata: '', dsBekle: true, dsSayfa: sayfa });
          clearInterval(this.destekTakip);
          const bas = Date.now();
          this.destekTakip = setInterval(() => {
            if (Date.now() - bas > 30 * 60 * 1000 || !window.FCSDestekDurum) { clearInterval(this.destekTakip); return; }
            window.FCSDestekDurum(h.id).then((d) => {
              if (d === 'odendi') { clearInterval(this.destekTakip); this.setState({ destek: 'tamam', dsBekle: false }); }
            }, () => {});
          }, 4000);
        }).catch((hata) => { if (pencere && !pencere.closed) pencere.close(); this.setState({ dsHata: hata.message }); });
      },
      aliciKopyaYazi: this.state.dsKopya === 'alici' ? 'Kopyalandı ✓' : 'Kopyala',
      ibanKopyaYazi: this.state.dsKopya === 'iban' ? 'Kopyalandı ✓' : 'Kopyala',
      aliciKopyala: () => kopyala('alici', odemeBilgi.alici),
      ibanKopyala: () => kopyala('iban', odemeBilgi.iban.replace(/\s/g, '')),
      // Üyelik metinleri ödeme yoluna göre (kart kapalıyken havale + dekont)
      kartliUyelik: kartAcik,
      uyelikMetin: kartAcik
        ? 'Üyeliğin, kartla ödemeni yaptığın anda başlar ve 30 gün geçerlidir. Otomatik ücret çekilmez; devam etmek istediğinde yeni dönemi ödersin. Süren bitmeden yenilersen yeni dönem bitiş tarihinden başlar.'
        : 'Üyeliğin, ödemen onaylandığında başlar ve 30 gün geçerlidir. Otomatik ücret çekilmez; devam etmek istediğinde yeni dönemi ödersin. Süren bitmeden yenilersen yeni dönem bitiş tarihinden başlar.',
      katilMetin: kartAcik
        ? 'Bilgilerini yaz, kartla öde; üyeliğin hemen başlar ve e-postayla haber veririz.'
        : 'Bilgilerini yaz, aidatı havale / EFT ile gönder ve dekontunu yükle; onaylanınca üyeliğin başlar ve e-postayla haber veririz.',
      uyeFormda: this.state.uyeAdim === 'form',
      uyeOdemede: this.state.uyeAdim === 'odeme',
      uyeTamam: this.state.uyeAdim === 'tamam',
      bAd: this.state.bAd, bTel: this.state.bTel, bEposta: this.state.bEposta, bHata: this.state.bHata,
      bKosul: this.state.bKosul, bDogal: this.state.bDogal, bKvkk: this.state.bKvkk,
      bAdYaz: (e) => this.setState({ bAd: e.target.value, bHata: '' }),
      bTelYaz: (e) => this.setState({ bTel: e.target.value, bHata: '' }),
      bEpostaYaz: (e) => this.setState({ bEposta: e.target.value, bHata: '' }),
      bKosulDegis: () => this.setState((s) => ({ bKosul: !s.bKosul, bHata: '' })),
      bFoto: this.state.bFoto, bFotoDegis: () => this.setState((s) => ({ bFoto: !s.bFoto })),
      odeme: odemeBilgi,
      dHata: this.state.dHata,
      dekontSec: (e) => { const f = e.target.files && e.target.files[0]; this.setState({ dDosya: f || null, dHata: '' }); },
      dekontGonder: () => {
        if (/…$/.test(this.state.dHata || '')) return;  // gönderim sürüyor: çift tıklama ikinci istek açmasın
        if (!this.state.dDosya) return this.setState({ dHata: 'Dekont dosyasını seç.' });
        this.setState({ dHata: 'Yükleniyor…' });
        window.FCSDekont(this.state.bEposta, this.state.dDosya)
          .then(() => this.setState({ uyeAdim: 'tamam', dekontGitti: true, dHata: '' }))
          .catch((h) => this.setState({ dHata: h.message }));
      },
      dekontSonra: () => this.setState({ uyeAdim: 'tamam', dekontGitti: false }),
      uyeKartVar: canli && kartAcik && !!window.FCSUyelikKart,
      uyeKartYazi: `Kartla öde · ${odemeBilgi.tutar}`, uKartHata: this.state.uKartHata || '',
      uyeKartBekle: this.state.uyeAdim === 'kartbekle',
      uOdemeSayfa: this.state.uOdemeSayfa || '#', uPencereYazi: this.state.uPencereYok ? "Shopier'de öde" : 'Ödeme penceresini yeniden aç',
      uyeKartVazgec: () => { clearInterval(this.uyeTakip); this.setState({ uyeAdim: 'odeme', uKartHata: '' }); },
      uyeKartla: () => {
        if (/…$/.test(this.state.uKartHata || '')) return;  // gönderim sürüyor: çift tıklama ikinci istek açmasın
        const eposta = (this.state.bEposta || '').trim();
        if (!eposta) return this.setState({ uKartHata: 'Önce başvuru formunu doldur.' });
        let pencere = null;
        pencere = window.FCShopierPencere ? window.FCShopierPencere() : null;
        this.setState({ uKartHata: 'Hazırlanıyor…' });
        window.FCSUyelikKart(eposta).then((h) => {
          // Başvuru bulunamadı ya da üyelik aktif: herkese aynı yanıt, ayrıntı e-postada
          if (h.eposta) { if (pencere && !pencere.closed) pencere.close(); return this.setState({ uKartHata: 'Kartla ödeme açılamadı; ayrıntıyı e-postana gönderdik.' }); }
          if (window.FCShopierGit) window.FCShopierGit(pencere, h.sayfa);
          this.setState({ uyeAdim: 'kartbekle', uOdemeSayfa: h.sayfa, uPencereYok: !pencere || pencere.closed, uKartHata: '' });
          clearInterval(this.uyeTakip);
          const bas = Date.now();
          this.uyeTakip = setInterval(() => {
            if (Date.now() - bas > 30 * 60 * 1000 || !window.FCSUyelikDurum) { clearInterval(this.uyeTakip); return; }
            window.FCSUyelikDurum(h.id, eposta).then((d) => {
              if (d === 'odendi') { clearInterval(this.uyeTakip); this.setState({ uyeAdim: 'tamam', uyeKartli: true }); }
              else if (d === 'basarisiz') { clearInterval(this.uyeTakip); this.setState({ uyeAdim: 'hata' }); }
            }, () => {});
          }, 4000);
        }).catch((hata) => { if (pencere && !pencere.closed) pencere.close(); this.setState({ uKartHata: hata.message }); });
      },
      uyeTamamMetin: this.state.uyeKartli
        ? `Ödemen alındı, üyeliğin başladı! Hoş geldin e-postası ${(this.state.bEposta || '').trim()} adresine gelir; üye paneline bu e-postayla giriş yapabilirsin.`
        : this.state.dekontGitti
        ? 'Teşekkürler! Başvurun ve dekontun bize ulaştı. Ödemen onaylanınca üyeliğin başlayacak; e-posta ile haber vereceğiz.'
        : 'Teşekkürler! Başvurun bize ulaştı. Ödemeyi yaptıktan sonra dekontunu dekont sayfasından iletebilirsin; onaylanınca üyeliğin başlar.',
      bDogalDegis: () => this.setState((s) => ({ bDogal: !s.bDogal, bHata: '' })),
      bKvkkDegis: () => this.setState((s) => ({ bKvkk: !s.bKvkk, bHata: '' })),
      uyeOdemeye: (e) => {
        if (/…$/.test(this.state.bHata || '')) return;  // gönderim sürüyor: çift tıklama ikinci istek açmasın
        if (e && e.preventDefault) e.preventDefault();
        if (yakinda) return this.setState({ bHata: YAKINDA_MESAJ });
        if (!window.FCSBasvuru) return this.setState({ uyeAdim: 'odeme' });
        const { bAd, bTel, bEposta, bKosul, bDogal, bKvkk } = this.state;
        this.setState({ bHata: 'Gönderiliyor…' });
        // Deneme sitesi: başvuru veritabanına yazılır (yönetici panelinde "Hiç ödemedi" olarak görünür)
        window.FCSBasvuru(bAd, bEposta, bTel, bKosul, bDogal, bKvkk, this.state.bFoto)
          // Sunucu herkese aynı yanıtı verir (e-posta kayıtlıysa o adrese mail gider); ekran üyelik durumunu belli etmez
          .then(() => this.setState({ uyeAdim: 'odeme', bHata: '' }))
          .catch((h) => this.setState({ bHata: h.message }));
      },
      uyeGeri: () => this.setState({ uyeAdim: 'form' }),
      uyeOde: () => this.setState({ uyeAdim: 'tamam' }),
      uyeBasarisiz: this.state.uyeAdim === 'hata',
      uyeHata: () => this.setState({ uyeAdim: 'hata' }),
      uyeTekrar: () => this.setState({ uyeAdim: 'odeme' }),
      cagriAcik: this.state.cagriAcik,
      modalSinif: this.state.cagriAdim === 'afis' ? 'fs-modal fs-modal-afis' : 'fs-modal',
      cagriAfis: this.state.cagriAdim === 'afis',
      cagriAc: () => this.setState({ cagriAcik: true, cagriAdim: 'afis' }),
      cagriKapat: () => this.setState({ cagriAcik: false }),
      cagriForm: () => { location.href = '/acik-cagri/'; },
      yuzenSinif: tekId || uyelikSayfa || this.state.sepetAcik ? 'fs-yuzen fs-yuzen-yok' : acik ? 'fs-yuzen fs-yuzen-acik' : 'fs-yuzen',
      aylikRozetStil: `background:${window.FC_AYLIK ? window.FC_AYLIK.renkKodu(AYLIK.renk) : '#F6C945'};color:#111111`,
      aylikGoster: AYLIK.goster !== false, aylikAy: AYLIK.ay, aylikUst: ayDoldur(AYLIK.ust), aylikAna: ayDoldur(AYLIK.ana), aylikAltYazi: ayDoldur(AYLIK.alt),
      aylikResim: AYLIK.resim || '', aylikAlt: `${ayDoldur(AYLIK.ana)} ${ayDoldur(AYLIK.ust)}`.trim(),
      cagriOzelAfis: AYLIK.tur === 'cagri' && !!AYLIK.resim, cagriHazirAfis: !(AYLIK.tur === 'cagri' && AYLIK.resim),
      aylikTikla: () => {
        if (AYLIK.tur === 'form' && AYLIK.formId) { location.href = `/form/?id=${encodeURIComponent(AYLIK.formId)}`; return; }
        // Resim: tek resim ya da sıralı liste (resimler; ör. haftalık program 1-2-3-4-5)
        const liste = (Array.isArray(AYLIK.resimler) && AYLIK.resimler.filter(Boolean).length ? AYLIK.resimler.filter(Boolean) : [AYLIK.resim]).filter(Boolean);
        if (AYLIK.tur === 'resim' && liste.length) { this.setState({ afisTam: liste[0], afisListe: liste, afisSira: 0, afisTamAlt: `${ayDoldur(AYLIK.ust)} ${ayDoldur(AYLIK.ana)}`.trim() }); return; }
        if (AYLIK.tur === 'cagri') this.setState({ cagriAcik: true, cagriAdim: 'afis' });
      },
      afisTamVar: !!this.state.afisTam, afisTam: this.state.afisTam || '', afisTamAlt: this.state.afisTamAlt || 'Afiş',
      afisKapat: () => this.setState({ afisTam: '', afisListe: null }),
      ...(() => {
        const l = this.state.afisListe, i = this.state.afisSira || 0;
        const coklu = !!l && l.length > 1;
        const dur = (e) => { if (e && e.stopPropagation) e.stopPropagation(); };
        return {
          afisCoklu: coklu, afisIlk: coklu && i === 0 ? 'true' : 'false', afisSon: coklu && i === l.length - 1 ? 'true' : 'false',
          afisSayac: coklu ? `${i + 1} / ${l.length}` : '',
          afisGeri: (e) => { dur(e); this.afisGit(-1); }, afisIleri: (e) => { dur(e); this.afisGit(1); },
          // Telefonda sağa/sola kaydırma; kaydırma sonrası gelen tıklama pencereyi kapatmasın
          afisDokun: (e) => { const t = e.touches && e.touches[0]; this.afisX = t ? t.clientX : null; this.afisY = t ? t.clientY : null; },
          afisBirak: (e) => {
            const t = e.changedTouches && e.changedTouches[0];
            if (!coklu || !t || this.afisX == null) return;
            const dx = t.clientX - this.afisX, dy = t.clientY - this.afisY;
            this.afisX = null;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { if (e.cancelable) e.preventDefault(); this.afisGit(dx < 0 ? 1 : -1); }
          },
        };
      })(),
      yuzenGizli: acik ? 'false' : 'true',
      basaDon: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
      // Logo: sayfanın en üstüne (eskiden #ust'e gidiyordu; o bölüm başlığın altında, sayfa biraz aşağıda duruyordu)
      logoTikla: (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); if (location.hash) history.replaceState(null, '', location.pathname + location.search); },
      yuzenUyelik: !!this.state.uyelikTv && !this.state.uyeGirisli && !yakinda, yuzenVideo: !(this.state.uyelikTv && !this.state.uyeGirisli && !yakinda),
      yuzenUyeOl: () => { const b = document.getElementById('basvuru'); if (b) b.scrollIntoView({ behavior: 'smooth' }); else location.href = '/#basvuru'; },
      yuzenKapat: () => this.setState({ kapali: true }),
      ozellikler: [
        { ad: 'Breakfast Club', metin: 'Her ay ağaçların altında kahvaltı buluşması' },
        { ad: 'Sunset Club', metin: 'Her ay gün batımında müzik ve sohbet' },
        { ad: 'Atölyeler', metin: 'Seramik ve özel atölyeler; üyelere %50 indirim' },
        { ad: 'Hareket', metin: 'Yoga, Tai Chi ve farkındalık çalışmaları' },
      ],
      filtreler,
      yaklasanlar: (tur === 'tumu' ? tumu : tumu.filter((b) => b.tur === tur)).filter((b) => b.tarih >= BUGUN).map(urunYap),
      // Geçmiş: en yakın tarihten en eskiye
      gecmisler: (tur === 'tumu' ? tumu : tumu.filter((b) => b.tur === tur)).filter((b) => b.tarih < BUGUN).reverse().slice(0, this.state.gecmisTumu ? undefined : 3),
      gecmisDahaVar: !this.state.gecmisTumu && (tur === 'tumu' ? tumu : tumu.filter((b) => b.tur === tur)).filter((b) => b.tarih < BUGUN).length > 3,
      gecmisDugme: `Tüm geçmiş etkinlikler (${(tur === 'tumu' ? tumu : tumu.filter((b) => b.tur === tur)).filter((b) => b.tarih < BUGUN).length})`,
      gecmisAc: () => this.setState({ gecmisTumu: true }),
      yaklasanYok: !(tur === 'tumu' ? tumu : tumu.filter((b) => b.tur === tur)).some((b) => b.tarih >= BUGUN),
      yaklasanYokYazi: window.FCS_HATA ? 'Etkinlikler şu an yüklenemiyor. Biraz sonra sayfayı yenile; Instagram ve WhatsApp topluluğundan da takip edebilirsin.'
        : 'Yeni etkinlikler yakında duyurulacak. Instagram ve WhatsApp topluluğunu takipte kal.',
      aidatYazi: `${Number(AYAR.aidat || 3000).toLocaleString('tr-TR')} TL`,
      ...(() => {
        // Gönüllü ol formu
        const gn = { ad: '', eposta: '', tel: '', not: '', kvkk: false, alanlar: [], ...(this.state.gn || {}) };
        const degis = (alan, v) => this.setState((st) => ({ gn: { ...(st.gn || {}), [alan]: v }, gnHata: '' }));
        const ALANLAR = ['Kurulum ve toplama', 'Mutfak / ikram', 'Karşılama', 'Fotoğraf / video', 'Müzik / ses', 'Atölye yardımı'];
        return {
          gn, gnFormda: !this.state.gnGitti, gnGitti: !!this.state.gnGitti, gnHata: this.state.gnHata || '',
          gnYaz: Object.fromEntries(['ad', 'eposta', 'tel', 'not'].map((k) => [k, (e) => degis(k, e.target.value)])),
          gnKvkkDegis: () => degis('kvkk', !gn.kvkk),
          gnAlanlar: ALANLAR.map((a) => {
            const on = gn.alanlar.includes(a);
            return { ad: a, basili: on ? 'true' : 'false', sec: () => degis('alanlar', on ? gn.alanlar.filter((x) => x !== a) : [...gn.alanlar, a]),
              stil: `font:600 14px Figtree,sans-serif;border:2px solid #111111;border-radius:999px;padding:8px 14px;min-height:40px;cursor:pointer;${on ? 'background:#111111;color:#FFFFFF' : 'background:#FFFFFF;color:#111111'}` };
          }),
          gnGonder: () => {
            if (/…$/.test(this.state.gnHata || '')) return;  // gönderim sürüyor: çift tıklama ikinci istek açmasın
            if (String(gn.ad).trim().length < 3) return this.setState({ gnHata: 'Adını ve soyadını yaz.' });
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(gn.eposta).trim())) return this.setState({ gnHata: 'Geçerli bir e-posta yaz.' });
            if (!gn.kvkk) return this.setState({ gnHata: 'Devam etmek için KVKK metnini onayla.' });
            if (yakinda) return this.setState({ gnHata: 'Gönüllü başvuruları açılışla birlikte başlıyor. Instagram\'dan takipte kal!' });
            if (!window.FCSGonullu) return this.setState({ gnGitti: true });
            this.setState({ gnHata: 'Gönderiliyor…' });
            window.FCSGonullu({ ad: gn.ad.trim(), eposta: gn.eposta.trim(), tel: gn.tel.trim(), not: gn.not.trim(), alanlar: gn.alanlar, kvkk: true })
              .then(() => this.setState({ gnGitti: true, gnHata: '' }), (h) => this.setState({ gnHata: h.message }));
          },
        };
      })(),
      // Kart ve kutudaki tanıtım metni (kulübün Aralık metni, 29.11.2026). Para/fiyat YAZILMAZ.
      dahilBaslik: "Aralık'ta ormanda buluşuyoruz 🌿",
      dahilKisa: 'Yılın son ayına birlikte hareket ederek, üreterek, dinleyerek ve paylaşarak giriyoruz.',
      dahilParagraflar: [
        'Yılın son ayına birlikte hareket ederek, üreterek, dinleyerek ve paylaşarak giriyoruz.',
        'Yoga, Tai Chi, Chi Gong, Ağrısız Yaşam Serileri, Tibet ses çanakları, yaratıcı atölyeler ve üyelerimizin katkılarıyla şekillenen buluşmalar…',
        "19–20 Aralık'ta Christmas Market özelinde Sunset Club'da, 31 Aralık sabahı ise yılın son Common Table buluşmasında aynı masanın etrafında bir araya geliyoruz.",
        'Forest Club Urla, doğanın içinde ortak deneyimler etrafında bir araya geldiğimiz, etkinlik temelli bir topluluk kulübü.',
        'Üyeliğe dahil buluşmalarımızın yanı sıra, özel atölyelerimizde üyelerimize %50 indirim sunuyoruz.',
      ],
      dahiller: [
        { ikon: '🍳', ad: 'Breakfast Club' },
        { ikon: '🌅', ad: 'Sunset Club' },
        { ikon: '🌲', ad: 'Topluluğa özel buluşmalar' },
        { ikon: '🎨', ad: 'Atölyelerde %50 indirim' },
        { ikon: '🎟️', ad: 'Arkadaşına tanışma bileti' },
        { ikon: '🤝', ad: 'Orman Dostlarımızda indirimler' },
      ],
      dahilKutu: !tekId && !uyelikSayfa && !this.state.uyeGirisli && !yakinda,
      xmasPop: !!this.state.xmasAcik && !tekId && !uyelikSayfa && !yakinda && BUGUN <= '2026-12-10' && !this.state.sepetAcik && !this.state.cagriAcik,
      xmasKapat: () => { try { localStorage.setItem('fc_xmas_kapali', '1'); } catch (e) {} this.setState({ xmasAcik: false }); },
      xmasGit: () => { try { localStorage.setItem('fc_xmas_kapali', '1'); } catch (e) {} },
      // Açılışta çıkan küçük pencere kullanıcı isteğiyle kapalı (29.11.2026); sayfa içi kutu duruyor
      dahilPop: false && !!this.state.dahilAcik && !tekId && !uyelikSayfa && !this.state.uyeGirisli && !yakinda && !this.state.sepetAcik && !this.state.cagriAcik,
      dahilKapat: () => { try { localStorage.setItem('fc_dahil_kapali', String(Date.now())); } catch (e) {} this.setState({ dahilAcik: false }); },
      dahilUyeOl: () => {
        try { localStorage.setItem('fc_dahil_kapali', String(Date.now())); } catch (e) {}
        this.setState({ dahilAcik: false });
        const b = document.getElementById('basvuru'); if (b) b.scrollIntoView({ behavior: 'smooth' }); else location.href = '/#basvuru';
      },
      haklar: [
        'Breakfast buluşması',
        'Sunset buluşması',
        'Topluluğa özel buluşmalar',
        'Özel atölyelerde %50 indirim',
      ],
    };
  }
}
return Component;
});
