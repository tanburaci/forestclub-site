// OTOMATİK ÜRETİLİR (araclar/dc_derle.mjs): sayfalar/yonetim.dc.html içindeki betik. Elle değiştirmeyin; .dc.html'i
// değiştirip `node araclar/dc_derle.mjs` çalıştırın.
window.DC.sinif('/sayfalar/yonetim.dc.html', function (DCLogic) {
// Ürün formunun boş hali (Ürünler sekmesi)
const BOS_URUN = { ad: '', fiyat: '', foto: '', aciklama: '', secki: false, secen: '' };
class Component extends DCLogic {
  constructor(props) {
    super(props);
    const BOS = { tarih: '', saat: '', tur: 'bulusma', ad: '', kim: '', metin: '', link: '', kontenjan: '30', min: '', fiyat: '', uye: 'ucretsiz', afis: '' };
    this.BOS = BOS;
    this.BUGUN = window.FC ? window.FC.bugun : '2026-10-24';  // deneme sitesinde gerçek bugün
    this.MBOS = { tur: 'gider', tarih: this.BUGUN, tutar: '', kasa: 'banka', hedef: 'nakit', kategori: 'İkram', etk: '', aciklama: '', belge: '',
      envantere: false, eAd: '', eKategori: 'Diğer', eAdet: '1', eBirim: 'adet', eKonum: '' };
    this.SABLONLAR = [
      { id: 'basvuru', ad: 'Başvuru alındı, ödeme yok', ne: 'Biri başvurup kartla ödemeyi tamamlamazsa gider.', acik: true,
        konu: 'Forest Club Urla başvurun bize ulaştı 🌲', alanlar: ['ad', 'odemeLinki'],
        metin: 'Merhaba {ad},\n\nBaşvurun bize ulaştı, teşekkürler!\n\nÜyeliğin ödemenle başlar. Ödemeyi tamamlamadıysan şu bağlantıdan kartla ödeyebilirsin: {odemeLinki}\n\nOrmanda görüşmek üzere,\nForest Club Urla' },
      { id: 'onay', ad: 'Ödeme alındı', ne: 'Kartla ödeme geçince ya da yönetici elden ödeme girince gider.', acik: true,
        // Metin kulüpten geldi (25.10.2026), aynen
        konu: 'Welcome to Forest Club Urla 🌲', alanlar: ['ad', 'bitis'],
        metin: 'WELCOME TO FOREST CLUB URLA.\n\nMerhaba,\n\nGüzel bir haberimiz var! 🌿\n\nForest Club Urla üyeliğiniz onaylandı.\n\nArtık siz de doğanın içinde bir araya gelen, birlikte üreten, keşfeden ve yeni karşılaşmalara alan açan topluluğumuzun bir parçasısınız.\n\nÜyeliğiniz kapsamında;\n\n•  Aylık Breakfast Club buluşmalarımıza,\n•  Aylık Sunset Club etkinliklerimize,\n•  Topluluğumuza özel buluşmalara katılabilir,\n•  Özel atölyelerimizden %50 indirimle yararlanabilirsiniz.\n\nKüçük bir hatırlatma:\n\nEtkinliklerimiz ve derslerimiz sınırlı kontenjanla gerçekleşmektedir. Bu nedenle katılmak istediğiniz her buluşma ve ders öncesinde WhatsApp topluluğumuzdaki Reservation grubu üzerinden rezervasyon oluşturmanız zorunludur.\n\nGüncel programımızı ve duyurularımızı WhatsApp topluluğumuzdan takip edebilirsiniz.\n\nSizi ağaçların altında görmek için sabırsızlanıyoruz.\n\nWe listen carefully.\nTo the trees. To the music. To each other.\n\nSevgiler,\nForest Club Urla\nGatherings in Nature. 🌲' },
      { id: 'yenileme', ad: 'Üyelik yenileme hatırlatması', ne: 'Üyelik bitmeden önce gider.', acik: true, gun: 3, gunYazi: 'gün kala gönderilsin',
        konu: 'Üyeliğin {bitis} tarihinde bitiyor', alanlar: ['ad', 'bitis', 'odemeLinki'],
        metin: 'Merhaba {ad},\n\nÜyeliğin {bitis} tarihinde bitiyor. Devam etmek istersen şu bağlantıdan kartla yenileyebilirsin: {odemeLinki}\n\nErken yenilersen kalan günlerin kaybolmaz.\n\nForest Club Urla' },
      { id: 'duyuru', ad: 'Etkinlik duyurusu', ne: 'Etkinlik “Hazır” olunca aktif üyelere gider.', acik: true,
        konu: 'Yeni etkinlik: {etkinlik}', alanlar: ['ad', 'etkinlik', 'tarih', 'saat', 'yer'],
        metin: 'Merhaba {ad},\n\n{etkinlik} için seni bekliyoruz!\n\n📅 {tarih}\n🕘 {saat}\n📍 {yer}\n\nForest Club Urla' },
      { id: 'hatirlatma', ad: 'Etkinlik hatırlatması', ne: 'Etkinlikten önce aktif üyelere gider.', acik: true, gun: 3, gunYazi: 'gün önce gönderilsin',
        konu: 'Hatırlatma: {etkinlik} yaklaşıyor', alanlar: ['ad', 'etkinlik', 'tarih', 'saat', 'yer'],
        metin: 'Merhaba {ad},\n\n{etkinlik} çok yakında: {tarih}, {saat}.\n\n📍 {yer}\n\nForest Club Urla' },
      { id: 'sifre', ad: 'Geçici şifre', ne: 'Üye “İlk girişim / şifremi unuttum” deyince gider.', acik: true,
        konu: 'Forest Club Urla geçici şifren', alanlar: ['ad', 'kod'],
        metin: 'Merhaba {ad},\n\nGeçici şifren: {kod}\n\nŞifre 24 saat geçerli. Bununla girince kendi şifreni belirleyeceksin.\n\nBu isteği sen yapmadıysan bu maili yok sayabilirsin.\n\nForest Club Urla' },
      { id: 'dogumgunu', ad: 'Doğum günü kutlaması', ne: 'Üyenin doğum günü sabahı gider (üye izin verdiyse).', acik: true,
        konu: 'Doğum günün kutlu olsun {ad}! 🎂', alanlar: ['ad'],
        metin: 'Merhaba {ad},\n\nBugün senin günün! Forest Club ailesi olarak doğum gününü kutluyoruz. Nice ağaçlı, müzikli, güzel yıllara 🌲\n\nForest Club Urla' },
      { id: 'ozelgun', ad: 'Özel gün kutlaması', ne: 'Üyenin profilindeki özel günlerde gider (üye izin verdiyse).', acik: true,
        konu: 'Kutlu olsun {ad} 🌿', alanlar: ['ad', 'ozelGun'],
        metin: 'Merhaba {ad},\n\n{ozelGun} kutlu olsun! Bu güzel gününde seni düşündük.\n\nForest Club Urla' },
      { id: 'tanisma', ad: 'Tanışma rezervasyonu', ne: 'Tanışma biletiyle rezervasyon yapan kişiye gider.', acik: true,
        konu: 'İlk buluşman bizden: biletin hazır 🎟️', alanlar: ['ad', 'biletKodu', 'etkinlik', 'tarih', 'saat'],
        metin: 'Merhaba {ad},\n\nForest Club Urla’ya hoş geldin! Tanışma biletin: {biletKodu}\n\n{etkinlik} ({tarih}, {saat}) için yerin ayrıldı. Bilet ücretsiz, tek kullanımlık ve yalnız bu buluşmada geçerli; girişte kodunu göstermen yeterli.\n\nOrmanda görüşmek üzere,\nForest Club Urla' },
      { id: 'iptal', ad: 'Etkinlik iptal / erteleme', ne: 'Yönetici “İptal / ertele” ile duyurunca kayıtlılara ve bekleme listesine gider.', acik: true,
        konu: '{etkinlik}: önemli değişiklik', alanlar: ['ad', 'etkinlik', 'duyuru'],
        metin: 'Merhaba {ad},\n\n{duyuru}\n\nSorun olursa forestcluburla@gmail.com adresine yazabilirsin.\n\nForest Club Urla' },
      { id: 'bekleme', ad: 'Bekleme listesinden yer açıldı', ne: 'Kayıtlı biri vazgeçince sıradaki kişiye gider.', acik: true,
        konu: 'Yer açıldı: {etkinlik} 🎉', alanlar: ['ad', 'etkinlik', 'tarih', 'saat'],
        metin: 'Merhaba {ad},\n\nMüjde! {etkinlik} ({tarih}, {saat}) için yer açıldı ve kaydın yapıldı. Gelemeyeceksen üye panelinden “Gelemeyeceğim” de ki yer sıradakine geçsin.\n\nForest Club Urla' },
      { id: 'anket', ad: 'Etkinlik sonrası anket', ne: 'Etkinlikten sonra gelenlere gider.', acik: true, gun: 1, gunYazi: 'gün sonra gönderilsin',
        konu: '{etkinlik} nasıldı?', alanlar: ['ad', 'etkinlik'],
        metin: 'Merhaba {ad},\n\n{etkinlik} için geldiğin için teşekkürler! Üye panelinden 1–5 arası puan verip bir cümle yazarsan bir sonrakini daha güzel yaparız. Fotoğraflar da panelde.\n\nForest Club Urla' },
    ];
    this.ORNEK = { ad: 'Deniz', bitis: '23.11.2026', odemeLinki: '[ödeme bağlantısı]', sifreLinki: '[şifre belirleme bağlantısı]', etkinlik: 'Breakfast Club', tarih: '26 Ekim Pazar', saat: '10.00', yer: 'Pinya, Urla', kod: 'FC-4821', ozelGun: 'Evlilik yıldönümün', biletKodu: 'FC-T-4821', aralik: '30 Kasım–6 Aralık', program: 'SALI · 1 ARALIK\n🌿 **10.00** · Morning Flow · üyeliğe dahil', duyuru: '26.10.2026 tarihli Breakfast Club, yağmur nedeniyle 02.11.2026 tarihine ertelendi. Kaydın yeni tarihe taşındı.' };
    this.ALAN_AD = { neden: 'Red gerekçesi', ozet: 'Sorun özeti', ad: 'Ad', bitis: 'Üyelik bitişi', odemeLinki: 'Ödeme (dekont) sayfası bağlantısı', sifreLinki: 'Şifre belirleme bağlantısı (üye paneline ilk giriş)', etkinlik: 'Etkinlik adı', tarih: 'Etkinlik tarihi', saat: 'Saat', yer: 'Yer', kod: 'Geçici şifre', ozelGun: 'Özel günün adı', biletKodu: 'Tanışma bileti kodu', biletler: 'Bilet kodları (etkinlik, tarih ve kodlar)', duyuru: 'İptal / erteleme duyuru metni', aralik: 'Haftanın tarih aralığı', program: 'Haftanın etkinlikleri (sistemden)', konu: 'Duyuru konusu', metin: 'Duyuru metni', resimler: 'Afişler' };
    // Örnek üye profilleri (gerçekte üye kendi panelinden girer)
    this.PROFILLER = {
      'Deniz Yılmaz': { dogum: '1992-11-03', ozel: [{ ad: 'Evlilik yıldönümü', tarih: '2019-06-14' }], ilgi: ['Yoga', 'Kahvaltı buluşmaları'], kutlama: true, foto: true, tanisma: 'Instagram', baslangic: '26.08.2026' },
      'Ece Arslan': { dogum: '1995-10-28', ozel: [], ilgi: ['Atölyeler', 'Müzik / DJ'], kutlama: true, foto: true, tanisma: 'Tanışma bileti · 11.09 Sunset Club', baslangic: '26.09.2026' },
      'Mert Kaya': { dogum: '', ozel: [], ilgi: ['Hareket'], kutlama: false, foto: false, tanisma: 'Arkadaş tavsiyesi', baslangic: '—' },
      'Selin Demir': { dogum: '1989-03-21', ozel: [{ ad: 'Evlilik yıldönümü', tarih: '2015-11-12' }], ilgi: ['Yoga', 'Gün batımı buluşmaları', 'Doğa yürüyüşü'], kutlama: true, foto: false, tanisma: 'Instagram', baslangic: '02.09.2026' },
      'Can Öztürk': { dogum: '1990-06-02', ozel: [], ilgi: ['Müzik / DJ'], kutlama: true, foto: true, tanisma: 'Tanışma bileti · 27.09 Sunset Club', baslangic: '18.09.2026' },
      'Zeynep Aydın': { dogum: '1998-11-19', ozel: [], ilgi: ['Atölyeler'], kutlama: false, foto: true, tanisma: 'Instagram', baslangic: '—' },
    };
    // Instagram @forestcluburla gönderilerinden
    const ETKINLIKLER = [
      { tarih: '2026-09-11', saat: '18.30', tur: 'bulusma', ad: 'Sunset Club', kim: 'Fruma Table, Taylan Aktuğ, DJ Jamie S' },
      { tarih: '2026-09-12', saat: '12–13 Eylül', tur: 'hareket', ad: 'Tai Chi Günleri', kim: 'Om Yoga Stüdyo × Forest Club' },
      { tarih: '2026-09-27', saat: '17.30', tur: 'bulusma', ad: 'Sunset Club', kim: 'Fruma Table, Tayga (Mehmet Denizci), Elif Bilgen' },
      { tarih: '2026-09-30', saat: '09.30', tur: 'bulusma', ad: 'Breakfast Club', kim: 'Merve Bircan, Taylan Aktuğ' },
      { tarih: '2026-10-06', saat: '09.00', tur: 'yoga', ad: 'Vinyasa Yoga', kim: 'Duygu İşcan' },
      { tarih: '2026-10-06', saat: '19.00', tur: 'yoga', ad: 'Yin Yoga', kim: 'Hürriyet Keskin' },
      { tarih: '2026-10-07', saat: '09.00', tur: 'yoga', ad: 'Forest Yoga', kim: 'Deniz Öngeç' },
      { tarih: '2026-10-08', saat: '09.00', tur: 'yoga', ad: 'Hatha Yoga', kim: 'Aslı Albayrak' },
      { tarih: '2026-10-08', saat: '17.00–19.00', tur: 'atolye', ad: 'Clay & Create Seramik', kim: 'Şule Kunak' },
      { tarih: '2026-10-09', saat: '18.00–21.00', tur: 'bulusma', ad: 'Sunset Club × Subkult', kim: 'DJ Sivo, DJ Gasm' },
      { tarih: '2026-10-24', saat: '09.30–12.00', tur: 'bulusma', ad: 'The Common Table', kim: 'A Forest Club Gathering' },
      // Örnek yaklaşan etkinlikler (kayıt/yoklama demosu için)
      // satis: bilet fiyatı, üyelere (ucretsiz | yuzde50 | tam), şimdiye kadar satılan bilet
      { tarih: '2026-10-26', saat: '10.00–12.00', tur: 'bulusma', ad: 'Breakfast Club', kim: 'Örnek etkinlik', kontenjan: 35, satis: { fiyat: 600, uye: 'ucretsiz', satilan: 4 } },
      { tarih: '2026-11-02', saat: '17.30–20.30', tur: 'bulusma', ad: 'Sunset Club', kim: 'Örnek etkinlik', kontenjan: 25, satis: { fiyat: 900, uye: 'ucretsiz', satilan: 6 } },
      { tarih: '2026-11-07', saat: '14.00–17.00', tur: 'atolye', ad: 'Seramik Atölyesi', kim: 'Örnek atölye', kontenjan: 12, satis: { fiyat: 1500, uye: 'yuzde50', satilan: 3 } },
      { tarih: '2026-11-09', saat: '09.00–10.30', tur: 'yoga', ad: 'Vinyasa Yoga', kim: 'Örnek ders', kontenjan: 20, satis: { fiyat: 400, uye: 'yuzde50', satilan: 5 } },
      { tarih: '2026-11-14', saat: '17.00–20.00', tur: 'bulusma', ad: 'Sunset Club', kim: 'Örnek etkinlik', kontenjan: 50, satis: { fiyat: 900, uye: 'ucretsiz', satilan: 14 } },
      { tarih: '2026-11-16', saat: '10.00–11.30', tur: 'hareket', ad: 'Tai Chi Sabahı', kim: 'Örnek ders', kontenjan: 20, satis: { fiyat: 450, uye: 'yuzde50', satilan: 4 } },
      { tarih: '2026-11-22', saat: '14.00–17.00', tur: 'atolye', ad: 'Clay & Create Seramik', kim: 'Örnek atölye', kontenjan: 12, satis: { fiyat: 1500, uye: 'yuzde50', satilan: 8 } },
      { tarih: '2026-11-30', saat: '10.00–12.00', tur: 'bulusma', ad: 'Breakfast Club', kim: 'Örnek etkinlik', kontenjan: 35, satis: { fiyat: 600, uye: 'ucretsiz', satilan: 3 } },
    ];
    this.DEMO = window.FC ? window.FC.DEMO : this.demoUret(ETKINLIKLER);  // deneme sitesinde Supabase verisi
    // Karekod numarası = sıra (0 → FC-U-0001 Deniz Yılmaz)
    this.KISILER = this.DEMO.kisiler.map((k) => k.ad);
    // Aidat tutarı ayarlardan (ayarlar.aidat); elden ödeme formu ve muhasebe özeti bunu kullanır
    this.AIDAT_YAZI = (Number(window.FC && window.FC.ayarlar && window.FC.ayarlar.aidat) || 3000).toLocaleString('tr-TR');
    this.EBOS = { giris: 'satin', ad: '', kategori: 'Yoga / hareket', adet: '1', birim: 'adet', tarih: this.BUGUN, konum: '', tutar: '', kasa: 'banka', muhasebe: true, firma: '', karsilik: '', kaynak: '', not: '', foto: '' };
    this.state = {
      adim: window.FC_SIFRE_YENILE ? 'yeniSifre' : 'giris', eposta: window.FC ? window.FC.eposta : '', sifre: '', hatirla: true, yeni1: '', yeni2: '', girisHata: '', geciciGitti: false,
      girildi: !!window.FC, sekme: ['#basvurular', '#uyeler', '#dugun', '#urunler'].includes(location.hash) ? location.hash.slice(1) : 'ana', bvrMesaj: '', filtre: 'tumu', formAcik: false, form: { ...BOS }, formHata: '', eklendiMesaj: '',
      elden: { acik: false, ad: '', tutar: this.AIDAT_YAZI, tarih: this.BUGUN, hata: '' },
      // İndirim kodları (bilet sepeti); önizlemede örnek kod
      kodlar: window.FC ? null : [{ kod: 'FOREST20', tur: 'yuzde', deger: 20, son_tarih: null, sinir: 50, kullanilan: 7, aktif: true, aciklama: 'Instagram' }],
      kodForm: { kod: '', tur: 'yuzde', deger: '', son_tarih: '', sinir: '', aciklama: '' }, kodMesaj2: '',
      // Etkinliğe özel ürünler; önizlemede örnek ürünler
      urunler: window.FC ? window.FC.urunler || [] : [{ id: 1, ad: 'Yelpaze 1', fiyat: 1500, foto: null, aktif: true }, { id: 2, ad: 'Yelpaze 2', fiyat: 2000, foto: null, aktif: true }],
      urunForm: { ...BOS_URUN }, urunDuz: null, urunMesaj: '', etkUrun: [], urunStok: {}, urunMaliyet: {}, urunKasa: {},
      // Etkinlik kayıtları: kişi sıra numaraları (this.KISILER), kod = FC-U-0001…
      kayitlar: this.DEMO.kayitlar,
      etkPanel: null, kod: '', kodMesaj: '', iptal: { tur: 'ertele', tarih: '', neden: 'Yağmur / hava durumu', mesaj: '' }, iptalMesaj: '', etkDurum: window.FC ? window.FC.etkDurum : {},
      veriTalepleri: window.FC ? [] : [
        { id: 1, ad: 'Can Öztürk', tur: 'Hesap silme', tarih: '2026-10-23', tamam: false },
        { id: 2, ad: 'Selin Demir', tur: 'Veri kopyası', tarih: '2026-10-20', tamam: true },
      ],
      formlar: window.FC ? window.FC.formlar || [] : [], fmDuz: null, fmCevap: null, fmMesaj: '', fmHata: '', fmKopya: null,
      profilSecili: null, notlar: window.FC ? window.FC.notlar : { 2: 'Seramik atölyesinde gönüllü yardım etmek istiyor.' },  // anahtar: üye numarası
      muaflar: window.FC ? window.FC.muaflar : {},  // aidattan muaf üyeler (anahtar: üye numarası)
      // Ayarlar (deneme sitesinde ayarlar tablosundan)
      tanismaSunuluyor: window.FC ? window.FC.ayarlar.tanisma_acik !== false : true,
      tKart: window.FC ? window.FC.tanismaKart : { toplam: 0, bos: 0 }, tKartMetin: '', tKartMesaj: '',
      kartOdeme: window.FC ? window.FC.ayarlar.kart_odeme === true : false,
      ilt: { eposta: 'forestcluburla@gmail.com', tel: '', alan: 'Pinya, Urla', topluluk: '', instagram: '', ...((window.FC && window.FC.ayarlar.iletisim) || {}), whatsapp: undefined },
      iltMesaj: '', kameraAcik: false,
      yakinda: window.FC ? window.FC.ayarlar.yakinda === true : false,
      siteDuyurusu: window.FC ? String((window.FC.ayarlar.site_duyurusu && window.FC.ayarlar.site_duyurusu.metin) || (typeof window.FC.ayarlar.site_duyurusu === 'string' ? window.FC.ayarlar.site_duyurusu : '')) : '', duyuruMesaj: '',
      aylik: window.FC_AYLIK ? window.FC_AYLIK.oku(window.FC && window.FC.ayarlar.aylik_duyuru) : {}, aylikMesaj: '', aylikYukleniyor: false,
      biletler: this.DEMO.biletler,
      anaMesaj: '',
      // Muhasebe
      hareketler: window.FC ? window.FC.hareketler : this.ornekHareketler(this.DEMO.aidat),
      // Muhasebedeki katılımcı sayısı = yoklamada gelenler (geçmiş etkinlikler)
      katilimci: Object.fromEntries(Object.entries(this.DEMO.kayitlar).filter(([k]) => k.split('|')[0] <= this.BUGUN).map(([k, v]) => [k, v.gelen.length])),
      arama: '', uyeSayisi: 100,
      mAy: this.BUGUN.slice(0, 7), mEtk: '', mGorunum: 'hareketler', mFiltre: 'tumu', faturaKopya: null, mFormAcik: false, mForm: { ...this.MBOS }, mHata: '', mMesaj: '',
      // Envanter (örnek kalemler; satın alınanların gideri muhasebede ayrıca kayıtlı)
      envanter: window.FC ? window.FC.envanter : [
        { id: 1, ad: 'Yoga matı', kategori: 'Yoga / hareket', adet: 6, birim: 'adet', giris: 'satin', tarih: '2026-09-03', tutar: 4800, kasa: 'banka', konum: 'Depo' },
        { id: 2, ad: 'Çıkartma', kategori: 'Tanıtım', adet: 140, birim: 'adet', giris: 'satin', tarih: '2026-09-08', tutar: 1250, kasa: 'banka', konum: 'Kulüp kutusu' },
        { id: 3, ad: 'İlk yardım çantası', kategori: 'İlk yardım / güvenlik', adet: 1, birim: 'adet', giris: 'satin', tarih: '2026-09-15', tutar: 650, kasa: 'nakit', konum: 'Kulüp kutusu' },
        { id: 4, ad: 'Seramik kili', kategori: 'Atölye malzemesi', adet: 0, birim: 'kg', giris: 'satin', tarih: '2026-10-08', tutar: 2400, kasa: 'banka', konum: 'Depo' },
        { id: 5, ad: 'Kahve çekirdeği', kategori: 'Mutfak / ikram', adet: 3, birim: 'paket', giris: 'firma', tarih: '2026-09-25', firma: 'Örnek Kahve Ltd.', karsilik: 'Instagram paylaşımı', konum: 'Depo' },
        { id: 6, ad: 'Taşınabilir hoparlör', kategori: 'Ses / ışık', adet: 1, birim: 'adet', giris: 'firma', tarih: '2026-10-02', firma: 'Örnek Ses Ltd.', karsilik: 'Etkinlik afişinde logo', konum: 'Depo' },
        { id: 7, ad: 'Katlanır sandalye', kategori: 'Mobilya / kamp', adet: 8, birim: 'adet', giris: 'diger', tarih: '2026-09-20', kaynak: 'Üye bağışı', konum: 'Depo' },
        { id: 8, ad: 'Hamak', kategori: 'Mobilya / kamp', adet: 2, birim: 'adet', giris: 'diger', tarih: '2026-10-10', kaynak: 'Ödünç (geri verilecek)', konum: 'Alan' },
      ],
      eFiltre: 'tumu', eFormAcik: false, eForm: { ...this.EBOS }, eHata: '', eMesaj: '',
      eDusum: null, eDusumHata: '', eDusulen: window.FC ? window.FC.dusulen || {} : {},
      // E-posta şablonları (ilk metinler taslak; kulüp kendi metniyle değiştirir)
      sablonlar: window.FC ? window.FC.sablonlar : this.SABLONLAR.map((s) => ({ ...s })), sSecili: 'basvuru', sMesaj: '',
      etkinlikler: window.FC ? window.FC.etkinlikler : ETKINLIKLER,
    };
    this.alan = {};
    Object.keys(BOS).forEach((k) => {
      this.alan[k] = (e) => { const v = e.target.value; this.setState((s) => ({ form: { ...s.form, [k]: v }, formHata: '' })); };
    });
    this.kaydet = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      const f = this.state.form;
      if (!f.tarih) return this.setState({ formHata: 'Tarih seçin.' });
      if (!f.ad.trim()) return this.setState({ formHata: 'Etkinlik adını yazın.' });
      if (this.state.duzKey) return this.duzenlemeKaydet();
      if (this.state.etkinlikler.some((x) => x.tarih === f.tarih && x.ad === f.ad.trim())) {
        return this.setState({ formHata: 'Bu tarihte aynı adla bir etkinlik zaten var; adı biraz değiştirin.' });
      }
      if (f.link && !/^https:\/\//.test(f.link.trim())) return this.setState({ formHata: 'Instagram bağlantısı https:// ile başlamalı.' });
      const kontenjan = Math.max(1, Number(f.kontenjan) || 30);
      const min = Math.floor(Number(f.min)) > 0 ? Math.floor(Number(f.min)) : null;
      if (min && min > kontenjan) return this.setState({ formHata: 'Minimum kişi kontenjandan büyük olamaz.' });
      this.setState((s) => ({
        etkinlikler: [...s.etkinlikler, { ...f, ad: f.ad.trim(), kontenjan, min, satis: Math.round(window.FCSayi(f.fiyat)) > 0 ? { fiyat: Math.round(window.FCSayi(f.fiyat)), uye: f.uye, satilan: 0 } : null }],
        kayitlar: { ...s.kayitlar, [`${f.tarih}|${f.ad.trim()}`]: { kontenjan, kayitli: [], bekleme: [], gelen: [] } },
        form: { ...this.BOS }, formAcik: false, formHata: '',
        eklendiMesaj: window.FC ? `“${f.ad.trim()}” eklendi; sitede ve üye panelinde görünür.` : `“${f.ad.trim()}” eklendi. Duyurusu hazır olunca üyelere gönderilecek.`,
      }));
    };
    // Düzenlenen etkinliği kaydeder (tarih değişmez; ad değişebilir, 30.11.2026); canlıda FCEtkinlikGuncelle
    this.duzenlemeKaydet = () => {
      const f = this.state.form;
      const key = this.state.duzKey;
      if (f.link && !/^https:\/\//.test(f.link.trim())) return this.setState({ formHata: 'Instagram bağlantısı https:// ile başlamalı.' });
      const kontenjan = Math.max(1, Number(f.kontenjan) || 30);
      const min = Math.floor(Number(f.min)) > 0 ? Math.floor(Number(f.min)) : null;
      if (min && min > kontenjan) return this.setState({ formHata: 'Minimum kişi kontenjandan büyük olamaz.' });
      const fiyat = Math.round(window.FCSayi(f.fiyat) ?? 0);
      const eski = this.state.etkinlikler.find((x) => `${x.tarih}|${x.ad}` === key);
      const ad = f.ad.trim();
      if (!ad) return this.setState({ formHata: 'Etkinlik adını yazın.' });
      // Tarih de düzeltilebilir (01.12.2026); kayıtlılara mail gitmez — haber verilecekse "İptal / ertele"
      const tarih = f.tarih || eski.tarih;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(tarih)) return this.setState({ formHata: 'Tarihi seçin.' });
      if ((ad !== eski.ad || tarih !== eski.tarih) && this.state.etkinlikler.some((x) => x !== eski && x.tarih === tarih && x.ad === ad)) {
        return this.setState({ formHata: 'Bu tarihte aynı adla bir etkinlik zaten var; adı ya da tarihi değiştirin.' });
      }
      const yeniKey = `${tarih}|${ad}`;
      // Ad / tarih değişince etkinliğe bu anahtarla bağlı panel kayıtları (kayıtlılar, durum) yeni anahtara taşınır
      const tasi = (m) => { if (!m || !(key in m) || yeniKey === key) return m; const { [key]: v, ...kalan } = m; return { ...kalan, [yeniKey]: v }; };
      const yeni = { ...eski, tarih, ad, saat: f.saat.trim(), tur: f.tur, kim: f.kim.trim(), metin: f.metin.trim(), link: f.link.trim(), kontenjan, min, afis: f.afis || '',
        satis: fiyat > 0 ? { fiyat, uye: f.uye, satilan: eski.satis ? eski.satis.satilan : 0 } : null };
      const bitir = () => this.setState((s) => ({
        etkinlikler: s.etkinlikler.map((x) => (`${x.tarih}|${x.ad}` === key ? yeni : x)),
        kayitlar: tasi(s.kayitlar[key] ? { ...s.kayitlar, [key]: { ...s.kayitlar[key], kontenjan } } : s.kayitlar),
        etkDurum: tasi(s.etkDurum),
        form: { ...this.BOS }, formAcik: false, formHata: '', duzKey: null, eklendiMesaj: tarih !== eski.tarih ? `“${ad}” tarihi ${tarih.split('-').reverse().join('.')} oldu ✓`
          : ad !== eski.ad ? `“${eski.ad}” adı “${ad}” oldu ✓` : `“${ad}” güncellendi.`,
      }));
      if (!window.FCEtkinlikGuncelle || !eski.id) return bitir();
      this.setState({ formHata: 'Kaydediliyor…' });
      // Etkinliğin ürünleri yalnız seçim değiştiyse yazılır
      const sira = (xs) => JSON.stringify([...xs].sort((a, b) => a - b));
      const urunler = [...this.state.etkUrun].sort((a, b) => a - b);
      const urunDegisti = window.FCUrun && sira(urunler) !== sira(window.FC.etkUrun[eski.id] || []);
      window.FCEtkinlikGuncelle(eski.id, yeni)
        .then(() => (urunDegisti ? window.FCUrun.etkinlikUrunleri(eski.id, urunler).then(() => { window.FC.etkUrun[eski.id] = urunler; }) : null))
        .then(bitir, (h) => this.setState({ formHata: h.message }));
    };
    // Aylık dosya (CSV): GG.AA.YYYY;saat;tur;ad;kim;kontenjan;bilet_fiyati;uyelere;tanisma_kontenjan;aciklama;link[;min_kisi]
    this.csvCoz = (metin) => {
      const ilk = metin.replace(/^\uFEFF/, '').split(/\r?\n/)[0] || '';
      const ayr = (ilk.match(/;/g) || []).length >= (ilk.match(/,/g) || []).length ? ';' : ',';
      const satirlar = [];
      let alan = '';
      let satir = [];
      let tirnak = false;
      const m = metin.replace(/^\uFEFF/, '');
      for (let i = 0; i < m.length; i++) {
        const c = m[i];
        if (tirnak) {
          if (c === '"' && m[i + 1] === '"') { alan += '"'; i++; } else if (c === '"') tirnak = false; else alan += c;
        } else if (c === '"') tirnak = true;
        else if (c === ayr) { satir.push(alan); alan = ''; }
        else if (c === '\n' || c === '\r') { if (c === '\r' && m[i + 1] === '\n') i++; satir.push(alan); satirlar.push(satir); satir = []; alan = ''; }
        else alan += c;
      }
      if (alan || satir.length) { satir.push(alan); satirlar.push(satir); }
      const dolu = satirlar.filter((r) => r.some((x) => x.trim()));
      if (!dolu.length) return { hata: 'Dosya boş.' };
      const basliklar = dolu[0].map((b) => b.trim().toLowerCase());
      const gerekli = ['tarih', 'tur', 'ad', 'kontenjan'];
      const eksik = gerekli.filter((g) => !basliklar.includes(g));
      if (eksik.length) return { hata: `Başlık satırında eksik sütun: ${eksik.join(', ')}` };
      const TURLER = ['bulusma', 'yoga', 'atolye', 'hareket', 'muzik'];
      const goruldu = new Set(this.state.etkinlikler.map((x) => `${x.tarih}|${x.ad}`));
      return { satirlar: dolu.slice(1).map((r, i) => {
        const v = Object.fromEntries(basliklar.map((b, j) => [b, (r[j] || '').trim()]));
        const tm = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(v.tarih) || /^(\d{4})-(\d{2})-(\d{2})$/.exec(v.tarih);
        const tarih = !tm ? '' : v.tarih.includes('-') ? v.tarih : `${tm[3]}-${tm[2].padStart(2, '0')}-${tm[1].padStart(2, '0')}`;
        const sayi = (x) => window.FCSayi(x) ?? 0;
        const kontenjan = Math.floor(sayi(v.kontenjan));
        const fiyat = v.bilet_fiyati ? sayi(v.bilet_fiyati) : 0;
        const min = v.min_kisi ? Math.floor(sayi(v.min_kisi)) : null;
        const tanisma = v.tanisma_kontenjan !== undefined && v.tanisma_kontenjan !== '' ? Math.floor(sayi(v.tanisma_kontenjan)) : null;
        const uye = v.uyelere || 'ucretsiz';
        let hata = '';
        if (!tarih || Number.isNaN(Date.parse(tarih))) hata = 'Tarih GG.AA.YYYY olmalı';
        else if (tarih < this.BUGUN) hata = 'Tarih geçmişte';
        else if (!TURLER.includes(v.tur)) hata = `Tür şunlardan biri olmalı: ${TURLER.join(', ')}`;
        else if (!v.ad) hata = 'Ad boş';
        else if (!(kontenjan > 0)) hata = 'Kontenjan sayı olmalı';
        else if (v.bilet_fiyati && !(fiyat > 0)) hata = 'Bilet fiyatı sayı olmalı';
        else if (!['ucretsiz', 'yuzde50', 'tam'].includes(uye)) hata = 'Üyelere: ucretsiz, yuzde50 ya da tam';
        else if (min !== null && !(min > 0 && min <= kontenjan)) hata = 'Minimum kişi 1 ile kontenjan arasında olmalı';
        else if (tanisma !== null && !(tanisma >= 0)) hata = 'Tanışma kontenjanı sayı olmalı';
        else if (v.link && !/^https:\/\//.test(v.link)) hata = 'Bağlantı https:// ile başlamalı';
        else if (goruldu.has(`${tarih}|${v.ad}`)) hata = 'Bu tarihte aynı adla etkinlik var';
        if (!hata) goruldu.add(`${tarih}|${v.ad}`);
        return { no: i + 2, hata, etk: hata ? null : {
          tarih, saat: v.saat || '', tur: v.tur, ad: v.ad, kim: v.kim || '', metin: v.aciklama || '', link: v.link || '', kontenjan, min, tanisma,
          satis: fiyat > 0 ? { fiyat, uye, satilan: 0 } : null,
        } };
      }) };
    };
    // Minimum kişi onayı: 24 saatten az kalan, kayıtlı + bilet + tanışma sayısı minimumun altındaki etkinlikler
    this.minOnayGorunum = () => {
      const st = this.state;
      const simdi = Date.now();
      const liste = (st.etkinlikler || []).filter((x) => {
        const key = `${x.tarih}|${x.ad}`;
        if (!x.min || st.etkDurum[key] || (st.minDevam || {})[key]) return false;
        const sa = (/^\s*(\d{1,2})[.:](\d{2})/.exec(x.saat || '') || [null, '10', '00']);
        const bas = Date.parse(`${x.tarih}T${sa[1].padStart(2, '0')}:${sa[2]}:00+03:00`);
        if (!(bas > simdi && bas - simdi <= 24 * 3600 * 1000)) return false;
        const k = st.kayitlar[key];
        const gelen = k ? k.kayitli.length + (x.satis ? x.satis.satilan : 0) + (k.tanisma || 0) : 0;
        return gelen < x.min;
      });
      // Panel sayfanın altında (etkinlik listesinden sonra) açılır: ekrana kaydırılır, yoksa düğme çalışmıyor gibi görünür
      const panel = (key, tur) => {
        this.setState({ sekme: 'etkinlikler', etkPanel: { key, mod: 'iptal' }, iptal: { tur, tarih: '', neden: 'Yeterli katılım yok', mesaj: '' }, iptalMesaj: '' });
        this.paneleKay();
      };
      return {
        minOnayVar: liste.length > 0,
        minOnaylar: liste.map((x) => {
          const key = `${x.tarih}|${x.ad}`;
          const k = st.kayitlar[key];
          const gelen = k ? k.kayitli.length + (x.satis ? x.satis.satilan : 0) + (k.tanisma || 0) : 0;
          return {
            ad: x.ad, zaman: `${x.tarih.split('-').reverse().join('.')} ${x.saat || ''}`.trim(), durum: `${gelen} kişi / minimum ${x.min}`,
            iptal: () => panel(key, 'iptal'), ertele: () => panel(key, 'ertele'),
            devam: () => this.setState((s) => ({ minDevam: { ...(s.minDevam || {}), [key]: true } })),
          };
        }),
      };
    };
    // Formlar: liste, düzenleyici (sorular), cevaplar. Canlıda yazma yonetim.js'teki FCFormKaydet / FCFormAcKapa ile
    this.formlarGorunum = () => {
      const st = this.state;
      const liste = st.formlar || [];
      const yeniSoru = () => ({ id: `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, metin: '', tur: 'kisa', secenekler: [], zorunlu: false });
      // Özel form gizli anahtarla açılır; numarayla (/form/?id=N) üyeler ulaşamaz
      const formLink = (f) => (f.ozel ? `${location.origin}/form/?k=${f.anahtar}` : `${location.origin}/form/?id=${f.id}`);
      const duz = st.fmDuz;
      const sDegis = (i, deg) => this.setState((s) => ({ fmDuz: { ...s.fmDuz, sorular: s.fmDuz.sorular.map((x, j) => (j === i ? { ...x, ...deg } : x)) }, fmHata: '' }));
      const acik = liste.find((f) => f.id === st.fmCevap);
      const PILL = (bg, fg) => `background:${bg};color:${fg};font-size:13px;font-weight:700;border-radius:999px;padding:5px 11px;display:inline-block`;
      const cevapYazi = (s, v) => (Array.isArray(v) ? v.join(', ') : v || '');
      return {
        fmYok: !liste.length && !duz, fmMesaj: st.fmMesaj || '', fmHata: st.fmHata || '',
        fmYeni: () => this.setState({ fmDuz: { id: null, baslik: '', aciklama: '', ozel: false, sorular: [yeniSoru()] }, fmHata: '', fmMesaj: '' }),
        fmDuzVar: !!duz, fmDuz: duz || { baslik: '', aciklama: '', ozel: false }, fmDuzBaslik: duz && duz.id ? 'Formu düzenle' : 'Yeni form',
        fmBaslikYaz: (e) => { const v = e.target.value; this.setState((s) => ({ fmDuz: { ...s.fmDuz, baslik: v }, fmHata: '' })); },
        fmAciklamaYaz: (e) => { const v = e.target.value; this.setState((s) => ({ fmDuz: { ...s.fmDuz, aciklama: v } })); },
        fmOzelDegis: (e) => { const v = !!e.target.checked; this.setState((s) => ({ fmDuz: { ...s.fmDuz, ozel: v } })); },
        fmSorular: duz ? duz.sorular.map((x, i) => ({
          ...x, etiket: `Soru ${i + 1}`, secimli: x.tur === 'tek' || x.tur === 'coklu', seceneklerYazi: (x.secenekler || []).join('\n'),
          metinYaz: (e) => sDegis(i, { metin: e.target.value }),
          turYaz: (e) => sDegis(i, { tur: e.target.value }),
          secenekYaz: (e) => sDegis(i, { secenekler: e.target.value.split('\n') }),
          zorunluDegis: () => sDegis(i, { zorunlu: !x.zorunlu }),
          sil: () => this.setState((s) => ({ fmDuz: { ...s.fmDuz, sorular: s.fmDuz.sorular.filter((_, j) => j !== i) } })),
        })) : [],
        fmSoruEkle: () => this.setState((s) => ({ fmDuz: { ...s.fmDuz, sorular: [...s.fmDuz.sorular, yeniSoru()] } })),
        fmVazgec: () => this.setState({ fmDuz: null, fmHata: '', fmOniz: false }),
        fmOnizAcik: !!(duz && st.fmOniz), fmOnizAc: () => this.setState({ fmOniz: true }), fmOnizKapat: () => this.setState({ fmOniz: false }),
        fmOniz: duz ? {
          baslik: duz.baslik.trim() || 'Başlıksız form', aciklama: duz.aciklama || '', aciklamaVar: !!String(duz.aciklama || '').trim(),
          sorular: duz.sorular.filter((x) => x.metin.trim()).map((x, i) => ({
            metin: x.metin.trim(), yildiz: x.zorunlu ? ' *' : '', kisa: x.tur === 'kisa', uzun: x.tur === 'uzun',
            secimli: x.tur === 'tek' || x.tur === 'coklu', girdi: x.tur === 'coklu' ? 'checkbox' : 'radio', ad: `oniz-${i}`,
            secenekler: [...new Set((x.secenekler || []).map((o) => o.trim()).filter(Boolean))],
          })),
        } : { baslik: '', aciklama: '', aciklamaVar: false, sorular: [] },
        fmKaydet: () => {
          const f = this.state.fmDuz;
          const sorular = f.sorular.map((x) => ({ id: x.id, metin: x.metin.trim(), tur: x.tur, zorunlu: !!x.zorunlu,
            ...(x.tur === 'tek' || x.tur === 'coklu' ? { secenekler: [...new Set((x.secenekler || []).map((o) => o.trim()).filter(Boolean))] } : {}) }));
          if (!f.baslik.trim()) return this.setState({ fmHata: 'Başlık yazın.' });
          if (!sorular.length) return this.setState({ fmHata: 'En az bir soru ekleyin.' });
          const bos = sorular.findIndex((x) => !x.metin);
          if (bos >= 0) return this.setState({ fmHata: `Soru ${bos + 1}: soru metnini yazın.` });
          const azSecenek = sorular.findIndex((x) => x.secenekler && x.secenekler.length < 2);
          if (azSecenek >= 0) return this.setState({ fmHata: `Soru ${azSecenek + 1}: en az iki seçenek yazın.` });
          const kayit = { id: f.id, baslik: f.baslik.trim(), aciklama: f.aciklama.trim(), ozel: !!f.ozel, sorular };
          const bitir = (d) => this.setState((s) => {
            const id = d.id;
            const eski = (s.formlar || []).find((x) => x.id === id);
            const yeni = { ...(eski || { acik: false, yanitlar: [] }), ...kayit, id, anahtar: d.anahtar || (eski && eski.anahtar) || '' };
            return { formlar: eski ? s.formlar.map((x) => (x.id === id ? yeni : x)) : [yeni, ...(s.formlar || [])], fmDuz: null, fmHata: '',
              fmMesaj: eski ? `“${kayit.baslik}” güncellendi.` : `“${kayit.baslik}” kaydedildi. ${kayit.ozel ? 'Açmak için “Aç”a basın, sonra bağlantıyı kişiye gönderin.' : 'Üyelere açmak için “Aç”a basın.'}` };
          });
          if (!window.FCFormKaydet) return bitir({ id: f.id || Date.now(), anahtar: 'deneme' });
          this.setState({ fmHata: 'Kaydediliyor…' });
          window.FCFormKaydet(kayit).then(bitir, (h) => this.setState({ fmHata: h.message }));
        },
        fmListe: liste.map((f) => ({
          baslik: f.baslik, durum: `${f.ozel ? 'Özel · ' : ''}${f.acik ? 'Açık' : 'Kapalı'}`, rozet: f.acik ? PILL('#111111', '#FFFFFF') : PILL('#E4E4E2', '#111111'),
          ozel: !!f.ozel, link: formLink(f), linkSec: (e) => e.target.select(),
          ozet: `${f.sorular.length} soru · ${f.yanitlar.length} cevap`,
          acKapaYazi: f.acik ? 'Kapat' : 'Aç',
          acKapa: () => {
            const yap = () => this.setState((s) => ({ formlar: s.formlar.map((x) => (x.id === f.id ? { ...x, acik: !f.acik } : x)),
              fmMesaj: f.acik ? `“${f.baslik}” kapandı; üyeler artık cevap veremez.`
                : f.ozel ? `“${f.baslik}” açıldı; panelde görünmez, yalnız bağlantıyı gönderdiğiniz kişi doldurur.` : `“${f.baslik}” açıldı; üye panelinde görünüyor.` }));
            if (!window.FCFormAcKapa) return yap();
            window.FCFormAcKapa(f.id, !f.acik).then(yap, (h) => this.setState({ fmMesaj: `Kaydedilemedi: ${h.message}` }));
          },
          duzenle: () => this.setState({ fmDuz: { id: f.id, baslik: f.baslik, aciklama: f.aciklama || '', ozel: !!f.ozel, sorular: f.sorular.map((x) => ({ ...x, secenekler: x.secenekler || [] })) }, fmHata: '', fmMesaj: '' }),
          cevaplar: () => this.setState({ fmCevap: f.id }),
          kopyalaYazi: st.fmKopya === f.id ? 'Kopyalandı ✓' : f.ozel ? 'Özel bağlantıyı kopyala' : 'Bağlantıyı kopyala',
          kopyala: () => {
            const u = formLink(f);
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(() => this.setState({ fmKopya: f.id }), () => this.setState({ fmMesaj: u }));
            else this.setState({ fmMesaj: u });
          },
        })),
        fmCevapVar: !!acik,
        fmCevapBaslik: acik ? `${acik.baslik} · ${acik.yanitlar.length} cevap` : '',
        fmCevapBaslar: acik ? ['Üye', 'Tarih', ...acik.sorular.map((s) => s.metin)] : [],
        fmCevapSatirlar: acik ? acik.yanitlar.map((y) => ({ hucreler: [y.ad, y.tarih, ...acik.sorular.map((s) => cevapYazi(s, y.cevaplar[s.id]))] })) : [],
        fmCevapKapat: () => this.setState({ fmCevap: null }),
        fmCsv: () => {
          if (!acik) return;
          const hucre = (x) => { let v = x == null ? '' : String(x); if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`; return /[;"\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
          const satirlar = [['Üye', 'Tarih', ...acik.sorular.map((s) => s.metin)], ...acik.yanitlar.map((y) => [y.ad, y.tarih, ...acik.sorular.map((s) => cevapYazi(s, y.cevaplar[s.id]))])];
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([`\uFEFF${satirlar.map((r) => r.map(hucre).join(';')).join('\r\n')}\r\n`], { type: 'text/csv;charset=utf-8' }));
          a.download = `forest-club-form-${acik.id}.csv`;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
        },
      };
    };
    // Muhasebe formu
    this.mAlan = {};
    Object.keys(this.MBOS).forEach((k) => {
      this.mAlan[k] = (e) => { const v = e.target.value; this.setState((s) => ({ mForm: { ...s.mForm, [k]: v }, mHata: '' })); };
    });
    // tarih değişince ay değişebilir; seçili etkinlik sıfırlanır
    this.mAlan.tarih = (e) => { const v = e.target.value; this.setState((s) => ({ mForm: { ...s.mForm, tarih: v, etk: '' }, mHata: '' })); };
    this.mAlan.belge = (e) => { const f = e.target.files && e.target.files[0]; this.setState((s) => ({ mForm: { ...s.mForm, belge: f ? f.name : '' } })); };
    this.mTurKategori = (tur) => (tur === 'gelir' ? 'Etkinlik katılım ücreti' : tur === 'gider' ? 'İkram' : '');
    this.mFormAc = (tur) => this.setState({ mFormAcik: true, mMesaj: '', mHata: '', mForm: { ...this.MBOS, tur, kategori: this.mTurKategori(tur) } });
    this.mKaydet = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      const f = this.state.mForm;
      const tutar = window.FCSayi(f.tutar) ?? NaN;
      if (!f.tarih) return this.setState({ mHata: 'Tarih seçin.' });
      if (!(tutar > 0)) return this.setState({ mHata: 'Tutarı yazın (örn. 1.250).' });
      if (f.tur === 'aktarim' && f.kasa === f.hedef) return this.setState({ mHata: 'Nereden ve nereye aynı kasa olamaz.' });
      if (f.tur !== 'aktarim' && !f.aciklama.trim()) return this.setState({ mHata: 'Kısa bir açıklama yazın.' });
      const envantere = f.tur === 'gider' && f.envantere;
      const eAdet = Number(f.eAdet);
      if (envantere && !f.eAd.trim()) return this.setState({ mHata: 'Envantere girecek ürünün adını yazın.' });
      if (envantere && !(eAdet > 0)) return this.setState({ mHata: 'Envantere girecek miktarı yazın.' });
      const aktarim = f.tur === 'aktarim';
      const kayit = {
        id: Date.now(), tarih: f.tarih, tur: f.tur, tutar, kasa: f.kasa, hedef: aktarim ? f.hedef : '',
        kategori: aktarim ? '' : f.kategori, etk: aktarim ? '' : f.etk, belge: aktarim ? '' : f.belge, otomatik: false,
        aciklama: f.aciklama.trim() || (f.hedef === 'nakit' ? 'Bankadan nakit çekildi' : 'Nakit bankaya yatırıldı'),
      };
      const ad = { gider: 'Gider', gelir: 'Gelir', aktarim: 'Aktarım' }[f.tur];
      // Envanter kalemi: satın alındı, ödenen tutar ve kasa bilgisiyle (gider zaten bu kayıtla yazıldı)
      const kalem = envantere ? {
        id: kayit.id + 1, ad: f.eAd.trim(), kategori: f.eKategori, adet: eAdet, birim: f.eBirim, giris: 'satin', tarih: f.tarih,
        konum: f.eKonum.trim(), not: f.aciklama.trim(), tutar, kasa: f.kasa, firma: '', karsilik: '', kaynak: '',
      } : null;
      this.setState((s) => ({
        hareketler: [...s.hareketler, kayit], envanter: kalem ? [...s.envanter, kalem] : s.envanter,
        mFormAcik: false, mForm: { ...this.MBOS }, mHata: '', mAy: f.tarih.slice(0, 7),
        mMesaj: `${ad} kaydedildi: ${tutar.toLocaleString('tr-TR')} TL.${kalem ? ` “${kalem.ad}” (${eAdet} ${f.eBirim}) envantere eklendi.` : ''}`,
      }));
    };
    // Envanter formu
    this.eAlan = {};
    Object.keys(this.EBOS).forEach((k) => {
      this.eAlan[k] = (e) => { const v = e.target.value; this.setState((s) => ({ eForm: { ...s.eForm, [k]: v }, eHata: '' })); };
    });
    this.eKaydet = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      const f = this.state.eForm;
      const adet = Number(f.adet);
      const tutar = window.FCSayi(f.tutar) || 0;
      if (!f.ad.trim()) return this.setState({ eHata: 'Ne olduğunu yazın.' });
      if (!(adet >= 0) || String(f.adet).trim() === '') return this.setState({ eHata: 'Miktarı yazın.' });
      if (f.giris === 'satin' && f.muhasebe && !(tutar > 0)) return this.setState({ eHata: 'Muhasebeye yazmak için ödenen tutarı girin.' });
      if (f.giris === 'firma' && !f.firma.trim()) return this.setState({ eHata: 'Firma adını yazın.' });
      if (f.giris === 'diger' && !f.kaynak.trim()) return this.setState({ eHata: 'Nereden ya da kimden geldiğini yazın.' });
      // Düzenleme: kalem yerinde güncellenir (muhasebeye yeni gider yazılmaz); kayıt olağan senkronla, adet fark olarak
      const duz = this.state.eDuz;
      if (duz != null) {
        const yeni = {
          ad: f.ad.trim(), kategori: f.kategori, adet, birim: f.birim, giris: f.giris, tarih: f.tarih || this.BUGUN,
          konum: f.konum.trim(), not: f.not.trim(), foto: f.foto && /^https:\/\//.test(f.foto) ? f.foto : '',
          tutar: f.giris === 'satin' ? tutar : 0, kasa: f.kasa,
          firma: f.giris === 'firma' ? f.firma.trim() : '', karsilik: f.giris === 'firma' ? f.karsilik.trim() : '',
          kaynak: f.giris === 'diger' ? f.kaynak.trim() : '',
        };
        return this.setState((s) => ({
          envanter: s.envanter.map((x) => (x.id === duz ? { ...x, ...yeni } : x)),
          eFormAcik: false, eDuz: null, eForm: { ...this.EBOS }, eHata: '', eMesaj: `“${yeni.ad}” güncellendi.`,
        }));
      }
      const id = Date.now();
      const kalem = {
        id, ad: f.ad.trim(), kategori: f.kategori, adet, birim: f.birim, giris: f.giris, tarih: f.tarih || this.BUGUN,
        konum: f.konum.trim(), not: f.not.trim(), foto: f.foto && /^https:\/\//.test(f.foto) ? f.foto : '',
        tutar: f.giris === 'satin' ? tutar : 0, kasa: f.kasa,
        firma: f.giris === 'firma' ? f.firma.trim() : '', karsilik: f.giris === 'firma' ? f.karsilik.trim() : '',
        kaynak: f.giris === 'diger' ? f.kaynak.trim() : '',
      };
      const giderYaz = f.giris === 'satin' && f.muhasebe && tutar > 0;
      this.setState((s) => ({
        envanter: [...s.envanter, kalem],
        hareketler: giderYaz ? [...s.hareketler, {
          id: id + 1, tarih: kalem.tarih, tur: 'gider', tutar, kasa: f.kasa, hedef: '', kategori: 'Malzeme', etk: '',
          aciklama: `${kalem.ad} (${adet} ${f.birim})`, belge: '', otomatik: true,
        }] : s.hareketler,
        eFormAcik: false, eForm: { ...this.EBOS }, eHata: '',
        eMesaj: `“${kalem.ad}” envantere eklendi.${giderYaz ? ` ${tutar.toLocaleString('tr-TR')} TL muhasebeye gider olarak yazıldı.` : ''}`,
      }));
    };
  }
  // Beni hatırla: bu tarayıcıda oturum açık kalır (tarayıcı depolaması kapalıysa sessizce çalışmaz)
  componentDidMount() {
    // Deneme sitesi: oturum Supabase'de tutulur (Beni hatırla kapalıysa tarayıcı kapanınca biter)
  }
  componentWillUnmount() { this.kameraKapat(); }
  // İndirim kodları bölümü (Etkinlikler sekmesi)
  indirimKodlari() {
    if (this.state.kodlar === null && window.FCIndirim && !this.kodYukleniyor) {
      this.kodYukleniyor = true;
      window.FCIndirim.liste().then((l) => this.setState({ kodlar: l }), (h) => this.setState({ kodlar: [], kodMesaj2: h.message }));
    }
    const f = this.state.kodForm;
    const alan = (a) => (e) => { const v = a === 'kod' ? e.target.value.toUpperCase().replace(/\s/g, '') : e.target.value; this.setState((s) => ({ kodForm: { ...s.kodForm, [a]: v }, kodMesaj2: '' })); };
    const tarih = (t) => (t ? t.split('-').reverse().join('.') : '');
    return {
      kodForm: f, kodMesaj2: this.state.kodMesaj2,
      kodAlan: { kod: alan('kod'), tur: alan('tur'), deger: alan('deger'), son_tarih: alan('son_tarih'), sinir: alan('sinir'), aciklama: alan('aciklama') },
      kodDegerEtiket: f.tur === 'yuzde' ? 'İndirim (%)' : 'İndirim (TL)',
      kodlarYok: !(this.state.kodlar || []).length,
      kodListe: (this.state.kodlar || []).map((k) => {
        const bitti = (k.son_tarih && k.son_tarih < this.BUGUN) || (k.sinir && k.kullanilan >= k.sinir);
        return {
          kod: k.kod,
          ozet: `${k.tur === 'yuzde' ? `%${Number(k.deger)}` : `${Number(k.deger).toLocaleString('tr-TR')} TL`} · ${k.kullanilan}${k.sinir ? `/${k.sinir}` : ''} kullanıldı${k.son_tarih ? ` · son gün ${tarih(k.son_tarih)}` : ''}${k.aciklama ? ` · ${k.aciklama}` : ''}`,
          durum: !k.aktif ? 'Kapalı' : bitti ? 'Bitti' : 'Geçerli',
          dugme: k.aktif ? 'Kapat' : 'Aç',
          degis: () => {
            const yeni = !k.aktif;
            const yaz = (a) => this.setState((s) => ({ kodlar: s.kodlar.map((x) => (x.kod === k.kod ? { ...x, aktif: a } : x)) }));
            yaz(yeni);
            if (window.FCIndirim) window.FCIndirim.aktif(k.kod, yeni).catch((h) => { yaz(!yeni); this.setState({ kodMesaj2: h.message }); });
          },
        };
      }),
      kodEkle: () => {
        const kod = f.kod.trim().toUpperCase();
        const deger = window.FCSayi(f.deger) ?? NaN;
        if (!/^[A-Z0-9-]{3,30}$/.test(kod)) return this.setState({ kodMesaj2: 'Kod 3–30 karakter olmalı: harf (Türkçe karakter yok), rakam ya da tire.' });
        if (!(deger > 0) || (f.tur === 'yuzde' && deger >= 100)) return this.setState({ kodMesaj2: f.tur === 'yuzde' ? 'Yüzde 1 ile 99 arasında olmalı.' : 'İndirim tutarını yazın.' });
        const yeni = { kod, tur: f.tur, deger, son_tarih: f.son_tarih || null, sinir: f.sinir ? Math.max(1, parseInt(f.sinir, 10)) : null, aciklama: f.aciklama.trim() || null };
        const bitir = (k) => this.setState((s) => ({ kodlar: [{ kullanilan: 0, aktif: true, ...k }, ...(s.kodlar || [])], kodForm: { kod: '', tur: f.tur, deger: '', son_tarih: '', sinir: '', aciklama: '' }, kodMesaj2: `${kod} eklendi ✓` }));
        if (!window.FCIndirim) return bitir(yeni);
        this.setState({ kodMesaj2: 'Kaydediliyor…' });
        window.FCIndirim.ekle(yeni).then(bitir, (h) => this.setState({ kodMesaj2: h.message }));
      },
    };
  }
  // Ürünler sekmesi: ürün ekle / düzenle / satışa aç-kapat, siparişler (etkinliğe göre); etkinlik formunda ürün seçimi
  urunlerGorunum() {
    const st = this.state;
    const f = st.urunForm;
    const tl = (n) => `${Math.round(Number(n)).toLocaleString('tr-TR')} TL`;
    const alan = (a) => (e) => { const v = e.target.value; this.setState((s) => ({ urunForm: { ...s.urunForm, [a]: v }, urunMesaj: '' })); };
    const yaz = (u) => this.setState((s) => ({ urunler: s.urunler.some((x) => x.id === u.id) ? s.urunler.map((x) => (x.id === u.id ? u : x)) : [...s.urunler, u] }));
    const FC = window.FC;
    const zaman = (t) => new Date(t).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const pill = (bg, fg) => `background:${bg};color:${fg};font-size:12px;font-weight:700;border-radius:999px;padding:3px 9px;display:inline-block`;
    const YOL = { nakit: 'Standda nakit', pos: 'Standda POS', havale: 'Havale · dekont', kart: 'Kart · Shopier' };
    // Yöneticinin göreceği siparişler: nakit / POS hemen, havale dekontla, kart ödemeyle (ödenmemiş kart, dekontsuz havale yok)
    const siparisler = (FC ? FC.urunSiparisleri || [] : []).filter((x) => x.yuklendi || x.durum !== 'bekliyor');
    const gruplar = new Map();
    siparisler.forEach((x) => { if (!gruplar.has(x.etkinlik_id)) gruplar.set(x.etkinlik_id, []); gruplar.get(x.etkinlik_id).push(x); });
    // Seçki siparişlerinin etkinliği yok (etkinlik_id boş): ayrı grup, en üstte
    const etkBilgi = (id) => (id == null ? { ad: 'Seçki · teslim bir sonraki buluşmada', tarih: '', secki: true }
      : (FC && FC.etkinlikAd.get(id)) || { ad: 'Etkinlik', tarih: '' });
    const urunSipGruplar = [...gruplar.entries()].sort((a, b) => (b[0] == null) - (a[0] == null) || etkBilgi(b[0]).tarih.localeCompare(etkBilgi(a[0]).tarih)).map(([id, xs]) => {
      const e = etkBilgi(id);
      const bekleyen = xs.filter((x) => x.durum === 'bekliyor').length;
      const odenen = xs.filter((x) => x.durum === 'onaylandi').reduce((t, x) => t + Number(x.tutar), 0);
      return {
        baslik: `${e.ad}${e.tarih ? ` (${e.tarih.split('-').reverse().join('.')})` : ''}`,
        ozet: `${bekleyen} bekliyor · ödenen ${tl(odenen)}`,
        satirlar: [...xs].sort((a, b) => (b.durum === 'bekliyor') - (a.durum === 'bekliyor')).map((x) => ({
          kod: `U-${x.id}`, ad: x.ad, iletisim: `${x.tel} · ${x.eposta}`, tarih: zaman(x.created_at), tutar: tl(x.tutar),
          kalemler: (x.kalemler || []).map((k) => `${k.adet} × ${k.ad}`).join(', '), yol: YOL[x.odeme_yolu] || x.odeme_yolu,
          durum: x.durum === 'onaylandi' ? 'Ödendi' : x.durum === 'reddedildi' ? 'Reddedildi' : 'Bekliyor',
          rozet: x.durum === 'onaylandi' ? pill('#111111', '#FFFFFF') : x.durum === 'reddedildi' ? pill('#F3DCD5', '#82301F') : pill('#F6C945', '#111111'),
          bekliyor: x.durum === 'bekliyor', dekontVar: x.odeme_yolu === 'havale' && !!x.dosya,
          onayYazi: x.odeme_yolu === 'havale' ? 'Onayla' : 'Ödendi',
          ac: () => window.FCUrun && window.FCUrun.dekontAc(x.dosya),
          onayla: () => window.FCUrun && window.FCUrun.karar(x, true), reddet: () => window.FCUrun && window.FCUrun.karar(x, false),
        })),
      };
    });
    const secili = st.etkUrun || [];
    return {
      urunForm: f, urunMesaj: st.urunMesaj, urunAlan: { ad: alan('ad'), fiyat: alan('fiyat'), aciklama: alan('aciklama'), secen: alan('secen') },
      urunFotoVar: !!f.foto, urunDuzenlemede: !!st.urunDuz,
      urunFormBaslik: st.urunDuz ? 'Ürünü düzenle' : 'Yeni ürün', urunDugme: st.urunDuz ? 'Ürünü kaydet' : 'Ürünü ekle',
      urunFotoSec: (ev) => {
        const dosya = ev.target.files && ev.target.files[0];
        if (!dosya) return;
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(dosya.type)) return this.setState({ urunMesaj: 'Fotoğraf JPG, PNG ya da WEBP olmalı.' });
        if (dosya.size > 5 * 1024 * 1024) return this.setState({ urunMesaj: 'Fotoğraf 5 MB\'tan büyük.' });
        if (!window.FCAfisYukle) return this.setState((s) => ({ urunForm: { ...s.urunForm, foto: URL.createObjectURL(dosya) } }));
        this.setState({ urunMesaj: 'Yükleniyor…' });
        window.FCAfisYukle(dosya).then((url) => this.setState((s) => ({ urunForm: { ...s.urunForm, foto: url }, urunMesaj: 'Fotoğraf yüklendi ✓' })),
          (h) => this.setState({ urunMesaj: `Yüklenemedi: ${h.message}` }));
      },
      urunFotoKaldir: () => this.setState((s) => ({ urunForm: { ...s.urunForm, foto: '' } })),
      urunVazgec: () => this.setState({ urunDuz: null, urunForm: { ...BOS_URUN }, urunMesaj: '' }),
      urunSeckiDegis: () => this.setState((s) => ({ urunForm: { ...s.urunForm, secki: !s.urunForm.secki }, urunMesaj: '' })),
      urunKaydet: () => {
        const ad = f.ad.trim();
        const fiyat = window.FCSayi(f.fiyat) ?? NaN;
        if (!ad) return this.setState({ urunMesaj: 'Ürün adını yazın.' });
        if (!(fiyat > 0)) return this.setState({ urunMesaj: 'Fiyatı yazın.' });
        const satir = { ad, fiyat, foto: f.foto && /^https:\/\//.test(f.foto) ? f.foto : null, aciklama: (f.aciklama || '').trim().slice(0, 400) || null, secki: !!f.secki, secen: (f.secen || '').trim().slice(0, 80) || null };
        const bitir = (u) => { yaz(u); this.setState({ urunDuz: null, urunForm: { ...BOS_URUN }, urunMesaj: `${ad} ${st.urunDuz ? 'kaydedildi' : 'eklendi'} ✓` }); };
        if (!window.FCUrun) return bitir({ id: st.urunDuz || Date.now(), aktif: true, ...satir });
        this.setState({ urunMesaj: 'Kaydediliyor…' });
        window.FCUrun.kaydet(st.urunDuz, st.urunDuz ? satir : { ...satir, aktif: true }).then(bitir, (h) => this.setState({ urunMesaj: h.message }));
      },
      urunYok: !st.urunler.length,
      urunListe: st.urunler.map((u) => {
        // Stok = envanterdeki kalemin adedi; bekleyen = onay bekleyen siparişlerdeki adet (satılınca stoktan düşer)
        const kalem = (st.envanter || []).find((x) => x.id === u.envanter_id);
        const stok = kalem ? kalem.adet : 0;
        const bekleyen = siparisler.filter((x) => x.durum === 'bekliyor')
          .reduce((t, x) => t + (x.kalemler || []).filter((k) => k.urun_id === u.id).reduce((a, k) => a + Number(k.adet), 0), 0);
        const girilen = (st.urunStok || {})[u.id] || '';
        const maliyet = (st.urunMaliyet || {})[u.id] || '';
        const kasaSec = (st.urunKasa || {})[u.id] || 'banka';
        return {
        stokYazi: `Stok: ${stok}${bekleyen ? ` · ${bekleyen} bekleyen siparişte` : ''}`, stokBitti: stok - bekleyen <= 0,
        stokGirilen: girilen, stokEtiket: `${u.ad} için eklenecek stok`,
        stokYaz: (e) => { const v = e.target.value; this.setState((s) => ({ urunStok: { ...(s.urunStok || {}), [u.id]: v }, urunMesaj: '' })); },
        maliyetGirilen: maliyet, maliyetEtiket: `${u.ad} stok maliyeti (TL)`, kasaEtiket: `${u.ad} maliyeti hangi kasadan`,
        kasaNakit: kasaSec === 'nakit', kasaBanka: kasaSec === 'banka',
        maliyetYaz: (e) => { const v = e.target.value; this.setState((s) => ({ urunMaliyet: { ...(s.urunMaliyet || {}), [u.id]: v }, urunMesaj: '' })); },
        kasaYaz: (e) => { const v = e.target.value; this.setState((s) => ({ urunKasa: { ...(s.urunKasa || {}), [u.id]: v } })); },
        stokEkle: () => {
          const n = Number(String(girilen).trim());
          if (!(n > 0) || !Number.isInteger(n)) return this.setState({ urunMesaj: `${u.ad}: eklenecek adedi tam sayı olarak yazın.` });
          const tutar = String(maliyet).trim() ? window.FCSayi(maliyet) : null;
          if (String(maliyet).trim() && !(tutar >= 0)) return this.setState({ urunMesaj: `${u.ad}: maliyeti sayı olarak yazın (boş bırakılabilir).` });
          if (!window.FCUrun) return this.setState({ urunMesaj: `${u.ad}: ${n} adet eklendi ✓` });
          this.setState({ urunMesaj: 'Stok ekleniyor…' });
          window.FCUrun.stokEkle(u.id, n, tutar || null, kasaSec).then(() => this.setState((s) => ({ urunStok: { ...(s.urunStok || {}), [u.id]: '' } })),
            (h) => this.setState({ urunMesaj: h.message }));
        },
        ad: u.ad, fiyatYazi: tl(u.fiyat), foto: u.foto || '', fotoVar: !!u.foto,
        durum: u.aktif ? 'Satışta' : 'Kapalı', dugme: u.aktif ? 'Satışa kapat' : 'Satışa aç',
        secki: !!u.secki,
        duzenle: () => this.setState({ urunDuz: u.id, urunForm: { ad: u.ad, fiyat: String(Number(u.fiyat)), foto: u.foto || '', aciklama: u.aciklama || '', secki: !!u.secki, secen: u.secen || '' }, urunMesaj: '' }),
        degis: () => {
          const yeni = { ...u, aktif: !u.aktif };
          yaz(yeni);
          if (window.FCUrun) window.FCUrun.kaydet(u.id, { aktif: yeni.aktif }).catch((h) => { yaz(u); this.setState({ urunMesaj: h.message }); });
        },
        };
      }),
      urunSipGruplar, urunSipYok: !urunSipGruplar.length,
      // Etkinlik düzenleme: aktif ürünler ve bu etkinliğe zaten bağlı olanlar
      etkUrunVar: !!st.duzKey && st.urunler.some((u) => u.aktif || secili.includes(u.id)),
      etkUrunSecim: st.urunler.filter((u) => u.aktif || secili.includes(u.id)).map((u) => ({
        ad: `${u.ad} · ${tl(u.fiyat)}${u.aktif ? '' : ' (satışa kapalı)'}`, secili: secili.includes(u.id),
        degis: () => this.setState((s) => ({ etkUrun: s.etkUrun.includes(u.id) ? s.etkUrun.filter((x) => x !== u.id) : [...s.etkUrun, u.id] })),
      })),
    };
  }
  // Açık / kapalı ayar: ekranda hemen değişir, kaydedilemezse geri alınır
  ayarDegis(alan, anahtar, etiket) {
    const yeni = !this.state[alan];
    this.setState({ [alan]: yeni });
    if (!window.FCAyarKaydet) return;
    window.FCAyarKaydet(anahtar, yeni).then(() => window.FC_ORTAK.bildir(`${etiket} ${yeni ? 'açık' : 'kapalı'} ✓`),
      (h) => { this.setState({ [alan]: !yeni }); window.FC_ORTAK.bildir(h.message, true); });
  }
  // Etkinlik paneli (katılımcılar / iptal) listenin altında açılır: ekrana kaydırılır (uzun listede görünmüyordu)
  paneleKay() {
    setTimeout(() => { const p = document.getElementById('etk-panel'); if (p) scrollTo({ top: p.getBoundingClientRect().top + scrollY - 12, left: 0, behavior: 'smooth' }); }, 60);
  }
  // Üye profili: açılır ve ekrana kaydırılır (telefonda profil tablonun üstünde kalıyordu)
  profilAc(id) {
    this.setState({ profilSecili: id });
    setTimeout(() => { const p = document.querySelector('section[aria-label="Üye profili"]'); if (p) scrollTo({ top: p.getBoundingClientRect().top + scrollY - 12, left: 0, behavior: 'smooth' }); }, 50);  // yalnız dikey
  }
  // Aylık duyuru (ayarlar.aylik_duyuru): sitedeki sarı rozet ve etkinlik şeridi
  aylikGorunum() {
    const a = this.state.aylik || {};
    const ay = (m) => String(m || '').replace(/\{ay\}/g, a.ay || '');
    const degis = (alan, v) => this.setState((s) => ({ aylik: { ...s.aylik, [alan]: v }, aylikMesaj: '' }));
    const formlar = window.FC ? (window.FC.formlar || []) : [{ id: 1, baslik: 'Kasım ayı önerileri', acik: true }];
    return {
      aylikV: a, aylikAylar: (window.FC_AYLIK && window.FC_AYLIK.aylar) || [],
      aylikAcik: !!this.state.aylikAcik, aylikAcikYazi: this.state.aylikAcik ? 'true' : 'false', aylikDugme: this.state.aylikAcik ? 'Kapat' : 'Düzenle',
      aylikAcDegis: () => this.setState((s) => ({ aylikAcik: !s.aylikAcik, aylikMesaj: '' })),
      aylikOzet: a.goster === false ? 'Sitede gösterilmiyor.'
        : `“${[ay(a.ust), ay(a.ana)].filter(Boolean).join(' · ')}” · tıklayınca: ${({ cagri: 'Açık Çağrı formu', form: 'üye formu', resim: 'resim', yok: 'hiçbir şey' })[a.tur] || '—'}`,
      aylikRenkler: ((window.FC_AYLIK && window.FC_AYLIK.renkler) || []).map((r) => ({
        ad: r.ad, secili: (a.renk || 'sari') === r.id ? 'true' : 'false', sec: () => degis('renk', r.id),
        stil: `width:36px;height:36px;border-radius:50%;background:${r.kod};border:${(a.renk || 'sari') === r.id ? '3px solid #111111;box-shadow:2px 2px 0 #111111' : '2px solid #BDBDBD'};cursor:pointer;padding:0`,
      })),
      aylikOnStil: `background:${window.FC_AYLIK ? window.FC_AYLIK.renkKodu(a.renk) : '#F6C945'}`,
      aylikAlan: Object.fromEntries(['ay', 'ust', 'ana', 'alt', 'tur', 'formId'].map((k) => [k, (e) => degis(k, e.target.value)])),
      aylikGosterDegis: () => degis('goster', a.goster === false),
      aylikFormda: a.tur === 'form', aylikResimli: a.tur === 'cagri', aylikListeli: a.tur === 'resim',
      ...(() => {
        // Resim listesi (resimler); eski kayıtlarda tek "resim" listenin ilk elemanı sayılır
        const liste = Array.isArray(a.resimler) && a.resimler.length ? a.resimler : (a.resim ? [a.resim] : []);
        const yaz = (l) => this.setState((s) => ({ aylik: { ...s.aylik, resimler: l, resim: l[0] || '' }, aylikMesaj: '' }));
        const tasi = (i, j) => { const l = [...liste]; [l[i], l[j]] = [l[j], l[i]]; yaz(l); };
        return {
          aylikListe: liste.map((url, i) => ({ url, no: i + 1, alt: `${i + 1}. resim`, ilk: i === 0 ? 'true' : 'false', son: i === liste.length - 1 ? 'true' : 'false',
            geriAd: `${i + 1}. resmi öne al`, ileriAd: `${i + 1}. resmi geriye al`, silAd: `${i + 1}. resmi kaldır`,
            geri: () => { if (i > 0) tasi(i, i - 1); }, ileri: () => { if (i < liste.length - 1) tasi(i, i + 1); }, sil: () => yaz(liste.filter((_, k) => k !== i)) })),
          aylikResimlerSec: (e) => {
            // Dosya adına göre sıralanır (telefonda seçim sırası güvenilir değil); sonra oklarla düzeltilir
            const dosyalar = [...(e.target.files || [])].sort((x, y) => x.name.localeCompare(y.name, 'tr', { numeric: true }));
            e.target.value = '';
            if (!dosyalar.length) return;
            if (liste.length + dosyalar.length > 10) return this.setState({ aylikMesaj: 'En çok 10 resim eklenebilir.' });
            if (!window.FCAfisYukle) return yaz([...liste, ...dosyalar.map((d) => URL.createObjectURL(d))]);
            this.setState({ aylikYukleniyor: true });
            dosyalar.reduce((p, d) => p.then((acc) => window.FCAfisYukle(d).then((u) => [...acc, u])), Promise.resolve([]))
              .then((yeni) => this.setState((s) => {
                const eski = Array.isArray(s.aylik.resimler) && s.aylik.resimler.length ? s.aylik.resimler : (s.aylik.resim ? [s.aylik.resim] : []);
                const l = [...eski, ...yeni];
                return { aylik: { ...s.aylik, resimler: l, resim: l[0] || '' }, aylikYukleniyor: false, aylikMesaj: `${yeni.length} resim yüklendi; Kaydet'e bas.` };
              }), (h) => this.setState({ aylikYukleniyor: false, aylikMesaj: h.message }));
          },
        };
      })(),
      aylikFormlar: formlar.filter((f) => !f.ozel).map((f) => ({ id: String(f.id), ad: `${f.baslik}${f.acik ? '' : ' (kapalı)'}` })),
      aylikResimYazi: this.state.aylikYukleniyor ? 'Yükleniyor…' : a.tur === 'resim' ? 'Resim ekle' : a.resim ? 'Resmi değiştir' : 'Resim yükle',
      aylikResimNot: a.tur === 'cagri' ? 'Açık Çağrı penceresinde hazır afiş yerine bu resim çıkar (isteğe bağlı).' : 'Rozete tıklayınca tam ekran açılır.',
      aylikResimSec: (e) => {
        const dosya = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!dosya) return;
        if (!window.FCAfisYukle) return degis('resim', URL.createObjectURL(dosya));
        this.setState({ aylikYukleniyor: true });
        window.FCAfisYukle(dosya).then((url) => this.setState((s) => ({ aylik: { ...s.aylik, resim: url }, aylikYukleniyor: false, aylikMesaj: 'Resim yüklendi; Kaydet\'e bas.' })),
          (h) => this.setState({ aylikYukleniyor: false, aylikMesaj: h.message }));
      },
      aylikResimSil: () => degis('resim', ''),
      aylikOnUst: ay(a.ust), aylikOnAna: ay(a.ana), aylikOnAlt: ay(a.alt), aylikMesaj: this.state.aylikMesaj,
      aylikKaydet: () => {
        if (a.tur === 'form' && !a.formId) return this.setState({ aylikMesaj: 'Bir form seç.' });
        if (a.tur === 'resim' && !a.resim && !(Array.isArray(a.resimler) && a.resimler.length)) return this.setState({ aylikMesaj: 'En az bir resim yükle.' });
        const resimler = a.tur === 'resim' ? (Array.isArray(a.resimler) && a.resimler.length ? a.resimler : (a.resim ? [a.resim] : [])) : [];
        const deger = { goster: a.goster !== false, ay: a.ay, ust: String(a.ust || '').trim(), ana: String(a.ana || '').trim(), alt: String(a.alt || '').trim(), tur: a.tur, formId: a.formId || '', resim: a.tur === 'resim' ? (resimler[0] || '') : (a.resim || ''), resimler, renk: a.renk || 'sari',
          // Haftalık mail afişleri (haftalik/haftalik_ay) panelde düzenlenmez; kaydedince silinmesin
          ...(Array.isArray(a.haftalik) ? { haftalik: a.haftalik, haftalik_ay: a.haftalik_ay || '' } : {}) };
        if (!window.FCAyarKaydet) return this.setState({ aylikMesaj: 'Önizleme: kaydedildi.' });
        window.FCAyarKaydet('aylik_duyuru', deger).then(() => this.setState({ aylikMesaj: 'Kaydedildi ✓ Sitede bir sonraki açılışta görünür.' }),
          (h) => this.setState({ aylikMesaj: h.message }));
      },
    };
  }
  // Sitenin en üstündeki duyuru (ayarlar.site_duyurusu = {metin, bitis}); boş metin kaldırır. bitis günü bitince
  // sitede kendiliğinden kaybolur (müşteri isteği 02.11.2026: iptal duyurusu ertesi güne kalmasın); elle yazılanınki bugün
  duyuruYaz(metin, bitis) {
    if (metin.length > 300) return this.setState({ duyuruMesaj: 'Duyuru en çok 300 karakter olabilir.' });
    const tamam = metin ? 'Yayında ✓ Sitenin en üstünde görünüyor.' : 'Duyuru kaldırıldı ✓';
    if (!window.FCAyarKaydet) return this.setState({ siteDuyurusu: metin, duyuruMesaj: `Önizleme: ${tamam}` });
    this.setState({ duyuruMesaj: 'Kaydediliyor…' });
    return window.FCAyarKaydet('site_duyurusu', metin ? { metin, bitis: bitis || this.BUGUN } : '').then(() => this.setState({ siteDuyurusu: metin, duyuruMesaj: tamam }),
      (h) => this.setState({ duyuruMesaj: h.message }));
  }
  // Üyelere duyuru maili (İletişim): hedef → konu + metin → "Gönder…" kaç kişiye gideceğini gösterir → onay
  uyeDuyurusu() {
    const s = this.state;
    const hedef = s.udHedef || 'aktif';
    const AD = { aktif: 'Aktif üyeler', pasif: 'Süresi dolmuş üyeler', hepsi: 'Hepsi' };
    const yaz = (alan) => (e) => this.setState({ [alan]: e.target.value, udOnay: null, udMesaj: '', udOniz: null });
    const kontrol = () => {
      if ((s.udKonu || '').trim().length < 3) { this.setState({ udMesaj: 'Konuyu yaz.' }); return false; }
      if ((s.udMetin || '').trim().length < 10) { this.setState({ udMesaj: 'Metni yaz.' }); return false; }
      return true;
    };
    const etkNo = s.udEtkinlik ? Number(s.udEtkinlik) : null;
    // Aylık rozetin afişleri (Site › Aylık rozet): varsayılan açık
    const afis = s.udAfis !== false;
    // Kayıtlı etkinlikler: yaklaşanlar önce (yakından uzağa), sonra geçmişler (yeniden eskiye)
    const tYaz = (t) => t.split('-').reverse().join('.');
    const etk = (s.etkinlikler || []).filter((e) => e.id);
    const yak = etk.filter((e) => e.tarih >= this.BUGUN).sort((a, b) => a.tarih.localeCompare(b.tarih));
    const gec = etk.filter((e) => e.tarih < this.BUGUN).sort((a, b) => b.tarih.localeCompare(a.tarih));
    const secili = etk.find((e) => String(e.id) === String(s.udEtkinlik || ''));
    return {
      udEtkinlikler: [...yak.map((e) => ({ id: String(e.id), ad: `${tYaz(e.tarih)} · ${e.ad}` })), ...gec.map((e) => ({ id: String(e.id), ad: `${tYaz(e.tarih)} · ${e.ad} (geçti)` }))],
      udEtkinlik: s.udEtkinlik || '',
      udEtkinlikSec: (e) => this.setState({ udEtkinlik: e.target.value, udOnay: null, udMesaj: '', udOniz: null }),
      udAfis: afis, udAfisSec: (e) => this.setState({ udAfis: e.target.checked, udOnay: null, udMesaj: '', udOniz: null }),
      udAfisNot: (() => { const a = s.aylik || {}; const n = a.tur === 'resim' ? (Array.isArray(a.resimler) && a.resimler.length ? a.resimler.length : (a.resim ? 1 : 0)) : 0;
        return n ? `${a.ay || 'Bu ay'} · ${n} afiş` : 'aylık rozette afiş yok'; })(),
      udOnizAfis: !s.udOniz ? '' : !afis ? 'Afiş eklenmeyecek.' : s.udOniz.afis ? `Altına ${s.udOniz.afis} afiş eklenecek (sırayla).` : 'Aylık rozette afiş yok: mail afişsiz gider.',
      udOnizVar: !!s.udOniz, udOnizKonu: s.udOniz ? s.udOniz.konu : '', udOnizMetin: s.udOniz ? s.udOniz.metin : '',
      udOnizle: () => {
        if (!kontrol()) return;
        if (!window.FCUyeDuyurusu) return this.setState({ udMesaj: '', udOniz: { konu: s.udKonu.trim(), metin: `Merhaba Ayşe,\n\n${s.udMetin.trim()}\n\nForest Club Urla` } });
        this.setState({ udMesaj: 'Önizleme hazırlanıyor…' });
        window.FCUyeDuyurusu.onizle(s.udKonu.trim(), s.udMetin.trim(), etkNo, afis).then((r) => this.setState({ udMesaj: '', udOniz: r }), (h) => this.setState({ udMesaj: h.message }));
      },
      udDeneme: () => {
        if (!kontrol()) return;
        if (!window.FCUyeDuyurusu) return this.setState({ udMesaj: 'Önizleme: deneme maili sana gönderildi ✓' });
        this.setState({ udMesaj: 'Deneme gönderiliyor…' });
        window.FCUyeDuyurusu.deneme(s.udKonu.trim(), s.udMetin.trim(), etkNo, afis)
          .then((ep) => this.setState({ udMesaj: `Deneme maili yalnız ${ep} adresine gönderildi ✓ Birkaç dakika içinde gelir; üyelere bir şey gitmedi.` }), (h) => this.setState({ udMesaj: h.message }));
      },
      udEtkinlikNot: !secili ? 'Seçersen mailin sonuna etkinliğin bilgileri sistemden eklenir.'
        : secili.tarih >= this.BUGUN ? 'Mailin sonuna tarih, saat, üye fiyatı ve "Yerini ayır" bağlantısı eklenir.'
        : 'Geçmiş etkinlik: mailin sonuna yalnız adı ve tarihi eklenir (ör. teşekkür maili).',
      udHedefler: Object.keys(AD).map((k) => ({ ad: AD[k], secili: k === hedef ? 'true' : 'false', sinif: k === hedef ? 'fc-sekme fc-sekme-aktif' : 'fc-sekme',
        sec: () => this.setState({ udHedef: k, udOnay: null, udMesaj: '' }) })),
      udKonu: s.udKonu || '', udMetin: s.udMetin || '', udKonuYaz: yaz('udKonu'), udMetinYaz: yaz('udMetin'),
      udMesaj: s.udMesaj || '', udMesajVar: !!s.udMesaj, udOnayVar: s.udOnay != null, udOnayYok: s.udOnay == null,
      udOnayYazi: `Evet, ${s.udOnay || 0} kişiye gönder`,
      udVazgec: () => this.setState({ udOnay: null, udMesaj: '' }),
      udHazirla: () => {
        const konu = (s.udKonu || '').trim(); const metin = (s.udMetin || '').trim();
        if (konu.length < 3) return this.setState({ udMesaj: 'Konuyu yaz.' });
        if (metin.length < 10) return this.setState({ udMesaj: 'Metni yaz.' });
        if (!window.FCUyeDuyurusu) return this.setState({ udOnay: 12, udMesaj: `Önizleme: ${AD[hedef]} · 12 kişiye gidecek.` });
        this.setState({ udMesaj: 'Sayılıyor…' });
        window.FCUyeDuyurusu.sayi(hedef).then((n) => this.setState(n ? { udOnay: n, udMesaj: `${AD[hedef]}: ${n} kişiye gidecek. Emin misin?` } : { udMesaj: 'Bu grupta mail gidecek üye yok.' }),
          (h) => this.setState({ udMesaj: h.message }));
      },
      udGonder: () => {
        if (!window.FCUyeDuyurusu) return this.setState({ udOnay: null, udMesaj: 'Önizleme: gönderildi ✓', udKonu: '', udMetin: '' });
        this.setState({ udMesaj: 'Gönderiliyor…' });
        window.FCUyeDuyurusu.gonder(hedef, s.udKonu.trim(), s.udMetin.trim(), s.udEtkinlik ? Number(s.udEtkinlik) : null, afis)
          .then((r) => this.setState({ udOnay: null, udOniz: null, udKonu: '', udMetin: '', udEtkinlik: '', udMesaj: `${r.alici} kişiye kuyruğa eklendi ✓ Mailler birkaç dakika içinde gider.` }),
            (h) => this.setState({ udOnay: null, udMesaj: h.message }));
      },
    };
  }
  // Katılımcı telefonu: yazı + dokununca arama bağlantısı (kullanıcı isteği 12.12.2026)
  telAlan(tel) {
    const rakam = String(tel || '').replace(/\D/g, '');
    if (!rakam) return { tel: '', telLink: null };
    const yerel = rakam.length === 10 ? `0${rakam}` : rakam.length === 12 && rakam.startsWith('90') ? `0${rakam.slice(2)}` : rakam;
    const yazi = yerel.length === 11 ? `${yerel.slice(0, 4)} ${yerel.slice(4, 7)} ${yerel.slice(7, 9)} ${yerel.slice(9)}` : String(tel);
    return { tel: yazi, telLink: `tel:${yerel}` };
  }
  // Kapıda kamera: okunan kod yoklama kutusuna yazılır ve hemen işlenir
  kameraKapat() {
    if (this.kameraDur) { this.kameraDur(); this.kameraDur = null; }
    if (this.state.kameraAcik) this.setState({ kameraAcik: false });
  }
  kameraAc() {
    if (!window.FCKameraAc) return this.setState({ kodMesaj: 'Önizlemede kamera yok; kodu elle yazın.' });
    this.setState({ kameraAcik: true, kodMesaj: 'Kamera açılıyor…' }, () => {
      const video = document.getElementById('fc-kamera');
      if (!video) return this.setState({ kameraAcik: false });
      window.FCKameraAc(video, (kod) => this.setState({ kod }, () => this.okut && this.okut()))
        .then((dur) => {
          if (!this.state.kameraAcik) return dur();
          this.kameraDur = dur;
          this.setState({ kodMesaj: 'Kamera açık: karekodu gösterin.' });
        }, (h) => this.setState({ kameraAcik: false, kodMesaj: h.message }));
    });
  }

  // DEMO VERİSİ: 200 kişi (30 aktif, 50 süresi dolmuş, 120 hiç ödememiş), sistemdeki etkinliklere kayıt/yoklama/anket,
  // aidat ödemeleri ve tanışma biletleri. Sabit tohumla üretilir: her açılışta aynı veri.
  demoUret(etkinlikler) {
    let tohum = 20261024;
    const r = () => {
      tohum = (tohum + 0x6D2B79F5) | 0;
      let t = Math.imul(tohum ^ (tohum >>> 15), 1 | tohum);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const sec = (xs) => xs[Math.floor(r() * xs.length)];
    const karistir = (xs) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const BUGUN = this.BUGUN;
    const gunEkle = (t, n) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
    const gunFark = (a, b) => Math.round((new Date(`${a}T12:00:00Z`) - new Date(`${b}T12:00:00Z`)) / 86400000);
    const arada = (a, b) => gunEkle(a, Math.floor(r() * (gunFark(b, a) + 1)));
    const ascii = (x) => x.toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[^a-z]/g, '');
    const ADLAR = ['Ada', 'Ahmet', 'Ali', 'Arda', 'Aslı', 'Ayşe', 'Barış', 'Begüm', 'Berk', 'Burak', 'Cem', 'Defne', 'Derya', 'Ebru', 'Efe', 'Elif', 'Emre', 'Eren', 'Esra', 'Gizem',
      'Hakan', 'İpek', 'İrem', 'Kaan', 'Kerem', 'Lale', 'Melis', 'Mert', 'Nazlı', 'Nil', 'Onur', 'Ozan', 'Pınar', 'Rüya', 'Selin', 'Sinan', 'Tuna', 'Umut', 'Yasemin', 'Zeynep'];
    const SOYADLAR = ['Acar', 'Akın', 'Aksoy', 'Arslan', 'Aydın', 'Bulut', 'Çelik', 'Çetin', 'Demir', 'Doğan', 'Erdem', 'Eren', 'Güneş', 'Işık', 'Kaplan', 'Kara', 'Kaya', 'Koç', 'Korkmaz', 'Kurt',
      'Oral', 'Öztürk', 'Özdemir', 'Polat', 'Sezer', 'Şahin', 'Tekin', 'Yıldız', 'Yılmaz', 'Yücel'];
    const ILGI = ['Yoga', 'Hareket', 'Atölyeler', 'Müzik / DJ', 'Gün batımı buluşmaları', 'Kahvaltı buluşmaları', 'Doğa yürüyüşü'];
    const KAYNAK = ['Instagram', 'Instagram', 'Instagram', 'Arkadaş tavsiyesi', 'Arkadaş tavsiyesi', 'WhatsApp topluluğu', 'Açık Çağrı'];
    // Önceki demolarla tutarlı ilk 6 kişi
    const SABIT = [
      { ad: 'Deniz Yılmaz', eposta: 'deniz@ornek.com', durum: 'aktif', bas: '2026-09-26', yol: 'kart', profil: { dogum: '1992-11-03', ozel: [{ ad: 'Evlilik yıldönümü', tarih: '2019-06-14' }], ilgi: ['Yoga', 'Kahvaltı buluşmaları'], kutlama: true, foto: true, tanisma: 'Instagram' } },
      { ad: 'Ece Arslan', eposta: 'ece@ornek.com', durum: 'aktif', bas: '2026-09-26', yol: 'kart', profil: { dogum: '1995-10-28', ozel: [], ilgi: ['Atölyeler', 'Müzik / DJ'], kutlama: true, foto: true, tanisma: 'Instagram' } },
      { ad: 'Mert Kaya', eposta: 'mert@ornek.com', durum: 'basvuru', basvuru: '2026-10-23', profil: { dogum: '', ozel: [], ilgi: ['Hareket'], kutlama: false, foto: false, tanisma: 'Arkadaş tavsiyesi' } },
      { ad: 'Selin Demir', eposta: 'selin@ornek.com', durum: 'aktif', bas: '2026-09-02', yol: 'kart', profil: { dogum: '1989-03-21', ozel: [{ ad: 'Evlilik yıldönümü', tarih: '2015-11-12' }], ilgi: ['Yoga', 'Gün batımı buluşmaları', 'Doğa yürüyüşü'], kutlama: true, foto: false, tanisma: 'Instagram' } },
      { ad: 'Can Öztürk', eposta: 'can@ornek.com', durum: 'doldu', bas: '2026-09-18', yol: 'elden', profil: { dogum: '1990-06-02', ozel: [], ilgi: ['Müzik / DJ'], kutlama: true, foto: true, tanisma: 'Instagram' } },
      { ad: 'Zeynep Aydın', eposta: 'zeynep@ornek.com', durum: 'basvuru', basvuru: '2026-10-22', profil: { dogum: '1998-11-19', ozel: [], ilgi: ['Atölyeler'], kutlama: false, foto: true, tanisma: 'Instagram' } },
    ];
    const durumlar = karistir([...Array(27).fill('aktif'), ...Array(49).fill('doldu'), ...Array(118).fill('basvuru')]);
    const adlar = new Set(SABIT.map((x) => x.ad));
    const kisiler = SABIT.map((x) => ({ ...x }));
    durumlar.forEach((durum) => {
      let ad;
      do { ad = `${sec(ADLAR)} ${sec(SOYADLAR)}`; } while (adlar.has(ad));
      adlar.add(ad);
      const [a, b] = ad.split(' ');
      const kisi = {
        ad, eposta: `${ascii(a)}.${ascii(b)}@ornek.com`, durum,
        profil: {
          dogum: r() < 0.65 ? `${1975 + Math.floor(r() * 28)}-${String(1 + Math.floor(r() * 12)).padStart(2, '0')}-${String(1 + Math.floor(r() * 28)).padStart(2, '0')}` : '',
          ozel: r() < 0.12 ? [{ ad: sec(['Evlilik yıldönümü', 'Mezuniyet', 'İlk yoga dersim']), tarih: `20${10 + Math.floor(r() * 15)}-${String(1 + Math.floor(r() * 12)).padStart(2, '0')}-${String(1 + Math.floor(r() * 28)).padStart(2, '0')}` }] : [],
          ilgi: karistir(ILGI).slice(0, 1 + Math.floor(r() * 3)), kutlama: r() < 0.7, foto: r() < 0.8, tanisma: sec(KAYNAK),
        },
      };
      if (durum === 'aktif') kisi.bas = arada('2026-09-01', '2026-10-22');
      if (durum === 'doldu') kisi.bas = arada('2026-09-01', '2026-09-23');
      if (durum !== 'basvuru') kisi.yol = r() < 0.85 ? 'kart' : 'elden';
      else kisi.basvuru = arada('2026-09-01', BUGUN);
      kisiler.push(kisi);
    });
    // Ödemeler: başlangıçtan bugüne her 30 günde bir; süresi dolanlar bir dönem ödemiş
    kisiler.forEach((k, i) => {
      k.i = i;
      k.id = i + 1;
      k.kod = `FC-U-${String(i + 1).padStart(4, '0')}`;
      k.tel = `05${['32', '33', '35', '36', '42', '44', '53', '55'][i % 8]} 000 ${String(Math.floor(i / 100)).padStart(2, '0')} ${String(i % 100).padStart(2, '0')}`;
      k.odemeler = [];
      if (k.bas) {
        let t = k.bas;
        do { k.odemeler.push({ tarih: t, yol: k.odemeler.length && r() < 0.1 ? 'elden' : k.yol }); t = gunEkle(t, 30); } while (k.durum === 'aktif' && t <= BUGUN);
        k.bitis = gunEkle(k.odemeler[k.odemeler.length - 1].tarih, 30);
        k.basvuru = gunEkle(k.bas, -Math.floor(r() * 5));
      }
      k.profil.baslangic = k.bas ? k.bas.split('-').reverse().join('.') : '—';
    });
    // Etkinlik kayıtları + yoklama
    const KONT = { bulusma: 50, yoga: 20, atolye: 12, hareket: 25 };
    const OLASILIK = { bulusma: 0.6, yoga: 0.3, atolye: 0.2, hareket: 0.4 };
    const ILGI_TUR = { yoga: 'Yoga', atolye: 'Atölyeler', hareket: 'Hareket' };
    const kayitlar = {};
    const sirali = [...etkinlikler].sort((a, b) => a.tarih.localeCompare(b.tarih));
    sirali.forEach((e) => {
      const key = `${e.tarih}|${e.ad}`;
      const kontenjan = e.kontenjan || (/Breakfast|Common/.test(e.ad) ? 35 : e.tarih > BUGUN && /Sunset/.test(e.ad) ? 25 : KONT[e.tur] || 30);
      // Gelecek etkinliklerde bugünkü aktif üyeler kayıt olur
      const ref = e.tarih > BUGUN ? BUGUN : e.tarih;
      const uyeler = kisiler.filter((k) => k.bas && k.bas <= ref && ref < k.bitis);
      const istekli = karistir(uyeler).filter((k) => {
        let o = OLASILIK[e.tur] || 0.5;
        if (ILGI_TUR[e.tur] && k.profil.ilgi.includes(ILGI_TUR[e.tur])) o += 0.35;
        if (e.tarih > BUGUN && /Sunset/.test(e.ad)) o = 0.95;
        return r() < o;
      }).map((k) => k.i);
      const uyeYeri = kontenjan - (e.satis ? e.satis.satilan : 0);
      const kayitli = istekli.slice(0, uyeYeri);
      const bekleme = e.tarih > BUGUN ? istekli.slice(uyeYeri) : [];
      const oran = e.tarih < BUGUN ? 0.88 : e.tarih === BUGUN ? 0.6 : 0;
      const gelen = kayitli.filter(() => r() < oran);
      kayitlar[key] = { kontenjan, kayitli, bekleme, gelen };
    });
    // Tanışma biletleri: 18'i sonradan üye oldu, 42'si hiç ödemeyenlerden (28'i geldi)
    const gecmisEtk = sirali.filter((e) => e.tarih < BUGUN);
    const etkYaz = (e) => `${e.tarih.slice(8)}.${e.tarih.slice(5, 7)} ${e.ad}`;
    const biletler = [];
    const biletVer = (k, alinis, kullan) => {
      // Kontenjanda yer olan ilk etkinlik
      const e = kullan ? gecmisEtk.find((x) => { const kk = kayitlar[`${x.tarih}|${x.ad}`]; return x.tarih >= alinis && (!k.bas || x.tarih < k.bas) && kk.kayitli.length < kk.kontenjan; }) : null;
      if (e) { const kk = kayitlar[`${e.tarih}|${e.ad}`]; kk.kayitli.push(k.i); kk.gelen.push(k.i); }
      k.profil.tanisma = e ? `Tanışma bileti · ${etkYaz(e)}` : 'Tanışma bileti';
      biletler.push({ id: biletler.length + 1, ad: k.ad, eposta: k.eposta, alinis, etkinlik: e ? etkYaz(e) : '', durum: k.bas ? 'uye' : e ? 'geldi' : 'bekliyor' });
    };
    karistir(kisiler.filter((k) => k.bas && k.bas >= '2026-09-12' && k.i > 5)).slice(0, 18).forEach((k) => biletVer(k, gunEkle(k.bas, -(3 + Math.floor(r() * 10))), true));
    karistir(kisiler.filter((k) => k.durum === 'basvuru' && k.i > 5)).slice(0, 42).forEach((k, j) => {
      const alinis = j < 28 ? arada('2026-09-05', '2026-10-08') : arada('2026-10-10', '2026-10-23');
      biletVer(k, alinis, j < 28);
    });
    // Anket: gelenlerin yaklaşık %45'i yanıtlar
    const anket = {};
    gecmisEtk.forEach((e) => {
      const key = `${e.tarih}|${e.ad}`;
      anket[key] = { n: Math.round(kayitlar[key].gelen.length * 0.45), ort: 3.9 + r() * 0.9 };
    });
    // Aidat gelirleri muhasebeye
    const aidat = [];
    kisiler.forEach((k) => k.odemeler.forEach((o) => aidat.push({
      tarih: o.tarih, tur: 'gelir', kategori: 'Aidat', kasa: o.yol === 'kart' ? 'banka' : 'nakit', tutar: 3000,
      aciklama: `Aidat · ${k.ad}`, otomatik: o.yol === 'kart', odeme: o.yol, belge: o.yol === 'kart' ? 'iyzico' : '',
    })));
    // Bilet satışları: her etkinliğin satılan biletleri 1-3 satış hâlinde, son iki haftada
    etkinlikler.filter((e) => e.satis && e.satis.satilan).forEach((e) => {
      let kalan = e.satis.satilan;
      while (kalan > 0) {
        const adet = Math.min(kalan, 1 + Math.floor(r() * 4));
        kalan -= adet;
        aidat.push({
          tarih: arada('2026-10-11', BUGUN), tur: 'gelir', kategori: 'Etkinlik katılım ücreti', kasa: 'banka', tutar: adet * e.satis.fiyat,
          aciklama: `Bilet satışı · ${adet} kişi`, otomatik: true, odeme: 'kart', belge: 'iyzico', etk: `${e.tarih}|${e.ad}`,
        });
      }
    });
    aidat.sort((a, b) => a.tarih.localeCompare(b.tarih));
    return { kisiler, kayitlar, biletler, anket, aidat };
  }
  // Tasarım önizlemesi için örnek kayıtlar (Eylül–Ekim 2026); etkinlik giderleri `etk` = "tarih|ad" ile etkinliğe bağlanır
  ornekHareketler(aidat) {
    const h = [];
    let no = 0;
    const ekle = (x) => h.push({ id: ++no, etk: '', hedef: '', belge: '', otomatik: false, ...x });
    aidat.forEach(ekle);
    const g = (tarih, tutar, kategori, kasa, aciklama, ad) => ekle({
      tarih, tur: 'gider', tutar, kategori, kasa, aciklama, etk: ad ? `${tarih}|${ad}` : '',
      belge: `${kasa === 'banka' ? 'fatura' : 'fis'}-${tarih.slice(8)}${tarih.slice(5, 7)}.${kasa === 'banka' ? 'pdf' : 'jpg'}`,
    });
    g('2026-09-03', 4800, 'Malzeme', 'banka', 'Yoga matı (6 adet)');
    g('2026-09-08', 1250, 'Baskı / tanıtım', 'banka', 'Çıkartma baskısı');
    g('2026-09-11', 4200, 'İkram', 'banka', 'İkram', 'Sunset Club');
    g('2026-09-11', 2500, 'Eğitmen / sanatçı', 'nakit', 'DJ ücreti', 'Sunset Club');
    g('2026-09-12', 3000, 'Eğitmen / sanatçı', 'banka', 'Eğitmen ücreti', 'Tai Chi Günleri');
    g('2026-09-15', 650, 'Malzeme', 'nakit', 'İlk yardım çantası');
    g('2026-09-27', 3800, 'İkram', 'banka', 'İkram', 'Sunset Club');
    g('2026-09-27', 2000, 'Eğitmen / sanatçı', 'nakit', 'Müzisyen ücreti', 'Sunset Club');
    g('2026-09-30', 2600, 'İkram', 'banka', 'Kahvaltı malzemeleri', 'Breakfast Club');
    ekle({ tarih: '2026-10-05', tur: 'aktarim', kasa: 'banka', hedef: 'nakit', tutar: 5000, aciklama: 'Bankadan nakit çekildi' });
    g('2026-10-06', 1500, 'Eğitmen / sanatçı', 'banka', 'Eğitmen ücreti', 'Vinyasa Yoga');
    g('2026-10-06', 1500, 'Eğitmen / sanatçı', 'banka', 'Eğitmen ücreti', 'Yin Yoga');
    g('2026-10-07', 1500, 'Eğitmen / sanatçı', 'banka', 'Eğitmen ücreti', 'Forest Yoga');
    g('2026-10-08', 1500, 'Eğitmen / sanatçı', 'banka', 'Eğitmen ücreti', 'Hatha Yoga');
    g('2026-10-08', 2400, 'Malzeme', 'banka', 'Kil ve sır', 'Clay & Create Seramik');
    g('2026-10-08', 3000, 'Eğitmen / sanatçı', 'banka', 'Eğitmen ücreti', 'Clay & Create Seramik');
    ekle({ tarih: '2026-10-08', tur: 'gelir', kategori: 'Etkinlik katılım ücreti', kasa: 'nakit', tutar: 4500, aciklama: 'Katılım ücreti (6 kişi × 750)', etk: '2026-10-08|Clay & Create Seramik' });
    g('2026-10-09', 3500, 'Ses / ekipman', 'banka', 'Ses sistemi kirası', 'Sunset Club × Subkult');
    g('2026-10-09', 4000, 'İkram', 'banka', 'İkram', 'Sunset Club × Subkult');
    g('2026-10-12', 380, 'Diğer', 'nakit', 'Çöp poşeti, temizlik');
    g('2026-10-15', 1500, 'Mekân / alan', 'banka', 'Alan bakımı');
    g('2026-10-24', 3200, 'İkram', 'nakit', 'Kahvaltı malzemeleri', 'The Common Table');
    return h;
  }
  renderVals() {
    const { girildi, sekme, filtre } = this.state;
    const pill = (bg, fg) => `background:${bg};color:${fg};font-size:13px;font-weight:700;border-radius:999px;padding:5px 11px;display:inline-block`;
    const AKTIF = pill('#111111', '#FFFFFF');
    const BEKLER = pill('#E4E4E2', '#111111');
    const DOLDU = pill('#F3DCD5', '#82301F');
    const TASLAK = pill('#F0F0EE', '#3A3A3A');
    const sekmeler = [
      { id: 'ana', ad: 'Ana sayfa' }, { id: 'uyeler', ad: 'Üyeler' },
      { id: 'etkinlikler', ad: 'Etkinlikler' }, { id: 'planlama', ad: 'Planlama' }, { id: 'urunler', ad: 'Ürünler' }, { id: 'muhasebe', ad: 'Muhasebe' }, { id: 'envanter', ad: 'Envanter' }, { id: 'eposta', ad: 'E-postalar' }, { id: 'basvurular', ad: 'Başvurular' }, { id: 'formlar', ad: 'Formlar' }, { id: 'dugun', ad: 'Düğün' }, { id: 'iletisim', ad: 'İletişim' },
    ].map((s) => ({ ...s, sinif: s.id === sekme ? 'fc-sekme fc-sekme-aktif' : 'fc-sekme',
      sec: () => this.setState({ sekme: s.id }, () => { if (s.id === 'dugun' && window.FCDugunAc) window.FCDugunAc(); if (s.id === 'planlama' && window.FCPlanlamaAc) window.FCPlanlamaAc(); }) }));
    const BUGUN_SABIT = this.BUGUN;
    const tYaz = (t) => (t ? t.split('-').reverse().join('.') : '—');
    const kalanGun = (t) => Math.round((new Date(`${t}T12:00:00Z`) - new Date(`${BUGUN_SABIT}T12:00:00Z`)) / 86400000);
    // Aidattan muaf: sunucu bitişi 31.12.2099'a sabitler; muafiyet kaldırılınca bugünden 30 gün verir
    const MUAF_BITIS = '2099-12-31';
    const otuzGunSonra = (() => { const d = new Date(`${BUGUN_SABIT}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 30); return d.toISOString().slice(0, 10); })();
    const tumUyeler = this.DEMO.kisiler.map((k) => {
      const muaf = !!this.state.muaflar[k.id];
      const bitis = !muaf && k.bitis === MUAF_BITIS ? otuzGunSonra : k.bitis;
      const kalan = bitis ? kalanGun(bitis) : null;
      const tur = muaf || (k.bitis === MUAF_BITIS) ? 'aktif' : k.durum;
      return {
        id: k.id, ad: k.ad, tel: k.tel, eposta: k.eposta, kod: k.kod, profil: k.profil, basvuru: tYaz(k.basvuru), odemeSayisi: String(k.odemeler.length),
        bitis: muaf ? 'Süresiz' : tYaz(bitis), tur, bitisSira: muaf ? MUAF_BITIS : bitis || '0', muaf,
        // Durum yalnız Aktif / Pasif: aidattan muaf ve süresi devam eden aktif; süresi dolmuş ve hiç ödememiş pasif
        durum: tur === 'aktif' ? 'Aktif' : 'Pasif',
        rozet: muaf ? AKTIF : tur === 'aktif' ? (kalan <= 3 ? BEKLER : AKTIF) : TASLAK,
      };
    });
    const sayac = { aktif: 0, doldu: 0, basvuru: 0 };
    tumUyeler.forEach((u) => { sayac[u.tur] += 1; });
    // Seçili etkinlik paneli: yoklama (karekod) / iptal-erteleme
    const secilenEtkinlik = (() => {
      const p = this.state.etkPanel;
      const bos = { epAcik: false, epYoklama: false, epIptal: false, ep: {}, iptalTurler: [], iptalErtele: false, iptal: this.state.iptal, iptalMetin: '', iptalAlan: {}, epIptalEdildi: false, iptalGeriAl: () => {} };
      if (!p) return bos;
      const k = this.state.kayitlar[p.key] || { kontenjan: 0, kayitli: [], bekleme: [], gelen: [] };
      const [t, ad] = p.key.split('|');
      const tYaz = (x) => x.split('-').reverse().join('.');
      const KOD = (i) => (this.DEMO.kisiler[i] || {}).kod || '';
      const kGuncelle = (deg) => this.setState((s) => ({ kayitlar: { ...s.kayitlar, [p.key]: { ...s.kayitlar[p.key], ...deg } } }));
      const ip = this.state.iptal;
      const varsayilan = ip.tur === 'iptal'
        ? `${tYaz(t)} tarihli ${ad}, ${ip.neden.toLowerCase()} nedeniyle iptal edildi. Anlayışın için teşekkürler.`
        : `${tYaz(t)} tarihli ${ad}, ${ip.neden.toLowerCase()} nedeniyle ${ip.tarih ? `${tYaz(ip.tarih)} tarihine` : 'ileri bir tarihe'} ertelendi. Kaydın yeni tarihe taşındı.`;
      const iptalAlan = {};
      ['neden', 'tarih', 'mesaj'].forEach((a) => {
        iptalAlan[a] = (e) => { const v = e.target.value; this.setState((s) => ({ iptal: { ...s.iptal, [a]: v }, iptalMesaj: '' })); };
      });
      // Girişi yazar (onaydan sonra; deneme sitesinde doğrudan): kod sunucuda eşleşir ve "geldi" orada yazılır (giris_kaydet)
      const girisYaz = (kod) => {
        if (window.FCGirisKaydet) {
          this.setState({ kodMesaj: 'Kaydediliyor…' });
          window.FCGirisKaydet(p.key, kod).then((r) => this.setState((s) => {
              const mesaj = r.zaten ? `${r.ad} zaten giriş yapmış.` : `Hoş geldin ${r.ad}! Giriş işlendi.${r.tanisma ? ' (tanışma bileti)' : r.bilet ? ' (bilet)' : ''}`;
              if (r.bilet) return { kodMesaj: mesaj, kod: '' };
              // Tanışma bileti: sunucuda "geldi" yazıldı; liste yalnız ekranda güncellenir (kapida: ikinci kez yazılmasın)
              if (r.tanisma) return { kodMesaj: mesaj, kod: '', biletler: s.biletler.map((b) => (b.id === r.bilet_id ? { ...b, durum: 'geldi', kapida: true } : b)) };
              const i = this.DEMO.kisiler.findIndex((x) => x.id === r.uye_id);
              if (i < 0) return { kodMesaj: `${mesaj} (Liste sayfa yenilenince güncellenir.)`, kod: '' };
              const kk = s.kayitlar[p.key] || { kontenjan: 0, kayitli: [], bekleme: [], gelen: [] };
              return {
                kayitlar: { ...s.kayitlar, [p.key]: { ...kk, kayitli: kk.kayitli.includes(i) ? kk.kayitli : [...kk.kayitli, i],
                  bekleme: kk.bekleme.filter((x) => x !== i), gelen: kk.gelen.includes(i) ? kk.gelen : [...kk.gelen, i] } },
                kodMesaj: mesaj, kod: '',
              };
            })).catch((h) => this.setState({ kodMesaj: h.message }));
            return;
          }
          const m = /FC-U-\d+/i.exec(kod);
          const i = m ? this.DEMO.kisiler.findIndex((x) => x.kod === m[0].toUpperCase()) : -1;
          if (i < 0 || !k.kayitli.includes(i)) return this.setState({ kodMesaj: 'Bu kod bu etkinliğe kayıtlı değil.' });
          if (k.gelen.includes(i)) return this.setState({ kodMesaj: `${this.KISILER[i]} zaten giriş yapmış.`, kod: '' });
          kGuncelle({ gelen: [...k.gelen, i] });
          this.setState({ kodMesaj: `Hoş geldin ${this.KISILER[i]}! Giriş işlendi.`, kod: '' });
      };
      return {
        epAcik: true, epYoklama: p.mod === 'yoklama', epIptal: p.mod === 'iptal',
        epKapat: () => { this.kameraKapat(); this.setState({ etkPanel: null }); },
        ep: {
          baslik: `${ad} · ${tYaz(t)}${p.mod === 'iptal' ? ' · iptal / ertele' : ''}`,
          sayilar: [
            { baslik: 'Kayıtlı', sayi: `${k.kayitli.length}${k.tanisma ? ` + ${k.tanisma} tanışma` : ''}/${k.kontenjan}` },
            { baslik: 'Gelen', sayi: String(k.gelen.length) },
            { baslik: 'Bekleme listesi', sayi: String(k.bekleme.length) },
          ],
          kisiler: k.kayitli.map((i) => {
            const geldi = k.gelen.includes(i);
            return {
              ad: this.KISILER[i], ...this.telAlan((this.DEMO.kisiler[i] || {}).tel), kod: KOD(i), basili: geldi ? 'true' : 'false', yazi: geldi ? 'Geldi ✓' : 'Gelmedi',
              stil: `font:700 14px Figtree,sans-serif;border-radius:999px;padding:8px 14px;min-height:40px;cursor:pointer;border:2px solid #111111;${geldi ? 'background:#111111;color:#FFFFFF' : 'background:#FFFFFF;color:#111111'}`,
              degis: () => kGuncelle({ gelen: geldi ? k.gelen.filter((x) => x !== i) : [...k.gelen, i] }),
            };
          }),
          // Bilet alanlar (onaylı ve dekontu incelemede) ve tanışma rezervasyonları: yalnız yönetim görür
          ...(() => {
            const etkId = (this.state.etkinlikler.find((x) => `${x.tarih}|${x.ad}` === p.key) || {}).id;
            const istekler = ((window.FC && window.FC.basvurular && window.FC.basvurular.biletIstekleri) || [])
              .filter((i) => i.yuklendi && (i.durum === 'onaylandi' || i.durum === 'bekliyor'))
              .map((i) => ({ i, k: (i.kalemler || []).find((x) => Number(x.etkinlik_id) === Number(etkId)) })).filter((x) => x.k);
            const tanisma = this.state.biletler.filter((b) => etkId && b.etkinlikId === etkId);
            return {
              biletliVar: istekler.length > 0, tanismaVar: tanisma.length > 0,
              biletliler: istekler.map(({ i, k }) => ({ ad: i.ad, eposta: i.eposta, ...this.telAlan(i.tel), adet: `${k.adet} kişi`, durum: i.durum === 'onaylandi' ? 'Bilet onaylı' : 'Dekont incelemede' })),
              tanismalar: tanisma.map((b) => ({ ad: b.ad, eposta: b.eposta, ...this.telAlan(b.tel), referans: b.referans ? `Referans: ${b.referans}` : '', durum: b.durum === 'geldi' ? 'Geldi ✓' : b.durum === 'uye' ? 'Üye oldu' : 'Gelmedi' })),
              hepsiSayi: `${k.kayitli.length} üye · ${istekler.reduce((t, x) => t + Number(x.k.adet || 0), 0)} bilet · ${tanisma.length} tanışma`,
            };
          })(),
          beklemeListe: k.bekleme.length ? `Bekleme listesi: ${k.bekleme.map((i) => this.KISILER[i]).join(', ')} — yer açılınca sıradaki aktif üye kendiliğinden kayda geçer ve mail alır.` : 'Bekleme listesi boş.',
          alicilar: `Duyuru metni ${k.kayitli.length} kayıtlı${k.bekleme.length ? ` ve ${k.bekleme.length} bekleme listesindeki` : ''} kişiye maille gider.`,
        },
        kod: this.state.kod, kodMesaj: this.state.kodMesaj,
        kodYaz: (e) => this.setState({ kod: e.target.value, kodMesaj: '' }),
        kameraAcik: this.state.kameraAcik, kameraYazi: this.state.kameraAcik ? 'Kamerayı kapat' : 'Kamerayla okut',
        kameraDegis: () => (this.state.kameraAcik ? this.kameraKapat() : this.kameraAc()),
        // İki aşamalı giriş: 1) okut / yaz → kim, daha önce girdi mi (giris_kontrol, yazmaz) 2) "Girişi onayla" → giris_kaydet
        girisOnayVar: !!this.state.girisOnay,
        girisOnay: (() => {
          const g = this.state.girisOnay;
          if (!g) return {};
          return {
            ad: g.ad, kod: g.kod, tur: { bilet: 'Bilet', tanisma: 'Tanışma bileti', uye: 'Üye' }[g.tur] || g.tur,
            durum: g.zaten ? '⚠ Bu kod daha önce giriş yaptı!' : 'Henüz giriş yapmadı.', girebilir: !g.zaten, vazgecYazi: g.zaten ? 'Tamam' : 'Vazgeç',
            stil: `display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;border:2.5px solid #111111;border-radius:12px;padding:14px 16px;background:${g.zaten ? '#F3DCD5' : '#C9E33A'}`,
          };
        })(),
        girisVazgec: () => this.setState({ girisOnay: null, kodMesaj: '', kod: '' }),
        girisOnayla: () => {
          const g = this.state.girisOnay;
          if (!g) return;
          this.setState({ girisOnay: null, kod: '' }); girisYaz(g.kod);
        },
        kodOkut: (e) => {
          if (e && e.preventDefault) e.preventDefault();
          const kod = this.state.kod.trim();
          if (!kod) return this.setState({ kodMesaj: 'Kodu yazın ya da okutun.' });
          if (window.FCGirisKontrol) {
            this.setState({ kodMesaj: 'Kontrol ediliyor…', girisOnay: null });
            window.FCGirisKontrol(p.key, kod).then((r) => this.setState({ girisOnay: r, kodMesaj: '', kod: '' }))
              .catch((h) => this.setState({ kodMesaj: h.message, kod: '' }));
            return;
          }
          girisYaz(kod);
        },
        // Katılımcı sayısı kaydedilmez: muhasebe ekranı sayfa açılışında yoklamadan sayar
        muhasebeyeAktar: () => this.setState((s) => ({ katilimci: { ...s.katilimci, [p.key]: k.gelen.length }, kodMesaj: `Kişi başı maliyet bu ekranda ${k.gelen.length} kişiye göre hesaplanıyor. Bu sayı kaydedilmez; sayfa açılışında yoklamadan yeniden sayılır.` })),
        iptalTurler: [{ id: 'ertele', ad: 'Ertele' }, { id: 'iptal', ad: 'İptal et' }].map((x) => ({
          ...x, sinif: x.id === ip.tur ? 'fc-sekme fc-sekme-aktif' : 'fc-sekme',
          sec: () => this.setState((s) => ({ iptal: { ...s.iptal, tur: x.id }, iptalMesaj: '' })),
        })),
        iptalErtele: ip.tur === 'ertele', iptal: ip, iptalAlan,
        epIptalEdildi: this.state.etkDurum[p.key] === 'İptal edildi',
        iptalGeriAl: () => {
          if (!window.confirm(`${ad} (${tYaz(t)}) yeniden yayına alınsın mı? Kayıtlar yerinde duruyor; kimseye otomatik mail gitmez.`)) return;
          const bitir = () => this.setState((s) => {
            const d = { ...s.etkDurum }; delete d[p.key];
            return { etkDurum: d, iptalMesaj: 'İptal geri alındı: etkinlik sitede kurdelesiz, yeniden satışta. Kayıtlılara “etkinlik yapılıyor” diye haber vermeyi unutmayın.' };
          });
          if (!window.FCEtkinlikDurum) return bitir();
          this.setState({ iptalMesaj: 'Kaydediliyor…' });
          window.FCEtkinlikDurum(p.key, 'yayinda').then(() => {
            // Sitenin üstünde bu etkinliğin iptal duyurusu duruyorsa kaldırılır
            if (window.FCAyarKaydet && this.state.siteDuyurusu && this.state.siteDuyurusu.includes(ad)) {
              window.FCAyarKaydet('site_duyurusu', '').then(() => this.setState({ siteDuyurusu: '' }), () => {});
            }
            bitir();
          }).catch((h) => this.setState({ iptalMesaj: h.message }));
        },
        iptalMetin: ip.mesaj || varsayilan, iptalMesaj: this.state.iptalMesaj,
        iptalDuyur: () => {
          if (ip.tur === 'ertele' && !ip.tarih) return this.setState({ iptalMesaj: 'Yeni tarihi seçin.' });
          const etiket = ip.tur === 'iptal' ? 'İptal edildi' : `Ertelendi → ${tYaz(ip.tarih)}`;
          if (!window.FCEtkinlikDurum) {
            return this.setState((s) => ({ etkDurum: { ...s.etkDurum, [p.key]: etiket }, iptalMesaj: `Önizleme: ${etiket}. ${k.kayitli.length + k.bekleme.length} kişiye mail gider.` }));
          }
          this.setState({ iptalMesaj: 'Kaydediliyor…' });
          window.FCEtkinlikDurum(p.key, ip.tur, ip.tarih, ip.neden, ip.mesaj || varsayilan)
            .then((r) => {
              // Sitenin en üstüne duyuru yazılmaz (09.11.2026): metin etkinlik kartında kurdeleyle görünür (iptal kırmızı, erteleme sarı)
              return r;
            })
            .then((r) => this.setState((s) => ({
              etkDurum: { ...s.etkDurum, [p.key]: etiket },
              iptalMesaj: `${ip.tur === 'iptal' ? `İptal edildi: etkinlik sitede tarihi geçene kadar “İPTAL” kurdelesi ve duyuru yazısıyla görünüyor; ${r.mail} kişiye maille gidiyor.` : `Ertelendi: sitede yeni tarihiyle (${tYaz(ip.tarih)}) “ERTELENDİ” kurdelesi ve duyuru yazısıyla görünüyor, kayıtlar taşındı; ${r.mail} kişiye maille gidiyor. Bu listede sayfa yenilenince güncellenir.`}`,
            })))
            .catch((h) => this.setState({ iptalMesaj: h.message }));
        },
      };
    })();
    this.okut = secilenEtkinlik.kodOkut;  // kameradan okunan kod da aynı yoldan işlenir
    // Üye profilleri ve yaklaşan özel günler (doğum günü + profildeki özel günler, ay-gün üzerinden)
    const AY_KISA = ['OCA', 'ŞUB', 'MAR', 'NİS', 'MAY', 'HAZ', 'TEM', 'AĞU', 'EYL', 'EKİ', 'KAS', 'ARA'];
    const AY_UZUN = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    const gunAy = (t) => { const [, m, d] = t.split('-'); return `${Number(d)} ${AY_UZUN[Number(m) - 1]}`; };
    const profilUye = tumUyeler.find((u) => u.id === this.state.profilSecili);
    const pr = profilUye ? profilUye.profil : null;
    const profilGorunum = pr ? {
      ad: profilUye.ad, harf: profilUye.ad[0], eposta: profilUye.eposta, tel: profilUye.tel, durum: profilUye.durum, rozet: profilUye.rozet,
      dogum: pr.dogum ? gunAy(pr.dogum) : 'Girilmedi', ozel: pr.ozel.length ? pr.ozel.map((g) => `${g.ad} · ${gunAy(g.tarih)}`).join(', ') : 'Yok',
      kutlama: pr.kutlama ? 'Gönderilsin' : 'Gönderilmesin', foto: pr.foto ? 'Var' : 'Yok', tanisma: pr.tanisma, baslangic: pr.baslangic,
      ilgi: pr.ilgi, not: this.state.notlar[profilUye.id] || '', muaf: profilUye.muaf,
      basvuru: profilUye.basvuru || '—', bitis: profilUye.bitis || '—', odemeSayisi: String(profilUye.odemeSayisi ?? 0),
    } : {};
    const bugunT = new Date(`${BUGUN_SABIT}T12:00:00Z`);
    const ozelGunler = [];
    tumUyeler.forEach((u) => {
      const p = u.profil;
      if (!p) return;
      [...(p.dogum ? [{ ad: 'Doğum günü', tarih: p.dogum }] : []), ...p.ozel].forEach((g) => {
        const [, m, d] = g.tarih.split('-');
        let t = new Date(`${BUGUN_SABIT.slice(0, 4)}-${m}-${d}T12:00:00Z`);
        if (t < bugunT) t = new Date(`${Number(BUGUN_SABIT.slice(0, 4)) + 1}-${m}-${d}T12:00:00Z`);
        const kalan = Math.round((t - bugunT) / 86400000);
        if (kalan > 30) return;
        ozelGunler.push({
          kalanSayi: kalan, kisi: u.ad, ne: g.ad, gun: String(Number(d)), ay: AY_KISA[Number(m) - 1],
          kalan: kalan === 0 ? 'Bugün' : `${kalan} gün sonra`,
          durum: p.kutlama ? 'Mail kendiliğinden gidecek' : 'İzin yok · mail gitmez',
          rozet: p.kutlama ? AKTIF : TASLAK,
        });
      });
    });
    ozelGunler.sort((a, b) => a.kalanSayi - b.kalanSayi);
    // Etkinlikler: tarihe göre (eskiden yeniye), görünüm alanları tarihten türetilir
    const BUGUN = this.BUGUN;
    const AYLAR = ['OCAK', 'ŞUBAT', 'MART', 'NİSAN', 'MAYIS', 'HAZİRAN', 'TEMMUZ', 'AĞUSTOS', 'EYLÜL', 'EKİM', 'KASIM', 'ARALIK'];
    const etkGorunum = [...this.state.etkinlikler].sort((a, b) => (a.tarih + a.saat).localeCompare(b.tarih + b.saat)).map((x) => {
      const [y, m, d] = x.tarih.split('-');
      const bugun = x.tarih === BUGUN;
      return {
        ...x, gun: d, ay: AYLAR[Number(m) - 1], tarihYazi: `${d}.${m}.${y}`, kim: x.kim || '—',
        durum: bugun ? 'Bugün' : window.FC ? 'Yayında' : 'Taslak · duyuru bekliyor',
        rozet: bugun ? BEKLER : TASLAK,
        bilgi: x.kim || '',
      };
    });
    // Üye listesi: filtre + arama (ad, e-posta, telefon, karekod); aktifler bitişe göre, diğerleri son tarihe göre
    // Yalnız Üyeler sekmesinde hesaplanır; ekrana ilk 100 (sonra 100'er) satır çizilir
    const ara = this.state.arama.trim().toLocaleLowerCase('tr');
    const SIRA = { aktif: 0, doldu: 1, basvuru: 2 };
    const adSira = this.adSira || (this.adSira = new Intl.Collator('tr').compare);
    const uyeListesi = sekme !== 'uyeler' ? [] : tumUyeler
      .filter((u) => filtre === 'tumu' || (filtre === 'pasif' ? u.tur !== 'aktif' : u.tur === filtre))
      .filter((u) => !ara || `${u.ad} ${u.eposta} ${u.tel} ${u.kod}`.toLocaleLowerCase('tr').includes(ara))
      .sort((a, b) => SIRA[a.tur] - SIRA[b.tur] || (a.tur === 'aktif' ? (a.bitisSira < b.bitisSira ? -1 : a.bitisSira > b.bitisSira ? 1 : 0)
        : (a.bitisSira > b.bitisSira ? -1 : a.bitisSira < b.bitisSira ? 1 : 0)) || adSira(a.ad, b.ad));
    const uyeGoster = uyeListesi.slice(0, this.state.uyeSayisi);
    const filtreler = [
      { id: 'tumu', ad: `Tümü · ${tumUyeler.length}` }, { id: 'aktif', ad: `Aktif · ${sayac.aktif}` }, { id: 'pasif', ad: `Pasif · ${sayac.doldu + sayac.basvuru}` },
    ].map((f) => ({ ...f, sinif: f.id === filtre ? 'fc-sekme fc-sekme-aktif' : 'fc-sekme', sec: () => this.setState({ filtre: f.id, uyeSayisi: 100 }) }));
    const secimler = (liste, secili, alan) => liste.map((x) => ({
      ...x, sinif: x.id === secili ? 'fc-sekme fc-sekme-aktif' : 'fc-sekme', sec: () => this.setState({ [alan]: x.id }),
    }));

    // MUHASEBE
    const TL = (n) => `${n < 0 ? '−' : ''}${Math.round(Math.abs(n)).toLocaleString('tr-TR')} TL`;
    const tarihYaz = (t) => t.split('-').reverse().join('.');
    const topla = (xs) => xs.reduce((t, h) => t + h.tutar, 0);
    // Kart komisyonu sunucuda her Shopier satışında gider olarak yazılır (shopier_komisyon_yaz); burada türetilmez
    const kartH = this.state.hareketler.filter((h) => h.odeme === 'kart');
    const hareketler = this.state.hareketler;

    // Ana sayfa: son üyelik ödemeleri (kart = otomatik, elden = yönetici girdi)
    const sonOdemeler = this.state.hareketler.filter((h) => h.tur === 'gelir' && h.kategori === 'Aidat')
      .sort((a, b) => b.tarih.localeCompare(a.tarih) || b.id - a.id).slice(0, 5)
      .map((h) => ({
        ad: h.aciklama.replace('Aidat · ', ''), tutar: TL(h.tutar),
        detay: h.odeme === 'elden' ? `${tarihYaz(h.tarih)} · nakit kasaya yazıldı` : `${tarihYaz(h.tarih)} · üyelik uzadı, bankaya yazıldı`,
        yol: { kart: 'Kart · Shopier', havale: 'Havale · dekont', elden: 'Elden' }[h.odeme] || 'Elden', rozet: h.odeme === 'elden' ? TASLAK : AKTIF,
      }));
    const buAyKart = kartH.filter((h) => h.kategori === 'Aidat' && h.tarih.startsWith(BUGUN.slice(0, 7)));
    const bvr = window.FCBasvuruGorunum ? window.FCBasvuruGorunum(this) : { bekleyen: [], kararlar: [], cagri: [], biletler: [], biletKararlar: [], bekleyenYok: true, cagriYok: true, biletYok: true, bekleyenSayi: '0', cagriSayi: '0', biletSayi: '0' };
    const kartKapali = !!window.FC && window.FC.ayarlar.kart_odeme !== true;
    const elden = this.state.elden;
    const eldenAlan = {};
    ['ad', 'tutar', 'tarih'].forEach((k) => {
      eldenAlan[k] = (e) => { const v = e.target.value; this.setState((s) => ({ elden: { ...s.elden, [k]: v, hata: '' } })); };
    });
    const KASA = { banka: 'Banka', nakit: 'Nakit' };
    // Açılış bakiyesi: canlıda sıfır (kasada yalnız kayıtlı hareketler); tasarım önizlemesinde örnek
    const ACILIS = window.FC ? { banka: 0, nakit: 0 } : { banka: 8000, nakit: 1000 };
    const etki = (h, k) => {
      if (h.tur === 'gelir') return h.kasa === k ? h.tutar : 0;
      if (h.tur === 'gider') return h.kasa === k ? -h.tutar : 0;
      return (h.hedef === k ? h.tutar : 0) - (h.kasa === k ? h.tutar : 0);
    };
    const bakiye = (k, f) => hareketler.filter(f).reduce((t, h) => t + etki(h, k), ACILIS[k]);
    const banka = bakiye('banka', () => true);
    const nakit = bakiye('nakit', () => true);
    const kasalar = [
      { baslik: 'Banka', sayi: TL(banka), alt: 'Aidatların geldiği hesap' },
      { baslik: 'Nakit (elden)', sayi: TL(nakit), alt: 'Kasada duran para' },
      { baslik: 'Toplam', sayi: TL(banka + nakit), alt: `${tarihYaz(BUGUN)} itibarıyla` },
    ];
    const AY_ADLARI = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    const mAy = this.state.mAy;
    const aylar = [...new Set([...hareketler.map((h) => h.tarih.slice(0, 7)), BUGUN.slice(0, 7)])].sort().map((a) => ({
      ad: `${AY_ADLARI[Number(a.slice(5)) - 1]} ${a.slice(0, 4)}`, sinif: a === mAy ? 'fc-sekme fc-sekme-aktif' : 'fc-sekme',
      sec: () => this.setState({ mAy: a, mEtk: '' }),
    }));
    const ayH = hareketler.filter((h) => h.tarih.startsWith(mAy));
    const aidatH = ayH.filter((h) => h.tur === 'gelir' && h.kategori === 'Aidat');
    const digerGelirH = ayH.filter((h) => h.tur === 'gelir' && h.kategori !== 'Aidat');
    // Destek: kartla gelenler kendiliğinden (iyzico), IBAN'a gelenler elle "Destek" kategorisiyle yazılır
    const destekH = digerGelirH.filter((h) => h.kategori === 'Destek');
    const giderH = ayH.filter((h) => h.tur === 'gider');
    const etkGider = topla(giderH.filter((h) => h.etk));
    const genelGider = topla(giderH.filter((h) => !h.etk));
    const gelirTop = topla(aidatH) + topla(digerGelirH);
    const ayOzet = [
      { baslik: 'Aidat geliri', sayi: TL(topla(aidatH)), alt: `${aidatH.length} ödeme onaylandı` },
      { baslik: 'Diğer gelir', sayi: TL(topla(digerGelirH)), alt: !digerGelirH.length ? 'Bu ay yok'
        : destekH.length ? `Destek ${TL(topla(destekH))} (${destekH.length}) · katılım ücreti, sponsor` : 'Katılım ücreti, destek, sponsor' },
      { baslik: 'Toplam gider', sayi: TL(etkGider + genelGider), alt: `Etkinlik ${TL(etkGider)} · genel ${TL(genelGider)}` },
      { baslik: 'Kasaya net giren', sayi: TL(gelirTop - etkGider - genelGider), alt: 'Bu ayın gelirleri eksi giderleri' },
    ];

    const etkAdi = {};
    this.state.etkinlikler.forEach((x) => { etkAdi[`${x.tarih}|${x.ad}`] = x.ad; });
    const TUR_AD = { gelir: 'Gelir', gider: 'Gider', aktarim: 'Aktarım' };
    const TUR_ROZET = { gelir: AKTIF, gider: TASLAK, aktarim: `${pill('#FFFFFF', '#111111')};border:1.5px dashed #111111` };
    const mFiltre = this.state.mFiltre;
    // Etkinlik seçiliyse ay sınırı yok: o etkinliğin bütün giriş ve çıkışları
    const mEtk = this.state.mEtk;
    const etkH = hareketler.filter((h) => h.etk === mEtk);
    // Fatura takibi: faturası kesilecek gelirler ay sınırı olmadan; kesildi / gerekmez işareti satırda
    const faturasiz = hareketler.filter((h) => h.tur === 'gelir' && !h.fatura);
    const faturaYaz = (id, degisiklik) => this.setState((s) => ({ hareketler: s.hareketler.map((x) => (x.id === id ? { ...x, ...degisiklik } : x)) }));
    const hareketSatirlari = (mFiltre === 'fatura' ? faturasiz : (mEtk ? etkH : ayH).filter((h) => mFiltre === 'tumu' || h.tur === mFiltre))
      .sort((a, b) => a.tarih.localeCompare(b.tarih) || a.id - b.id)
      .map((h) => ({ tur: h.tur, tutar: h.tutar,
        tarihYazi: tarihYaz(h.tarih), turAd: TUR_AD[h.tur], rozet: TUR_ROZET[h.tur], aciklama: h.aciklama, otomatik: h.otomatik,
        baglam: h.tur === 'aktarim' ? 'Kasalar arası' : [h.kategori, h.etk ? etkAdi[h.etk] : (h.tur === 'gider' ? 'Genel' : '')].filter(Boolean).join(' · '),
        kasaAd: h.tur === 'aktarim' ? `${KASA[h.kasa]} → ${KASA[h.hedef]}` : KASA[h.kasa],
        tutarYazi: `${h.tur === 'gelir' ? '+' : h.tur === 'gider' ? '−' : ''}${TL(h.tutar)}`,
        belge: h.belge || '—',
        faturaGelir: h.tur === 'gelir', faturaBekliyor: h.tur === 'gelir' && !h.fatura, faturaVar: h.tur === 'gelir' && !!h.fatura,
        faturaYazi: h.fatura === 'kesildi' ? `Kesildi ✓${h.faturaNo ? ` · ${h.faturaNo}` : ''}${h.faturaTarih ? ` · ${tarihYaz(h.faturaTarih)}` : ''}` : 'Gerekmez',
        faturaRozet: h.fatura === 'kesildi' ? AKTIF : `${pill('#FFFFFF', '#5E5E5E')};border:1.5px dashed #5E5E5E`,
        faturaKes: () => {
          const no = window.prompt(`${h.aciklama} · ${TL(h.tutar)}\nFatura no (GİB e-Arşiv; boş bırakabilirsin):`, '');
          if (no === null) return;
          faturaYaz(h.id, { fatura: 'kesildi', faturaNo: no.trim().slice(0, 60), faturaTarih: this.BUGUN });
        },
        faturaGerekmez: () => faturaYaz(h.id, { fatura: 'gerekmez', faturaNo: '', faturaTarih: '' }),
        // Portala yapıştırmak için: alıcı (açıklamadaki "· " sonrası), hizmet, tutar
        faturaKopyaYazi: this.state.faturaKopya === h.id ? 'Kopyalandı ✓' : 'Bilgileri kopyala',
        faturaKopyala: () => {
          const alici = h.kategori === 'Aidat' && h.aciklama.includes('·') ? h.aciklama.split('·').pop().trim() : '';
          const hizmet = h.kategori === 'Destek' ? 'Forest Club Urla topluluk desteği' : h.kategori === 'Aidat' ? 'Forest Club Urla üyeliği – 30 gün' : h.aciklama;
          const metin = `Alıcı: ${alici || '(adı yaz)'}\nTCKN: 11111111111\nAdres: Urla / İzmir\nHizmet: ${hizmet}\nMiktar: 1\nToplam (KDV dahil): ${String(h.tutar).replace('.', ',')} TL\nTarih: ${tarihYaz(h.tarih)}`;
          const bitti = () => this.setState({ faturaKopya: h.id });
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(metin).then(bitti, () => window.prompt('Kopyala:', metin));
          else window.prompt('Kopyala:', metin);
        },
        faturaGeriAl: () => faturaYaz(h.id, { fatura: '', faturaNo: '', faturaTarih: '' }),
      }));

    // Ayrı tablolar: gelirler, giderler, kasalar arası aktarımlar (boş olan gösterilmez)
    const GRUP = [
      { tur: 'gelir', baslik: mFiltre === 'fatura' ? 'Faturası kesilecek gelirler' : 'Gelirler', isaret: '+', stil: 'background:#EEF6E6' },
      { tur: 'gider', baslik: 'Giderler', isaret: '−', stil: 'background:#F8ECE8' },
      { tur: 'aktarim', baslik: 'Kasalar arası aktarımlar', isaret: '', stil: 'background:#F0F0EE' },
    ];
    const hareketGruplari = GRUP.map((g) => {
      const satirlar = hareketSatirlari.filter((h) => h.tur === g.tur);
      return { baslik: g.baslik, baslikStil: g.stil, satirlar, adet: `· ${satirlar.length} kayıt`, faturaSutun: g.tur === 'gelir',
        toplamYazi: `Toplam ${g.isaret}${TL(satirlar.reduce((t, h) => t + h.tutar, 0))}` };
    }).filter((g) => g.satirlar.length);

    // Etkinlik maliyeti: giderler − katılım geliri = kulübe maliyeti; katılımcıya bölünür
    const kat = this.state.katilimci;
    const etkMaliyet = etkGorunum.filter((x) => x.tarih.startsWith(mAy)).map((x) => {
      const key = `${x.tarih}|${x.ad}`;
      const giderler = hareketler.filter((h) => h.etk === key && h.tur === 'gider');
      const gelir = topla(hareketler.filter((h) => h.etk === key && h.tur === 'gelir'));
      const net = topla(giderler) - gelir;
      const n = Number(kat[key]) || 0;
      return {
        gun: x.gun, ay: x.ay, ad: x.ad, kim: x.kim, net,
        maliyetYazi: TL(topla(giderler)), gelirYazi: gelir ? TL(gelir) : '—', netYazi: TL(net),
        katilimci: kat[key] ?? '',
        katilimciYaz: (e) => { const v = e.target.value; this.setState((s) => ({ katilimci: { ...s.katilimci, [key]: v } })); },
        kisiBasi: n > 0 ? TL(net / n) : '—',
        kalemler: hareketler.filter((h) => h.etk === key).sort((a, b) => a.tarih.localeCompare(b.tarih) || a.id - b.id)
          .map((h) => ({ aciklama: h.aciklama, tutarYazi: `${h.tur === 'gelir' ? '+' : '−'}${TL(h.tutar)}`, kasa: KASA[h.kasa] })),
        kalemYok: !hareketler.some((h) => h.etk === key),
        hareketGor: () => this.setState({ mGorunum: 'hareketler', mEtk: key, mFiltre: 'tumu' }),
      };
    });
    const etkNet = etkMaliyet.reduce((t, e) => t + e.net, 0);
    const uye = aidatH.length;
    const etkOzetMetin = `Bu ay ${etkMaliyet.length} etkinliğin kulübe toplam maliyeti ${TL(etkNet)}.`
      + (uye ? ` ${uye} aidat ödemesine bölününce üye başına ${TL(etkNet / uye)}; genel giderlerle birlikte ${TL((etkNet + genelGider) / uye)} (aidat ${this.AIDAT_YAZI} TL).` : '');

    const dagilim = (xs) => {
      const m = {};
      xs.forEach((h) => { m[h.kategori] = (m[h.kategori] || 0) + h.tutar; });
      const satirlar = Object.entries(m).sort((a, b) => b[1] - a[1]);
      const toplam = topla(xs) || 1;
      const enBuyuk = satirlar.length ? satirlar[0][1] : 1;
      return satirlar.map(([ad, t]) => ({
        ad, tutarYazi: TL(t), yuzde: `%${Math.round((t * 100) / toplam)}`, ipucu: `${ad}: ${TL(t)}`,
        cubuk: `height:10px;background:#111111;border-radius:4px;width:${Math.max(2, (t * 100) / enBuyuk)}%`,
      }));
    };
    const ayBasi = `${mAy}-01`;
    const kasaTablo = ['banka', 'nakit'].map((k) => {
      const acilis = bakiye(k, (h) => h.tarih < ayBasi);
      const giren = ayH.reduce((t, h) => t + Math.max(0, etki(h, k)), 0);
      const cikan = ayH.reduce((t, h) => t + Math.max(0, -etki(h, k)), 0);
      return { ad: KASA[k], acilis: TL(acilis), giren: TL(giren), cikan: TL(cikan), kapanis: TL(acilis + giren - cikan) };
    });

    const mForm = this.state.mForm;
    const mEtkSecenek = [{ id: '', ad: 'Genel' }, ...etkGorunum.filter((x) => mForm.tarih && x.tarih.startsWith(mForm.tarih.slice(0, 7)))
      .map((x) => ({ id: `${x.tarih}|${x.ad}`, ad: `${x.gun}.${x.tarih.slice(5, 7)} ${x.ad}` }))]
      .map((o) => ({
        ...o, sinif: o.id === mForm.etk ? 'fc-sekme fc-sekme-aktif' : 'fc-sekme',
        sec: () => this.setState((s) => ({ mForm: { ...s.mForm, etk: o.id } })),
      }));
    const mTurler = [{ id: 'gider', ad: 'Gider' }, { id: 'gelir', ad: 'Gelir' }, { id: 'aktarim', ad: 'Aktarım' }].map((t) => ({
      ...t, sinif: t.id === mForm.tur ? 'fc-sekme fc-sekme-aktif' : 'fc-sekme',
      sec: () => this.setState((s) => ({ mForm: { ...s.mForm, tur: t.id, kategori: this.mTurKategori(t.id) }, mHata: '' })),
    }));
    const mGorunum = this.state.mGorunum;

    // ENVANTER
    const envanter = this.state.envanter;
    const GIRIS_AD = { satin: 'Satın alındı', firma: 'Firmadan geldi', diger: 'Diğer' };
    const GIRIS_ROZET = { satin: AKTIF, firma: BEKLER, diger: TASLAK };
    const eForm = this.state.eForm;
    const eFiltre = this.state.eFiltre;
    const miktarDegis = (id, fark) => this.setState((s) => ({
      envanter: s.envanter.map((x) => (x.id === id ? { ...x, adet: Math.max(0, x.adet + fark) } : x)),
    }));
    // Envanter fotoğrafı: afişlerle aynı depoya yüklenir (herkese açık adres); kalem satırı olağan senkronla güncellenir
    const fotoAl = (ev, bitti) => {
      const dosya = ev.target.files && ev.target.files[0];
      if (!dosya) return;
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(dosya.type)) return this.setState({ eMesaj: 'Fotoğraf JPG, PNG ya da WEBP olmalı.', eHata: '' });
      if (dosya.size > 5 * 1024 * 1024) return this.setState({ eMesaj: 'Fotoğraf 5 MB\'tan büyük.' });
      if (!window.FCAfisYukle) return bitti(URL.createObjectURL(dosya));
      this.setState({ eMesaj: 'Fotoğraf yükleniyor…' });
      window.FCAfisYukle(dosya).then(bitti, (h) => this.setState({ eMesaj: `Yüklenemedi: ${h.message}` }));
    };
    const eDusumKalem = this.state.eDusum ? envanter.find((x) => x.id === this.state.eDusum.id) : null;
    const eSatirlar = envanter.filter((x) => eFiltre === 'tumu' || x.giris === eFiltre)
      .sort((a, b) => b.tarih.localeCompare(a.tarih) || b.id - a.id)
      .map((x) => ({
        ad: x.ad, kategori: x.kategori, girisAd: GIRIS_AD[x.giris], rozet: GIRIS_ROZET[x.giris], tarihYazi: tarihYaz(x.tarih),
        alt: [x.konum, x.not, this.state.eDusulen[x.id] ? `${this.state.eDusulen[x.id]} ${x.birim} düşüldü (hasarlı / kullanılamaz)` : '',
          window.FC && window.FC.satilan && window.FC.satilan[x.id] ? `${window.FC.satilan[x.id]} ${x.birim} satıldı (etkinlik ürünü)` : ''].filter(Boolean).join(' · '),
        kaynak: x.giris === 'satin' ? (x.tutar ? `${TL(x.tutar)} · ${KASA[x.kasa]}` : '—')
          : x.giris === 'firma' ? `${x.firma}${x.karsilik ? ` · karşılığı: ${x.karsilik}` : ''}` : x.kaynak,
        miktar: `${x.adet} ${x.birim}`, bitti: x.adet === 0,
        azalt: () => miktarDegis(x.id, -1), arttir: () => miktarDegis(x.id, 1),
        dus: () => this.setState({ eDusum: { id: x.id, adet: '1', neden: 'hasarli', not: '' }, eMesaj: '' }), dusEtiket: `${x.ad}: hasarlı / kullanılamaz düş`,
        duzenleEtiket: `${x.ad}: düzenle`,
        duzenle: () => {
          this.setState({ eFormAcik: true, eDuz: x.id, eMesaj: '', eHata: '', eForm: { ...this.EBOS, giris: x.giris, ad: x.ad, kategori: x.kategori,
            adet: String(x.adet), birim: x.birim, tarih: x.tarih, konum: x.konum || '', tutar: x.tutar ? String(x.tutar) : '', kasa: x.kasa || 'banka',
            muhasebe: false, firma: x.firma || '', karsilik: x.karsilik || '', kaynak: x.kaynak || '', not: x.not || '', foto: x.foto || '' } });
          requestAnimationFrame(() => { const f = document.querySelector('form h3'); if (f) f.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
        },
        azaltEtiket: `${x.ad} miktarını azalt`, arttirEtiket: `${x.ad} miktarını arttır`,
        foto: x.foto || '', fotoVar: !!x.foto, fotoYok: !x.foto, fotoEtiket: `${x.ad}: fotoğraf ${x.foto ? 'değiştir' : 'ekle'}`,
        fotoSec: (ev) => fotoAl(ev, (url) => this.setState((s) => ({ envanter: s.envanter.map((y) => (y.id === x.id ? { ...y, foto: url } : y)),
          eMesaj: `“${x.ad}” fotoğrafı kaydedildi ✓` }))),
      }));
    const firmaKalem = envanter.filter((x) => x.giris === 'firma');
    const satinKalem = envanter.filter((x) => x.giris === 'satin');
    const eOzet = [
      { baslik: 'Toplam kalem', sayi: String(envanter.length), alt: `${envanter.filter((x) => x.adet > 0).length} kalem elde var` },
      { baslik: 'Satın alınan', sayi: TL(satinKalem.reduce((t, x) => t + (x.tutar || 0), 0)), alt: `${satinKalem.length} kalem için ödenen` },
      { baslik: 'Firmalardan gelen', sayi: String(firmaKalem.length), alt: `${new Set(firmaKalem.map((x) => x.firma)).size} firmadan` },
      { baslik: 'Tükenen', sayi: String(envanter.filter((x) => x.adet === 0).length), alt: 'Yeniden alınması gerekebilir' },
    ];
    // E-POSTA ŞABLONLARI
    const sablonlar = this.state.sablonlar;
    const sSec = sablonlar.find((s) => s.id === this.state.sSecili) || sablonlar[0];
    const sGuncelle = (alan) => (e) => {
      const v = e.target.value;
      this.setState((s) => ({ sablonlar: s.sablonlar.map((x) => (x.id === sSec.id ? { ...x, [alan]: v } : x)), sMesaj: '' }));
    };
    const doldur = (t) => t.replace(/\{(\w+)\}/g, (m, k) => (this.ORNEK[k] !== undefined ? this.ORNEK[k] : m));
    return {
      epostaSekme: sekme === 'eposta',
      ep2: window.FCEpostaGorunum ? window.FCEpostaGorunum(this) : { saglikVar: false, saglikSatirlari: [], kuyruk: [], kuyrukYok: true, kuyrukOzet: '' },
      csvVar: !!window.FCUyeCsv, csvIndir: () => window.FCUyeCsv(),
      sListe: sablonlar.map((s) => ({
        ad: s.ad, durum: s.acik ? (s.gun ? `Açık · ${s.gun} ${s.gunYazi.replace(' gönderilsin', '')}` : 'Açık') : 'Kapalı',
        stil: `text-align:left;border:0;border-radius:10px;padding:12px 14px;min-height:44px;font-family:Figtree,sans-serif;${s.id === sSec.id ? 'background:#111111;color:#FFFFFF' : 'background:transparent;color:#111111'}`,
        sec: () => this.setState({ sSecili: s.id, sMesaj: '' }),
      })),
      sSec: { ...sSec, gunlu: !!sSec.gun },
      sAlanlar: sSec.alanlar.map((k) => ({
        etiket: `{${k}} · ${this.ALAN_AD[k]}`,
        ekle: () => this.setState((s) => ({ sablonlar: s.sablonlar.map((x) => (x.id === sSec.id ? { ...x, metin: `${x.metin}{${k}}` } : x)) })),
      })),
      sKonuYaz: sGuncelle('konu'), sMetinYaz: sGuncelle('metin'),
      sGunYaz: (e) => { const v = Math.min(14, Math.max(1, Number(e.target.value) || 1)); this.setState((s) => ({ sablonlar: s.sablonlar.map((x) => (x.id === sSec.id ? { ...x, gun: v } : x)) })); },
      sAcikDegis: () => this.setState((s) => ({ sablonlar: s.sablonlar.map((x) => (x.id === sSec.id ? { ...x, acik: !x.acik } : x)), sMesaj: '' })),
      sKaydet: () => this.setState({ sMesaj: `“${sSec.ad}” şablonu kaydedildi.` }),
      sDeneme: () => {
        if (!window.FCEpostaDeneme) return this.setState({ sMesaj: 'Önizlemede mail gönderilmez.' });
        this.setState({ sMesaj: 'Gönderiliyor…' });
        window.FCEpostaDeneme(sSec)
          .then((adres) => this.setState({ sMesaj: `Deneme maili ${adres} adresine sıraya alındı; bir dakika içinde gelir.` }))
          .catch((h) => this.setState({ sMesaj: h.message }));
      },
      sSifirla: () => this.setState((s) => ({
        sablonlar: s.sablonlar.map((x) => (x.id !== sSec.id ? x : window.FC
          ? { ...x, konu: x.varsayilanKonu, metin: x.varsayilanMetin }
          : { ...this.SABLONLAR.find((o) => o.id === x.id) })),
        sMesaj: 'Şablon ilk hâline döndü.',
      })),
      sOnizKonu: doldur(sSec.konu), sOnizMetin: doldur(sSec.metin),
      sMesaj: this.state.sMesaj,
      envanterSekme: sekme === 'envanter',
      eOzet, eSatirlar, eYok: !eSatirlar.length,
      // Hasarlı / kullanılamaz / kayıp: adet düşer, kayıt envanter_dusumleri'ne (yonetim.js FCEnvanterDusum)
      eDusumVar: !!eDusumKalem, eDusumKalem: eDusumKalem || {}, eDusum: this.state.eDusum || {}, eDusumHata: this.state.eDusumHata,
      eDusumAlan: Object.fromEntries(['adet', 'neden', 'not'].map((k) => [k, (e) => { const v = e.target.value; this.setState((s) => ({ eDusum: { ...s.eDusum, [k]: v }, eDusumHata: '' })); }])),
      eDusumKapat: () => this.setState({ eDusum: null, eDusumHata: '' }),
      eDusumKaydet: () => {
        const d = this.state.eDusum;
        const n = Number(d.adet);
        if (!(n > 0)) return this.setState({ eDusumHata: 'Kaç tane düşüleceğini yazın.' });
        if (n > eDusumKalem.adet) return this.setState({ eDusumHata: `Envanterde ${eDusumKalem.adet} ${eDusumKalem.birim} var; en çok o kadar düşülebilir.` });
        const NEDEN = { hasarli: 'hasarlı', kullanilamaz: 'kullanılamaz', kayip: 'kayıp' };
        const bitir = () => this.setState((s) => ({
          envanter: s.envanter.map((x) => (x.id === d.id ? { ...x, adet: x.adet - n } : x)), eDusum: null, eDusumHata: '',
          eDusulen: { ...s.eDusulen, [d.id]: (s.eDusulen[d.id] || 0) + n },
          eMesaj: `“${eDusumKalem.ad}”: ${n} ${eDusumKalem.birim} ${NEDEN[d.neden]} olarak envanterden düşüldü.`,
        }));
        if (!window.FCEnvanterDusum) return bitir();
        window.FCEnvanterDusum({ envanter_id: d.id, adet: n, neden: d.neden, notlar: d.not.trim() || null }).then(bitir, (h) => this.setState({ eDusumHata: h.message }));
      },
      eFiltreler: secimler([{ id: 'tumu', ad: 'Tümü' }, { id: 'satin', ad: 'Satın alınan' }, { id: 'firma', ad: 'Firmalardan' }, { id: 'diger', ad: 'Diğer' }], eFiltre, 'eFiltre'),
      eGirisler: [{ id: 'satin', ad: 'Satın alındı' }, { id: 'firma', ad: 'Firmadan geldi' }, { id: 'diger', ad: 'Diğer' }].map((t) => ({
        ...t, sinif: t.id === eForm.giris ? 'fc-sekme fc-sekme-aktif' : 'fc-sekme',
        sec: () => this.setState((s) => ({ eForm: { ...s.eForm, giris: t.id }, eHata: '' })),
      })),
      eSatin: eForm.giris === 'satin', eFirma: eForm.giris === 'firma', eDiger: eForm.giris === 'diger',
      eFormAcik: this.state.eFormAcik, eForm, eAlan: this.eAlan, eKaydet: this.eKaydet, eHata: this.state.eHata, eMesaj: this.state.eMesaj,
      eFormAc: () => this.setState({ eFormAcik: true, eDuz: null, eMesaj: '', eHata: '', eForm: { ...this.EBOS } }),
      eFormKapat: () => this.setState({ eFormAcik: false, eDuz: null, eForm: { ...this.EBOS }, eHata: '' }),
      eYeniKalem: this.state.eDuz == null, eFormBaslik: this.state.eDuz == null ? 'Envanter girişi' : 'Kalemi düzenle',
      eKaydetYazi: this.state.eDuz == null ? 'Kaydet' : 'Değişiklikleri kaydet',
      eMuhasebeDegis: () => this.setState((s) => ({ eForm: { ...s.eForm, muhasebe: !s.eForm.muhasebe } })),
      eFotoVar: !!eForm.foto,
      eFotoSec: (ev) => fotoAl(ev, (url) => this.setState((s) => ({ eForm: { ...s.eForm, foto: url }, eMesaj: '' }))),
      eFotoKaldir: () => this.setState((s) => ({ eForm: { ...s.eForm, foto: '' } })),
      sonOdemeler,
      kartRozet: `Bu ay ${buAyKart.length} kart ödemesi`,
      anaMesaj: this.state.anaMesaj,
      elden, eldenAlan, eldenAcik: elden.acik,
      eldenAc: () => this.setState((s) => ({ elden: { ...s.elden, acik: true, hata: '' }, anaMesaj: '' })),
      eldenKapat: () => this.setState({ elden: { acik: false, ad: '', tutar: this.AIDAT_YAZI, tarih: BUGUN, hata: '' } }),
      // Üye listeden seçilir ("Ad Soyad · FC-U-0001"); kod yoksa ad tek bir üyeye denk gelmeli
      uyeSecenekleri: elden.acik ? (() => {
        const q = elden.ad.trim().toLocaleLowerCase('tr');
        const hepsi = this.DEMO.kisiler.map((k) => `${k.ad} · ${k.kod}`);
        return (q ? hepsi.filter((x) => x.toLocaleLowerCase('tr').includes(q)) : hepsi).slice(0, 50);
      })() : [],
      eldenKaydet: (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (this.eldenYaziliyor) return;
        const hata = (metin) => this.setState((s) => ({ elden: { ...s.elden, hata: metin } }));
        const tutar = window.FCSayi(elden.tutar) ?? NaN;
        const yazi = elden.ad.trim();
        if (!yazi) return hata('Üyeyi listeden seçin.');
        const kodu = /FC-U-\d+/i.exec(yazi);
        const adlar = this.DEMO.kisiler.filter((k) => k.ad.toLocaleLowerCase('tr') === yazi.toLocaleLowerCase('tr'));
        const uye = kodu ? this.DEMO.kisiler.find((k) => k.kod === kodu[0].toUpperCase()) : adlar.length === 1 ? adlar[0] : null;
        if (!uye) return hata(adlar.length > 1 ? 'Bu adla birden çok üye var; listeden kodlu olanı seçin.' : 'Üye bulunamadı; listeden seçin.');
        if (!(tutar > 0)) return hata('Tutarı yazın.');
        const tarih = elden.tarih || BUGUN;
        const kapali = { acik: false, ad: '', tutar: this.AIDAT_YAZI, tarih: BUGUN, hata: '' };
        if (window.FCEldenOdeme) {
          this.eldenYaziliyor = true;
          hata('Kaydediliyor…');
          window.FCEldenOdeme(uye.id, tutar, tarih)
            .then((r) => this.setState((s) => ({
              hareketler: [...s.hareketler, r.hareket], elden: kapali,
              anaMesaj: `${r.ad} için ${tutar.toLocaleString('tr-TR')} TL elden ödeme nakit kasaya yazıldı; üyelik ${tYaz(r.bitis)} tarihine kadar uzadı.`,
            })))
            .catch((h) => hata(h.message))
            .finally(() => { this.eldenYaziliyor = false; });
          return;
        }
        // Tasarım önizlemesi: yalnız ekranda
        this.setState((s) => ({
          hareketler: [...s.hareketler, {
            id: Date.now(), tarih, tur: 'gelir', kategori: 'Aidat', kasa: 'nakit', hedef: '', etk: '', tutar,
            aciklama: `Aidat · ${uye.ad}`, otomatik: false, odeme: 'elden', belge: '',
          }],
          elden: kapali,
          anaMesaj: `${uye.ad} için ${tutar.toLocaleString('tr-TR')} TL elden ödeme nakit kasaya yazıldı; üyelik 30 gün uzadı.`,
        }));
      },
      muhasebeSekme: sekme === 'muhasebe',
      kasalar, aylar, ayOzet, hareketSatirlari, hareketGruplari, etkMaliyet, etkOzetMetin, kasaTablo,
      hareketYok: !hareketSatirlari.length,
      faturaRehberi: mFiltre === 'fatura',
      hareketYokMetin: mFiltre === 'fatura' ? 'Faturası kesilecek gelir yok ✓' : mEtk ? 'Bu etkinliğe bu türde kayıt yok.' : 'Bu ay bu türde kayıt yok.',
      ...(() => {
        // Etkinlik seçme penceresi: yaklaşanlar (yakından uzağa), sonra geçmiş (yeniden eskiye)
        const P = this.state.etkPencere;
        const ara = String(this.state.etkPencereAra || '').toLocaleLowerCase('tr');
        const ad = (key) => { const x = etkGorunum.find((y) => `${y.tarih}|${y.ad}` === key); return x ? `${x.ad} · ${tarihYaz(x.tarih)}` : ''; };
        const secili = P === 'form' ? mForm.etk : mEtk;
        const sec = (key) => (P === 'form'
          ? this.setState((st) => ({ mForm: { ...st.mForm, etk: key }, etkPencere: null, etkPencereAra: '' }))
          : this.setState({ mEtk: key, mGorunum: 'hareketler', etkPencere: null, etkPencereAra: '' }));
        const satir = (x) => {
          const key = `${x.tarih}|${x.ad}`;
          return { ad: x.ad, tarih: tarihYaz(x.tarih), sec: () => sec(key),
            stil: `display:flex;justify-content:space-between;gap:10px;align-items:center;text-align:left;font:inherit;color:#111111;background:${key === secili ? '#F0F0EE' : '#FFFFFF'};border:${key === secili ? '2.5px' : '1.5px'} solid #111111;border-radius:10px;padding:10px 12px;min-height:44px;cursor:pointer` };
        };
        const uyan = etkGorunum.filter((x) => !ara || `${x.ad} ${tarihYaz(x.tarih)}`.toLocaleLowerCase('tr').includes(ara));
        const yaklasan = uyan.filter((x) => x.tarih >= BUGUN).map(satir);
        const gecmis = uyan.filter((x) => x.tarih < BUGUN).reverse().map(satir);
        return {
          etkPencereAcik: !!P, etkPencereAra: this.state.etkPencereAra || '', etkPencereGenel: P === 'form',
          etkPencereAraYaz: (e) => this.setState({ etkPencereAra: e.target.value }),
          etkPencereKapat: () => this.setState({ etkPencere: null, etkPencereAra: '' }),
          etkPencereGenelSec: () => sec(''),
          etkPencereGruplar: [{ ad: `Yaklaşan · ${yaklasan.length}`, liste: yaklasan, bos: !yaklasan.length }, { ad: `Geçmiş · ${gecmis.length}`, liste: gecmis, bos: !gecmis.length }],
          mEtkAd: mEtk ? ad(mEtk) : 'Tüm kayıtlar',
          mEtkPencereAc: () => this.setState({ etkPencere: 'filtre', etkPencereAra: '' }),
          mEtkTemizle: () => this.setState({ mEtk: '' }),
          mFormEtkAd: mForm.etk ? ad(mForm.etk) : 'Genel', mFormEtkVar: !!mForm.etk,
          mFormEtkPencereAc: () => this.setState({ etkPencere: 'form', etkPencereAra: '' }),
          mFormEtkGenel: () => this.setState((st) => ({ mForm: { ...st.mForm, etk: '' } })),
        };
      })(),
      mEtkSecili: !!mEtk,
      mEtkOzet: (() => {
        if (!mEtk) return {};
        const giren = topla(etkH.filter((h) => h.tur === 'gelir'));
        const cikan = topla(etkH.filter((h) => h.tur === 'gider'));
        const n = Number(kat[mEtk]) || 0;
        const [t, ad] = mEtk.split('|');
        return {
          baslik: `${ad} · ${tarihYaz(t)}`, adet: `${etkH.length} kayıt${n ? ` · ${n} katılımcı` : ''}`,
          giren: TL(giren), cikan: TL(cikan), net: TL(cikan - giren), kisiBasi: n ? TL((cikan - giren) / n) : '—',
        };
      })(),
      etkYok: !etkMaliyet.length,
      giderDagilim: dagilim(giderH), giderYok: !giderH.length,
      gelirDagilim: dagilim([...aidatH, ...digerGelirH]), gelirYok: !gelirTop,
      mGorunumler: secimler([{ id: 'hareketler', ad: 'Hareketler' }, { id: 'etkinlik', ad: 'Etkinlik maliyetleri' }, { id: 'ozet', ad: 'Aylık özet' }], mGorunum, 'mGorunum'),
      gHareketler: mGorunum === 'hareketler', gEtkinlik: mGorunum === 'etkinlik', gOzet: mGorunum === 'ozet',
      mFiltreler: secimler([{ id: 'tumu', ad: 'Tümü' }, { id: 'gelir', ad: 'Gelir' }, { id: 'gider', ad: 'Gider' }, { id: 'aktarim', ad: 'Aktarım' },
        { id: 'fatura', ad: `Faturası kesilecek (${faturasiz.length})` }], mFiltre, 'mFiltre'),
      mFormAcik: this.state.mFormAcik, mForm, mAlan: this.mAlan, mKaydet: this.mKaydet,
      mEnvDegis: (e) => { const v = !!e.target.checked; this.setState((s) => ({ mForm: { ...s.mForm, envantere: v, eAd: v && !s.mForm.eAd ? s.mForm.aciklama : s.mForm.eAd }, mHata: '' })); }, mHata: this.state.mHata, mMesaj: this.state.mMesaj,
      mFormBaslik: { gider: 'Gider ekle', gelir: 'Gelir ekle', aktarim: 'Kasalar arası aktar' }[mForm.tur],
      mGider: mForm.tur === 'gider', mGelir: mForm.tur === 'gelir', mAktarim: mForm.tur === 'aktarim', mAktarimDegil: mForm.tur !== 'aktarim',
      mTurler, mEtkSecenek,
      mGiderAc: () => this.mFormAc('gider'), mGelirAc: () => this.mFormAc('gelir'), mAktarAc: () => this.mFormAc('aktarim'),
      mFormKapat: () => this.setState({ mFormAcik: false, mForm: { ...this.MBOS }, mHata: '' }),
      girisEkrani: !girildi,
      panel: girildi,
      // Üye girişi akışı (önizleme): geçici şifre FC-4821 ile girilince yeni şifre istenir
      adimGiris: this.state.adim === 'giris',
      adimGecici: this.state.adim === 'gecici',
      adimGonderildi: this.state.adim === 'gonderildi',
      adimYeniSifre: this.state.adim === 'yeniSifre',
      eposta: this.state.eposta, sifre: this.state.sifre, yeni1: this.state.yeni1, yeni2: this.state.yeni2,
      girisHata: this.state.girisHata,
      epostaYaz: (e) => this.setState({ eposta: e.target.value, girisHata: '' }),
      sifreYaz: (e) => this.setState({ sifre: e.target.value, girisHata: '' }),
      yeni1Yaz: (e) => this.setState({ yeni1: e.target.value, girisHata: '' }),
      yeni2Yaz: (e) => this.setState({ yeni2: e.target.value, girisHata: '' }),
      geciciIste: () => this.setState({ adim: 'gecici', girisHata: '' }),
      girisDon: () => this.setState({ adim: 'giris', girisHata: '' }),
      geciciGonder: () => {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.state.eposta.trim())) return this.setState({ girisHata: 'Geçerli bir e-posta yaz.' });
        window.FCSifreBaglantisi(this.state.eposta.trim())
          .then(() => this.setState({ adim: 'gonderildi', sifre: '', girisHata: '' }))
          .catch((h) => this.setState({ girisHata: h.message }));
      },
      onizlemeGiris: () => this.setState({ girildi: true, sekme: 'ana', girisHata: '', eposta: 'forestcluburla@gmail.com' }),
      girisYap: () => {
        const { eposta, sifre, hatirla } = this.state;
        if (!eposta.trim() || !sifre) return this.setState({ girisHata: 'E-posta ve şifreni yaz.' });
        this.setState({ girisHata: 'Giriş yapılıyor…' });
        window.FCGiris(eposta.trim(), sifre, hatirla).catch((h) => this.setState({ girisHata: h.message }));
      },
      sifreKaydet: () => {
        const { yeni1, yeni2 } = this.state;
        if (yeni1.length < 8 || !/\d/.test(yeni1)) return this.setState({ girisHata: 'Şifre en az 8 karakter olmalı ve bir rakam içermeli.' });
        if (yeni1 !== yeni2) return this.setState({ girisHata: 'İki şifre aynı değil.' });
        window.FCSifreKaydet(yeni1).catch((h) => this.setState({ girisHata: h.message }));
      },
      cikis: () => { window.FCCikis(); },
      hatirla: this.state.hatirla,
      hatirlaDegis: () => this.setState((s) => ({ hatirla: !s.hatirla })),
      etkinlikSec: () => this.setState({ sekme: 'etkinlikler', formAcik: true, eklendiMesaj: '' }),
      // Aylık dosya (CSV) önizleme ve ekleme
      csvSec: (ev) => {
        const f = ev.target.files && ev.target.files[0];
        ev.target.value = '';
        if (!f) return;
        f.text().then((t) => {
          const r = this.csvCoz(t);
          if (r.hata) return this.setState({ csv: null, eklendiMesaj: `Dosya okunamadı: ${r.hata}` });
          this.setState({ csv: r.satirlar, eklendiMesaj: '' });
        });
      },
      aylikVar: !!this.state.csv,
      csvBaslik: this.state.csv ? `Dosyadan ${this.state.csv.length} satır · ${this.state.csv.filter((c) => c.etk).length} etkinlik eklenmeye hazır` : '',
      csvSatirlar: (this.state.csv || []).map((c) => ({
        no: String(c.no), tarih: c.etk ? tYaz(c.etk.tarih) : '', ad: c.etk ? c.etk.ad : '', kontenjan: c.etk ? String(c.etk.kontenjan) : '',
        min: c.etk && c.etk.min ? String(c.etk.min) : '—',
        bilet: c.etk ? (c.etk.satis ? `${c.etk.satis.fiyat.toLocaleString('tr-TR')} TL · ${{ ucretsiz: 'üyelere ücretsiz', yuzde50: 'üyelere %50', tam: 'üyelere tam' }[c.etk.satis.uye]}` : 'Satış yok · üyelere ücretsiz') : '',
        durum: c.hata ? `Eklenmeyecek: ${c.hata}` : 'Hazır ✓', stil: c.hata ? 'color:#82301F;font-weight:600' : 'font-weight:600',
      })),
      csvEklenemez: !(this.state.csv || []).some((c) => c.etk),
      csvEkleYazi: `${(this.state.csv || []).filter((c) => c.etk).length} etkinliği ekle`,
      csvVazgec: () => this.setState({ csv: null }),
      csvEkle: () => this.setState((s) => {
        const yeni = (s.csv || []).filter((c) => c.etk).map((c) => c.etk);
        const kayitlar = { ...s.kayitlar };
        yeni.forEach((e) => { kayitlar[`${e.tarih}|${e.ad}`] = { kontenjan: e.kontenjan, kayitli: [], bekleme: [], gelen: [] }; });
        return { etkinlikler: [...s.etkinlikler, ...yeni], kayitlar, csv: null, eklendiMesaj: `${yeni.length} etkinlik eklendi; sitede ve üye panelinde görünür.` };
      }),
      basvurularaGit: () => this.setState((st) => ({ sekme: 'basvurular', bvrAcik: { ...(st.bvrAcik || {}), dekont: true, bilet: true } })),
      formAc: () => this.setState({ formAcik: true, eklendiMesaj: '', duzKey: null, form: { ...this.BOS }, afisDurum: '' }),
      formKapat: () => this.setState({ formAcik: false, form: { ...this.BOS }, formHata: '', duzKey: null, afisDurum: '' }),
      formBaslik: this.state.duzKey ? 'Etkinliği düzenle' : 'Yeni etkinlik', duzenlemede: !!this.state.duzKey,
      afisVar: !!this.state.form.afis, afisDurum: this.state.afisDurum || '',
      afisSec: (ev) => {
        const dosya = ev.target.files && ev.target.files[0];
        if (!dosya) return;
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(dosya.type)) return this.setState({ afisDurum: 'Afiş JPG, PNG ya da WEBP olmalı.' });
        if (dosya.size > 5 * 1024 * 1024) return this.setState({ afisDurum: 'Afiş 5 MB\'tan büyük; küçültüp tekrar deneyin.' });
        if (!window.FCAfisYukle) return this.setState((s) => ({ form: { ...s.form, afis: URL.createObjectURL(dosya) }, afisDurum: 'Önizleme: afiş kaydedilmez.' }));
        this.setState({ afisDurum: 'Yükleniyor…' });
        window.FCAfisYukle(dosya).then((url) => this.setState((s) => ({ form: { ...s.form, afis: url }, afisDurum: 'Afiş yüklendi ✓ Etkinliği kaydetmeyi unutmayın.' })),
          (h) => this.setState({ afisDurum: `Yüklenemedi: ${h.message}` }));
      },
      afisKaldir: () => this.setState((s) => ({ form: { ...s.form, afis: '' }, afisDurum: '' })),
      formAcik: this.state.formAcik,
      form: this.state.form,
      alan: this.alan,
      kaydet: this.kaydet,
      formHata: this.state.formHata,
      eklendiMesaj: this.state.eklendiMesaj,
      yaklasanEtk: etkGorunum.filter((x) => x.tarih >= BUGUN).map((x) => {
        const key = `${x.tarih}|${x.ad}`;
        const k = this.state.kayitlar[key];
        const ozelDurum = this.state.etkDurum[key];
        return {
          ...x,
          afisVar: !!x.afis, afis: x.afis || '',
          durum: ozelDurum || x.durum, rozet: ozelDurum ? DOLDU : x.rozet,
          kayitYazi: k ? (() => {
            const sat = x.satis ? x.satis.satilan : 0;
            const tn = k.tanisma || 0;
            const bos = k.kontenjan - k.kayitli.length - sat - tn;
            return `${k.kayitli.length} üye${sat ? ` + ${sat} bilet` : ''}${tn ? ` + ${tn} tanışma` : ''}${bos <= 0 ? ' · dolu' : ` · ${bos} yer var`}`;
          })() : 'Kayıt açılmadı',
          biletYazi: x.satis
            ? (() => {
              // Satış tutarı muhasebedeki gerçek bilet gelirinden (üye indirimi dahil); kayıt yoksa liste fiyatından
              const key = `${x.tarih}|${x.ad}`;
              const gercek = hareketler.filter((h) => h.etk === key && h.tur === 'gelir' && /katılım|Bilet/i.test(`${h.kategori || ''} ${h.aciklama || ''}`))
                .reduce((t, h) => t + Number(h.tutar || 0), 0);
              const tutar = gercek || x.satis.fiyat * x.satis.satilan;
              return `Bilet ${x.satis.fiyat.toLocaleString('tr-TR')} TL · ${{ ucretsiz: 'üyelere ücretsiz', yuzde50: 'üyelere %50', tam: 'üyelere tam fiyat' }[x.satis.uye]} · ${x.satis.satilan} satıldı (${tutar.toLocaleString('tr-TR')} TL)`;
            })()
            : 'Bilet satışı yok (yalnız üyeler)',
          beklemeYazi: k && k.bekleme.length ? `Bekleme listesi: ${k.bekleme.length}` : '',
          ...(() => {
            if (!x.min) return { minYazi: '', minStil: '' };
            const gelen = k ? k.kayitli.length + (x.satis ? x.satis.satilan : 0) + (k.tanisma || 0) : 0;
            const eksik = x.min - gelen;
            return { minYazi: eksik > 0 ? `Minimum ${x.min} kişi · ${eksik} kişi eksik` : `Minimum ${x.min} kişi · tamam ✓`,
              minStil: `flex: 1 1 100%; font-weight: 700; color: ${eksik > 0 ? '#82301F' : '#3A3A3A'}` };
          })(),
          kontenjan: k ? String(k.kontenjan) : '',
          // Kontenjan artınca bekleme listesinden sıradakiler kayda geçer (gerçekte "yer açıldı" maili gider)
          kontenjanYaz: (ev) => {
            const yeni = Math.max(1, Number(ev.target.value) || 1);
            if (window.FC) return this.setState((s) => ({ kayitlar: { ...s.kayitlar, [key]: { ...(s.kayitlar[key] || { kayitli: [], bekleme: [], gelen: [] }), kontenjan: yeni } } }));
            this.setState((s) => {
              const kk = s.kayitlar[key] || { kayitli: [], bekleme: [], gelen: [] };
              const bos = Math.max(0, yeni - kk.kayitli.length);
              return { kayitlar: { ...s.kayitlar, [key]: { ...kk, kontenjan: yeni, kayitli: [...kk.kayitli, ...kk.bekleme.slice(0, bos)], bekleme: kk.bekleme.slice(bos) } } };
            });
          },
          yoklamaAc: () => { this.setState({ etkPanel: { key, mod: 'yoklama' }, kod: '', kodMesaj: '' }); this.paneleKay(); },
          iptalAc: () => { this.setState({ etkPanel: { key, mod: 'iptal' }, iptal: { tur: 'ertele', tarih: '', neden: 'Yağmur / hava durumu', mesaj: '' }, iptalMesaj: '' }); this.paneleKay(); },
          duyuruDuzenle: () => this.setState({ sekme: 'eposta', sSecili: 'duyuru', sMesaj: '' }),
          // Paylaş: sitede bu etkinliğe giden bağlantı (WhatsApp / Instagram'a yapıştırılır)
          linkYazi: this.state.etkLinkKopya === key ? 'Kopyalandı ✓' : 'Paylaşım bağlantısı',
          linkKopyala: () => {
            const u = window.FCEtkinlikLink ? window.FCEtkinlikLink(key) : `${location.origin}/#etkinlik-${encodeURIComponent(key)}`;
            if (!u) return window.FC_ORTAK && window.FC_ORTAK.bildir('Etkinlik henüz kaydedilmedi; birkaç saniye sonra tekrar deneyin.', true);
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(() => this.setState({ etkLinkKopya: key }), () => window.prompt('Bağlantıyı kopyalayın:', u));
            else window.prompt('Bağlantıyı kopyalayın:', u);
          },
          // Sil (01.12.2026): duyurusuz, mailsiz; para izi olan etkinliği sunucu reddeder ("İptal / ertele" kullanılır)
          silAcik: this.state.silKey === key,
          silMesaj: this.state.silKey === key ? this.state.silMesaj || '' : '',
          silAc: () => this.setState({ silKey: key, silMesaj: '' }),
          silVazgec: () => this.setState({ silKey: null, silMesaj: '' }),
          silEvet: () => {
            const o = this.state.etkinlikler.find((z) => `${z.tarih}|${z.ad}` === key);
            if (!o) return;
            const at = (m) => { if (!m || !(key in m)) return m; const { [key]: _, ...kalan } = m; return kalan; };
            const bitir = () => this.setState((s) => ({
              etkinlikler: s.etkinlikler.filter((z) => `${z.tarih}|${z.ad}` !== key), kayitlar: at(s.kayitlar), etkDurum: at(s.etkDurum),
              silKey: null, silMesaj: '', etkPanel: s.etkPanel && s.etkPanel.key === key ? null : s.etkPanel, eklendiMesaj: `“${o.ad}” silindi; kimseye duyuru gitmedi.`,
            }));
            if (!window.FCEtkinlikSil || !o.id) return bitir();
            this.setState({ silMesaj: 'Siliniyor…' });
            window.FCEtkinlikSil(o.id).then(bitir, (h) => this.setState({ silMesaj: h.message }));
          },
          // Düzenle: aynı form (tarih ve ad da değişir)
          duzenle: () => {
            const o = this.state.etkinlikler.find((z) => `${z.tarih}|${z.ad}` === key);
            if (!o) return;
            this.setState({ formAcik: true, duzKey: key, formHata: '', eklendiMesaj: '', afisDurum: '', etkUrun: (window.FC && o.id && window.FC.etkUrun[o.id]) || [], form: {
              ...this.BOS, tarih: o.tarih, saat: o.saat || '', tur: o.tur, ad: o.ad, kim: o.kim || '', metin: o.metin || '', link: o.link || '',
              kontenjan: String(o.kontenjan), min: o.min ? String(o.min) : '', fiyat: o.satis ? String(o.satis.fiyat) : '', uye: o.satis ? o.satis.uye : 'ucretsiz', afis: o.afis || '',
            } });
            if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0, behavior: 'smooth' });
          },
        };
      }),
      gecmisEtk: etkGorunum.filter((x) => x.tarih < BUGUN).reverse().map((x, i) => ({
        ...x, anket: (() => { const a = this.DEMO.anket[`${x.tarih}|${x.ad}`]; return a && a.n ? `★ ${a.ort.toFixed(1).replace('.', ',')} · ${a.n} yanıt · ${this.state.kayitlar[`${x.tarih}|${x.ad}`].gelen.length} kişi geldi` : ''; })(),
      })),
      ...secilenEtkinlik,
      yaklasanYok: !etkGorunum.some((x) => x.tarih >= BUGUN),
      sekmeler,
      // Tasarım önizlemesine özel notlar canlıda görünmez
      onizleme: !window.FC,
      anaSayfa: sekme === 'ana',
      uyelerSekme: sekme === 'uyeler',
      etkinliklerSekme: sekme === 'etkinlikler',
      ...this.indirimKodlari(),
      ...this.urunlerGorunum(),
      urunlerSekme: sekme === 'urunler',
      ...this.aylikGorunum(),
      iletisimSekme: sekme === 'iletisim',
      formlarSekme: sekme === 'formlar',
      dugunStil: sekme === 'dugun' ? '' : 'display: none',
      planlamaStil: sekme === 'planlama' ? '' : 'display: none',
      ...this.minOnayGorunum(),
      ...this.formlarGorunum(),
      basvuruSekme: sekme === 'basvurular',
      bvr,
      // Başvurular: bölümler kapalı başlar, başlığa tıklayınca açılır
      ...(() => {
        const A = this.state.bvrAcik || {};
        const k = ['dekont', 'bilet', 'cagri', 'xmas', 'gonullu'];
        return {
          bvrAcik: Object.fromEntries(k.map((x) => [x, !!A[x]])),
          bvrAcikYazi: Object.fromEntries(k.map((x) => [x, A[x] ? 'true' : 'false'])),
          bvrOk: Object.fromEntries(k.map((x) => [x, A[x] ? '▲' : '▼'])),
          bvrAc: Object.fromEntries(k.map((x) => [x, () => this.setState((st) => ({ bvrAcik: { ...(st.bvrAcik || {}), [x]: !(st.bvrAcik || {})[x] } }))])),
          // Christmas Market başvuruları: özel formun cevapları (soru: cevap), en yeni üstte
          xm: (() => {
            const f = (this.state.formlar || []).find((x) => x.anahtar === '2454c7b8c5250e9309f22f2c7af9367a' || /christmas market/i.test(x.baslik || ''));
            if (!f) return { var: false, sayi: '0', yok: true, liste: [], durum: '', tablo: () => {} };
            const yazi = (v) => (Array.isArray(v) ? v.join(', ') : v == null ? '' : String(v));
            const liste = [...(f.yanitlar || [])].reverse().map((y) => ({
              ad: y.ad, tarih: y.tarih,
              satirlar: (f.sorular || []).map((q) => ({ soru: q.metin, cevap: yazi((y.cevaplar || {})[q.id]) })).filter((r) => r.cevap),
            }));
            return { var: true, sayi: String(liste.length), yok: !liste.length, liste, durum: f.acik ? 'Form açık' : 'Form kapalı',
              tablo: () => this.setState({ sekme: 'formlar', fmCevap: f.id }) };
          })(),
          ...(() => {
            const liste = window.FC ? (window.FC.gonulluler || []) : [{ id: 1, ad: 'Deniz Yılmaz', eposta: 'deniz@ornek.com', tel: '0532 000 00 00', alanlar: ['Mutfak / ikram'], notlar: 'Hafta sonları uygunum.', durum: 'yeni', created_at: '2026-10-29T10:00:00Z' }];
            void this.state.gnlSurum;  // durum değişince yeniden çiz
            return {
              gnlSayi: String(liste.filter((g) => g.durum === 'yeni').length), gnlYok: !liste.length,
              gnlListe: liste.map((g) => ({
                ad: g.ad, eposta: g.eposta, mailto: `mailto:${g.eposta}`, tel: g.tel || 'telefon yok', alanlar: (g.alanlar || []).join(', ') || 'alan seçilmedi',
                notlar: g.notlar || '', notVar: !!g.notlar, tarih: String(g.created_at || '').slice(0, 10).split('-').reverse().join('.'),
                dugme: g.durum === 'iletisim' ? 'İletişime geçildi ✓' : 'İletişime geçildi', sinif: g.durum === 'iletisim' ? 'fc-btn fc-btn-ikincil' : 'fc-btn',
                degis: () => {
                  const yeni = g.durum === 'iletisim' ? 'yeni' : 'iletisim';
                  if (!window.FCGonulluDurum) { g.durum = yeni; return this.setState((st) => ({ gnlSurum: (st.gnlSurum || 0) + 1 })); }
                  window.FCGonulluDurum(g.id, yeni).then(() => this.setState((st) => ({ gnlSurum: (st.gnlSurum || 0) + 1 })), (h) => window.FC_ORTAK.bildir(h.message, true));
                },
              })),
            };
          })(),
        };
      })(),
      ozet: [
        { baslik: 'Aktif üye', sayi: String(sayac.aktif), alt: `${this.DEMO.kisiler.filter((k) => k.bas && k.bas >= `${BUGUN_SABIT.slice(0, 7)}-01`).length} kişi bu ay katıldı · ${tumUyeler.length} kayıt` },
        // Kart kapalıyken ödemeler dekontla gelir: ana sayfada onay bekleyenler görünür
        kartKapali
          ? { baslik: 'Onay bekleyen dekont', sayi: String(Number(bvr.bekleyenSayi) + Number(bvr.biletSayi)), alt: `${bvr.bekleyenSayi} aidat · ${bvr.biletSayi} bilet · Başvurular sekmesinde` }
          : { baslik: 'Bu ay kart ödemesi', sayi: String(buAyKart.length), alt: `${TL(topla(buAyKart))} · kendiliğinden işlendi` },
        { baslik: 'Bu hafta biten üyelik', sayi: String(this.DEMO.kisiler.filter((k) => k.durum === 'aktif' && kalanGun(k.bitis) <= 7).length), alt: 'Yenileme hatırlatması kendiliğinden gider' },
        { baslik: 'Yaklaşan etkinlik', sayi: String(etkGorunum.filter((x) => x.tarih > BUGUN).length), alt: (() => { const y = etkGorunum.filter((x) => x.tarih > BUGUN); const sat = y.reduce((t, x) => t + (x.satis ? x.satis.satilan : 0), 0); return y.length ? `En yakını ${y[0].gun} ${y[0].ay.charAt(0)}${y[0].ay.slice(1).toLocaleLowerCase('tr')} · ${sat} bilet satıldı` : 'Planlanan yok'; })() },
      ],
      // Deneme sitesi: sabit örnek yerine bugünden sonraki ilk iki etkinlik (kayıt sayısıyla)
      bugunYazi: (() => { const [y, m, d] = BUGUN.split('-'); return `${Number(d)} ${AY_UZUN[Number(m) - 1]} ${y}`; })(),
      yaklasan: etkGorunum.filter((x) => x.tarih >= BUGUN).slice(0, 5).map((x) => {
        const k = this.state.kayitlar[`${x.tarih}|${x.ad}`];
        return { gun: x.gun, ay: x.ay, ad: x.ad, durum: k ? `${k.kayitli.length} kayıt · ${k.kontenjan} kişilik` : 'Kayıt açılmadı' };
      }),
      filtreler,
      uyeOzet: `${sayac.aktif} aktif · ${sayac.doldu + sayac.basvuru} pasif · toplam ${tumUyeler.length} kayıt`,
      arama: this.state.arama,
      aramaYaz: (e) => this.setState({ arama: e.target.value, uyeSayisi: 100 }),
      uyeDahaVar: uyeListesi.length > uyeGoster.length,
      uyeDahaYazi: `${uyeGoster.length} / ${uyeListesi.length} kişi gösteriliyor · ${Math.min(100, uyeListesi.length - uyeGoster.length)} kişi daha göster`,
      uyeDaha: () => this.setState((s) => ({ uyeSayisi: s.uyeSayisi + 100 })),
      uyeler: uyeGoster.map((u) => ({
        ...u, elden: () => this.setState((s) => ({ sekme: 'ana', anaMesaj: '', elden: { ...s.elden, acik: true, ad: `${u.ad} · ${u.kod}`, hata: '' } })),
        profilAc: () => this.profilAc(u.id),
        satirTikla: (e) => { if (!e.target.closest('button, a, input')) this.profilAc(u.id); },
      })),
      profilAcik: !!profilUye, profil: profilGorunum,
      ...(window.FCVeriTalepGorunum ? (() => {
        const g = window.FCVeriTalepGorunum();
        return { veriTalepVar: true, veriTalepOzet: g.talepOzet, veriTalepleri: g.talepler.map((t) => ({ ...t, tur: `Silme talebi · ${t.eposta}` })) };
      })() : {
        veriTalepVar: this.state.veriTalepleri.length > 0,
        veriTalepOzet: 'Önizleme: örnek talepler.',
        veriTalepleri: this.state.veriTalepleri.map((v) => {
        const son = new Date(`${v.tarih}T12:00:00Z`); son.setUTCDate(son.getUTCDate() + 30);
        return {
          ad: v.ad, tur: v.tur, tarih: v.tarih.split('-').reverse().join('.'), bekliyor: !v.tamam,
          durum: v.tamam ? 'Tamamlandı' : `Son gün ${son.toISOString().slice(0, 10).split('-').reverse().join('.')}`,
          rozet: v.tamam ? TASLAK : DOLDU,
          tamamla: () => this.setState((s) => ({ veriTalepleri: s.veriTalepleri.map((x) => (x.id === v.id ? { ...x, tamam: true } : x)) })),
          indir: () => window.alert('Önizleme: üyenin bütün verisi JSON dosyası olarak iner.'),
          sil: () => this.setState((s) => ({ veriTalepleri: s.veriTalepleri.map((x) => (x.id === v.id ? { ...x, tamam: true } : x)) })),
        };
        }),
      }),
      profilKapat: () => this.setState({ profilSecili: null }),
      profilElden: () => profilUye && this.setState((s) => ({ sekme: 'ana', anaMesaj: '', elden: { ...s.elden, acik: true, ad: `${profilUye.ad} · ${profilUye.kod}`, hata: '' } })),
      profilNotYaz: (e) => { const v = e.target.value; this.setState((s) => ({ notlar: { ...s.notlar, [s.profilSecili]: v } })); },
      profilBaglaMesaj: this.state.profilBaglaMesaj || 'Kendi üyeliğinizse basın; üst menüdeki “Üye paneli” ile şifresiz geçersiniz.',
      profilBagla: () => {
        const id = this.state.profilSecili;
        if (!window.FCUyeligiBagla) return this.setState({ profilBaglaMesaj: 'Önizlemede bağlanmaz.' });
        this.setState({ profilBaglaMesaj: 'Bağlanıyor…' });
        window.FCUyeligiBagla(id).then(() => this.setState({ profilBaglaMesaj: 'Bağlandı ✓ Artık “Üye paneli” ile doğrudan geçebilirsiniz.' }),
          (h) => this.setState({ profilBaglaMesaj: `Bağlanamadı: ${h.message}` }));
      },
      profilMuafDegis: (e) => { const v = e.target.checked; this.setState((s) => ({ muaflar: { ...s.muaflar, [s.profilSecili]: v } })); },
      ozelGunler,
      tanismaSunuluyor: this.state.tanismaSunuluyor,
      tanismaDegis: () => this.ayarDegis('tanismaSunuluyor', 'tanisma_acik', 'Tanışma bileti sitede'),
      // Tanışma kartları: liste boşsa numara denetlenmez (yalnız biçim); doluysa yalnız listedeki, kullanılmamış numara geçer
      tKartDurum: !this.state.tKart ? 'Kart listesi okunamadı.'
        : this.state.tKart.toplam ? `${this.state.tKart.toplam} kart yüklü, ${this.state.tKart.bos} tanesi henüz kullanılmadı. Yalnız bu numaralar kabul edilir.`
        : 'Kart listesi boş: şu an numara denetlenmiyor (yalnız biçimi). Basılı kartların numaralarını eklerseniz yalnız onlar geçer.',
      tKartMetin: this.state.tKartMetin, tKartMesaj: this.state.tKartMesaj,
      tKartYaz: (e) => this.setState({ tKartMetin: e.target.value, tKartMesaj: '' }),
      tKartEkle: () => {
        const metin = this.state.tKartMetin.trim();
        if (!metin) return this.setState({ tKartMesaj: 'Numaraları yazın.' });
        if (!window.FCTanismaKartEkle) return this.setState({ tKartMesaj: 'Önizleme: numaralar kaydedilmez.' });
        this.setState({ tKartMesaj: 'Kaydediliyor…' });
        window.FCTanismaKartEkle(metin).then((r) => this.setState({ tKart: { toplam: r.toplam, bos: r.bos }, tKartMetin: '', tKartMesaj: `${r.eklenen} yeni numara eklendi ✓` }),
          (h) => this.setState({ tKartMesaj: h.message }));
      },
      kartOdeme: this.state.kartOdeme,
      kartOdemeDegis: () => this.ayarDegis('kartOdeme', 'kart_odeme', 'Kartla ödeme'),
      ilt: this.state.ilt, iltMesaj: this.state.iltMesaj,
      yakinda: this.state.yakinda,
      yakindaNot: this.state.yakinda
        ? 'Açık: ana sayfada “Yakında yayındayız” kapağı var, site tıklanamaz; üyelik başvurusu, tanışma bileti ve bilet satışı kapalı. Üye paneli ve dekont sayfası çalışır. Açılış günü işareti kaldırın.'
        : 'Kapalı: site tam açık; kapak yok, başvuru, tanışma bileti ve bilet satışı çalışıyor.',
      yakindaDegis: () => {
        // Kapatmak siteyi herkese açar (etkinlikler, fiyatlar, başvuru): yanlışlıkla tıklanmasın
        if (this.state.yakinda && !window.confirm('Site herkese açılacak: kapak kalkar; etkinlikler, fiyatlar ve başvuru görünür. Emin misin?')) return;
        this.ayarDegis('yakinda', 'yakinda', '“Yakında” modu');
      },
      siteDuyurusu: this.state.siteDuyurusu, duyuruMesaj: this.state.duyuruMesaj,
      ...this.uyeDuyurusu(),
      siteDuyurusuYaz: (e) => this.setState({ siteDuyurusu: e.target.value, duyuruMesaj: '' }),
      siteDuyurusuKaydet: () => this.duyuruYaz(this.state.siteDuyurusu.trim()),
      siteDuyurusuKaldir: () => this.duyuruYaz(''),
      iltAlan: Object.fromEntries(['eposta', 'tel', 'alan', 'topluluk', 'instagram'].map((a) => [a, (e) => {
        const v = e.target.value;
        this.setState((s) => ({ ilt: { ...s.ilt, [a]: v }, iltMesaj: '' }));
      }])),
      iltKaydet: () => {
        // WhatsApp numarası tutulmaz (sitede numara gösterilmez); topluluk bağlantısı kalır
        const ilt = Object.fromEntries(Object.entries(this.state.ilt).filter(([a]) => a !== 'whatsapp').map(([a, v]) => [a, String(v || '').trim()]));
        if (ilt.topluluk && !/^https:\/\//.test(ilt.topluluk)) return this.setState({ iltMesaj: 'WhatsApp topluluğu bağlantısı https:// ile başlamalı.' });
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ilt.eposta)) return this.setState({ iltMesaj: 'Geçerli bir e-posta yazın.' });
        if (ilt.tel && !/^[+0-9 ()-]{10,20}$/.test(ilt.tel)) return this.setState({ iltMesaj: 'Telefonu yalnız rakamla yazın (örn. 0232 123 45 67) ya da boş bırakın.' });
        if (!window.FCAyarKaydet) return this.setState({ ilt, iltMesaj: 'Önizleme: kaydedildi (sitede görünür).' });
        this.setState({ iltMesaj: 'Kaydediliyor…' });
        window.FCAyarKaydet('iletisim', ilt).then(() => this.setState({ ilt, iltMesaj: 'Kaydedildi ✓ Sitede bir sonraki açılışta görünür.' }),
          (h) => this.setState({ iltMesaj: h.message }));
      },
      tOzet: [
        { baslik: 'Verilen bilet', sayi: String(this.state.biletler.length) },
        { baslik: 'Gelen', sayi: String(this.state.biletler.filter((b) => b.durum !== 'bekliyor').length) },
        { baslik: 'Sonra üye olan', sayi: String(this.state.biletler.filter((b) => b.durum === 'uye').length) },
        { baslik: 'Gelenlerin üye olma oranı', sayi: (() => { const g = this.state.biletler.filter((b) => b.durum !== 'bekliyor').length; return g ? `%${Math.round((this.state.biletler.filter((b) => b.durum === 'uye').length * 100) / g)}` : '—'; })() },
      ],
      biletler: [...this.state.biletler].sort((a, b) => b.alinis.localeCompare(a.alinis)).map((b) => ({
        ad: b.ad, eposta: b.eposta, alinis: b.alinis.split('-').reverse().join('.'), etkinlik: b.etkinlik || '—',
        referans: b.referans || '—', biletNo: b.biletNo ? `No ${b.biletNo}` : '', tel: b.tel ? `· ${b.tel}` : '',
        durum: { uye: 'Üye oldu', geldi: 'Geldi', bekliyor: 'Henüz gelmedi' }[b.durum],
        rozet: b.durum === 'uye' ? AKTIF : b.durum === 'geldi' ? BEKLER : TASLAK,
        bekliyor: b.durum === 'bekliyor',
        geldi: () => this.setState((s) => ({ biletler: s.biletler.map((x) => (x.id === b.id ? { ...x, durum: 'geldi' } : x)) })),
      })),
      etkinlikler: [
        { gun: '26', ay: 'EKİM', ad: 'Breakfast Club', saat: 'Pazar 10.00 · Pinya', durum: 'Duyuruldu', rozet: AKTIF, bilgi: 'Hatırlatma 23 Ekim’de gitti' },
        { gun: '02', ay: 'KASIM', ad: 'Sunset Club', saat: 'Pazar 17.30 · Pinya', durum: 'Taslak', rozet: TASLAK, bilgi: 'Duyuru metni bekleniyor' },
        { gun: '09', ay: 'KASIM', ad: 'Seramik atölyesi', saat: 'Cumartesi 14.00 · %50 üye indirimi', durum: 'Hazır', rozet: BEKLER, bilgi: 'Duyuru bugün gidecek' },
        { gun: '16', ay: 'KASIM', ad: 'Yoga ve nefes', saat: 'Pazar 09.30 · Pinya', durum: 'Taslak', rozet: TASLAK, bilgi: 'Duyuru metni bekleniyor' },
      ],
      mesajlar: window.FC ? [{ ad: 'Sitede iletişim formu yok', zaman: '', metin: 'Mesajlar WhatsApp ve e-postayla geliyor.' }] : [
        { ad: 'Selin Demir', zaman: 'Bugün 09.12', metin: 'Breakfast Club için yanımda bir arkadaşımı getirebilir miyim?' },
        { ad: 'Can Öztürk', zaman: 'Dün 18.40', metin: 'Üyeliğimi yenilemek istiyorum, dekontu nereden gönderiyorum?' },
        { ad: 'Ece Arslan', zaman: '22 Ekim', metin: 'Seramik atölyesinin kontenjanı doldu mu?' },
      ],
    };
  }
}
return Component;
});
