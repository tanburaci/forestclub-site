// Aylık rozet, çoklu resim: tıklayınca afişler sırayla (1 → 5) açılır; oklar, klavye okları, telefonda kaydırma, sayaç.
// Eski tek "resim" kaydı da çalışır.
const path = require('path');
const { chromium } = require('playwright');
const { sayfaAc, gun, SITE } = require('./yardim.js');
const DENEME = path.join(__dirname, '../../deneme-site');
let kalan = 0;
const dogru = (k, ad) => { console.log(`${k ? 'GEÇTİ' : 'KALDI'}  ${ad}`); if (!k) kalan++; };
const R = ['f88eff4d2b1568b12f9c8d94d23dd6f0', '555bfbe382821ae70e0eb93459a36c4a', '62dc0abf0a33e4ee2798a7c7872ad20e', '33f61ebbdeba88b0b6c52c3bf580f854', 'b4613d0164ebaf2675012db455da0cf4'].map((h) => `/_blob/${h}.jpg`);
const etk = { id: 7, tarih: gun(5), saat: '10.00', tur: 'bulusma', ad: 'Breakfast Club', kim: null, kontenjan: 30, bilet_fiyati: 1000, uyelere: 'ucretsiz', satilan_bilet: 0, durum: 'yayinda', aciklama: 'Kahvaltı', link: null };
const veri = (deger) => ({ tablolar: { etkinlikler: [etk], ayarlar: [{ anahtar: 'yakinda', deger: false }, { anahtar: 'aylik_duyuru', deger }] }, rpc: { etkinlik_doluluk: () => [200, []], sayac_artir: () => [200, null] } });
const ARALIK = { goster: true, ay: 'Aralık', ust: '{ay} programı için', ana: 'tıklayınız!', alt: '', tur: 'resim', resim: R[0], resimler: R, renk: 'nane' };

(async () => {
  const sunucu = require('child_process').spawn('python3', ['-m', 'http.server', '8090', '--bind', '127.0.0.1'], { cwd: DENEME, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 800));
  const tarayici = await chromium.launch();
  const ekran = process.env.EKRAN;
  try {
    for (const [ad, boy] of [['telefon', { width: 390, height: 844 }], ['bilgisayar', { width: 1280, height: 860 }]]) {
      const s = await sayfaAc(tarayici, veri(ARALIK));
      await s.page.setViewportSize(boy);
      await s.page.goto(`${SITE}/`);
      const rozet = s.page.locator('.fs-cagri-rozet');
      await rozet.waitFor({ timeout: 15000 });
      dogru((await rozet.innerText()).replace(/\s+/g, ' ').includes('Aralık programı için'), `${ad}: rozet "Aralık programı için"`);
      await rozet.click({ force: true });
      const img = s.page.locator('.fs-tam img');
      const sayac = s.page.locator('.fs-tam-sayac');
      await img.waitFor({ timeout: 3000 });
      dogru(await img.getAttribute('src') === R[0] && await sayac.innerText() === '1 / 5', `${ad}: 1. hafta açıldı, sayaç 1 / 5`);
      dogru(await s.page.evaluate(() => { const i = document.querySelector('.fs-tam img'); return i.complete && i.naturalWidth > 0; }), `${ad}: afiş yüklendi`);
      dogru(await s.page.getByRole('button', { name: 'Önceki' }).getAttribute('aria-disabled') === 'true', `${ad}: ilk afişte geri kapalı`);
      for (let i = 1; i < 5; i++) await s.page.getByRole('button', { name: 'Sonraki' }).click();
      dogru(await img.getAttribute('src') === R[4] && await sayac.innerText() === '5 / 5', `${ad}: Sonraki ile sırayla 5. haftaya`);
      await s.page.getByRole('button', { name: 'Sonraki' }).click({ force: true });  // aria-disabled: Playwright normalde tıklamaz
      dogru(await img.getAttribute('src') === R[4] && await s.page.locator('.fs-tam').count() === 1, `${ad}: sonda durur, pencere açık kalır`);
      await s.page.keyboard.press('ArrowLeft');
      dogru(await img.getAttribute('src') === R[3], `${ad}: klavye ← ile 4. hafta`);
      if (ad === 'telefon') {
        const kaydir = (x0, x1) => s.page.evaluate(([a, b]) => {
          const el = document.querySelector('.fs-tam');
          const t = (x) => new Touch({ identifier: 1, target: el, clientX: x, clientY: 400 });
          el.dispatchEvent(new TouchEvent('touchstart', { touches: [t(a)], changedTouches: [t(a)], bubbles: true, cancelable: true }));
          el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [t(b)], bubbles: true, cancelable: true }));
        }, [x0, x1]);
        await kaydir(300, 80);
        dogru(await img.getAttribute('src') === R[4], 'telefon: sola kaydırınca sonraki');
        await kaydir(80, 300); await kaydir(80, 300);
        dogru(await img.getAttribute('src') === R[2], 'telefon: sağa kaydırınca önceki');
        const ok = await s.page.getByRole('button', { name: 'Sonraki' }).boundingBox();
        dogru(ok && ok.y + ok.height <= boy.height && ok.width >= 44, 'telefon: oklar ekranda ve en az 44 px');
        const r = await img.boundingBox();
        dogru(r && r.width >= 360, `telefon: afiş geniş (${r && Math.round(r.width)} px)`);
      }
      if (ekran) await s.page.screenshot({ path: `${ekran}/galeri_${ad}.png` });
      await s.page.keyboard.press('Escape');
      dogru(await s.page.locator('.fs-tam').count() === 0, `${ad}: Esc ile kapanır`);
      await rozet.click({ force: true });
      dogru(await s.page.locator('.fs-tam img').getAttribute('src') === R[0], `${ad}: yeniden açınca 1. haftadan başlar`);
      dogru(!s.konsol.some((x) => /pageerror/.test(x)), `${ad}: sayfa hatası yok`);
      await s.ctx.close();
    }
    // Eski kayıt: yalnız tek resim → sayaç ve oklar yok
    const s = await sayfaAc(tarayici, veri({ ...ARALIK, resimler: undefined }));
    await s.page.goto(`${SITE}/`);
    await s.page.locator('.fs-cagri-rozet').waitFor({ timeout: 15000 });
    await s.page.locator('.fs-cagri-rozet').click({ force: true });
    await s.page.locator('.fs-tam img').waitFor({ timeout: 3000 });
    dogru(await s.page.locator('.fs-tam img').getAttribute('src') === R[0] && await s.page.locator('.fs-tam-sayac').count() === 0, 'tek resim: eskisi gibi, ok/sayaç yok');
    await s.ctx.close();
  } catch (h) {
    console.log('HATA', h.message.split('\n').slice(0, 3).join(' | ')); kalan++;
  } finally {
    await tarayici.close(); sunucu.kill();
  }
  console.log(kalan ? `${kalan} test kaldı` : 'Hepsi geçti');
  process.exit(kalan ? 1 : 0);
})();
