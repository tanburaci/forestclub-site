// Ana sayfa üretici başvurusu (03.12.2026): üye olmayana Üye ol + Üretici başvurusu yan yana; giriş yapmış üyeye Üye ol yok, yerine Üretici başvurusu.
// Son başvuru 10 Aralık; sonrasında Üretici düğmesi kalkar (test tarihi 10 Aralık'tan önceyse denetlenir).
const path = require('path');
const { chromium } = require('playwright');
const { sayfaAc, gun, oturum, SITE } = require('./yardim.js');
const DENEME = path.join(__dirname, '../../deneme-site');
let kalan = 0;
const dogru = (k, ad) => { console.log(`${k ? 'GEÇTİ' : 'KALDI'}  ${ad}`); if (!k) kalan++; };
const etk = { id: 7, tarih: gun(5), saat: '10.00', tur: 'bulusma', ad: 'Breakfast Club', kim: null, kontenjan: 30, bilet_fiyati: 1000, uyelere: 'ucretsiz',
  satilan_bilet: 0, durum: 'yayinda', aciklama: 'Kahvaltı', link: null };
const veri = { tablolar: { etkinlikler: [etk], ayarlar: [{ anahtar: 'yakinda', deger: false }] }, rpc: { etkinlik_doluluk: () => [200, []], sayac_artir: () => [200, null] } };
const FORM = '/form/?k=2454c7b8c5250e9309f22f2c7af9367a';
const gorunen = (s, ad) => s.page.getByRole('link', { name: ad, exact: true }).filter({ visible: true });

(async () => {
  const sunucu = require('child_process').spawn('python3', ['-m', 'http.server', '8090', '--bind', '127.0.0.1'], { cwd: DENEME, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 800));
  const tarayici = await chromium.launch();
  const ekran = process.env.EKRAN;
  try {
    for (const uye of [false, true]) {
      for (const [ad, boy] of [['telefon', { width: 390, height: 844 }], ['tablet', { width: 768, height: 1024 }], ['bilgisayar', { width: 1280, height: 860 }]]) {
        const s = await sayfaAc(tarayici, veri, uye ? oturum('uye-1', 'deniz@ornek.com', 'aal1', []) : undefined);
        await s.page.setViewportSize(boy);
        await s.page.goto(`${SITE}/`);
        await s.page.locator('#bulusmalar').waitFor({ timeout: 15000 });
        await s.page.waitForTimeout(1500);
        const acik = await s.page.evaluate(() => (window.FCS ? window.FCS.bugun : '') <= '2026-12-10');
        const k = uye ? 'üye' : 'üye olmayan';
        const uret = gorunen(s, 'Üretici başvurusu');
        const uyeOl = s.page.locator('header, #ust, section.fs-sadece-tel').getByRole('link', { name: 'Üye ol', exact: true }).filter({ visible: true });
        if (uye) dogru(await uyeOl.count() === 0, `${k} ${ad}: kapak/menüde Üye ol yok`);
        else dogru(await uyeOl.count() >= 1, `${k} ${ad}: Üye ol var`);
        if (acik) {
          dogru(await uret.count() >= 1 && await uret.first().getAttribute('href') === FORM, `${k} ${ad}: Üretici başvurusu forma gider`);
        }
        dogru(await s.page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth + 1), `${k} ${ad}: yana taşma yok`);
        dogru(!s.konsol.some((x) => /pageerror/.test(x)), `${k} ${ad}: sayfa hatası yok`);
        if (ekran) {
          await s.page.screenshot({ path: `${ekran}/uretici_${uye ? 'uye' : 'misafir'}_${ad}_ust.png` });
          const tel = s.page.locator('section.fs-sadece-tel');
          if (await tel.isVisible()) { await tel.scrollIntoViewIfNeeded(); await tel.screenshot({ path: `${ekran}/uretici_${uye ? 'uye' : 'misafir'}_${ad}_kapak.png` }); }
        }
        await s.ctx.close();
      }
    }
    // Herkese açık etkinlik (bilet yok): "Yalnız üyeler" / "Üyelere ücretsiz" yazmaz
    {
      const xm = { ...etk, id: 63, ad: 'Christmas Market', bilet_fiyati: null, uyelere: null, herkese_acik: true };
      const s = await sayfaAc(tarayici, { ...veri, tablolar: { ...veri.tablolar, etkinlikler: [etk, xm] } });
      await s.page.goto(`${SITE}/`);
      await s.page.locator('#bulusmalar').waitFor({ timeout: 15000 });
      await s.page.waitForTimeout(1200);
      const kart = s.page.locator('#bulusmalar article, #bulusmalar li, #bulusmalar .fs-kart').filter({ hasText: 'Christmas Market' }).first();
      const yazi = await kart.innerText().catch(() => '');
      dogru(/Herkese açık/.test(yazi) && !/Yalnız üyeler|Üyelere ücretsiz/.test(yazi), 'Christmas Market kartı: Herkese açık, Yalnız üyeler yok');
      if (ekran) { await kart.scrollIntoViewIfNeeded(); await kart.screenshot({ path: `${ekran}/herkese_kart.png` }).catch(() => {}); }
      await s.ctx.close();
    }
  } finally { await tarayici.close(); sunucu.kill(); }
  console.log(kalan ? `\n${kalan} kaldı` : '\nHepsi geçti');
  process.exit(kalan ? 1 : 0);
})();
