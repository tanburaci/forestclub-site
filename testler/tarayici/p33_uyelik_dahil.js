// Üyeliğe neler dahil: ana sayfada sayfa içi kutu. Açılış penceresi 29.11.2026'dan beri kapalı (kullanıcı isteği).
// Üyeye, /uyelik/ sayfasında ve yakında modunda ikisi de yok.
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const { sayfaAc, gun, oturum, SITE } = require('./yardim.js');
const DENEME = path.join(__dirname, '../../deneme-site');
let kalan = 0;
const dogru = (k, ad) => { console.log(`${k ? 'GEÇTİ' : 'KALDI'}  ${ad}`); if (!k) kalan++; };
const etk = { id: 7, tarih: gun(5), saat: '10.00', tur: 'bulusma', ad: 'Breakfast Club', kim: null, kontenjan: 30, bilet_fiyati: 1000, uyelere: 'ucretsiz',
  satilan_bilet: 0, durum: 'yayinda', aciklama: 'Kahvaltı', link: null };
const veri = (yakinda = false) => ({ dahilKart: true, tablolar: { etkinlikler: [etk], ayarlar: [{ anahtar: 'yakinda', deger: yakinda }] }, rpc: { etkinlik_doluluk: () => [200, []], sayac_artir: () => [200, null] } });
const POP = '[role="dialog"][aria-labelledby="fs-dahil-pop-baslik"]';

(async () => {
  const sunucu = require('child_process').spawn('python3', ['-m', 'http.server', '8090', '--bind', '127.0.0.1'], { cwd: DENEME, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 800));
  const tarayici = await chromium.launch();
  const ana = fs.readFileSync(path.join(DENEME, 'index.html'), 'utf8');
  const ekran = process.env.EKRAN;  // ekran görüntüsü klasörü (isteğe bağlı)
  try {
    for (const [ad, boy] of [['telefon', { width: 390, height: 844 }], ['tablet', { width: 768, height: 1024 }], ['bilgisayar', { width: 1280, height: 860 }]]) {
      const s = await sayfaAc(tarayici, veri());
      await s.page.setViewportSize(boy);
      await s.page.goto(`${SITE}/`);
      await s.page.locator('#bulusmalar').waitFor({ timeout: 15000 });
      const kutu = s.page.locator('section.fs-dahil');
      dogru(await kutu.count() === 1 && await kutu.locator('li').count() === 6, `${ad}: sayfa içi kutu 6 maddeyle var`);
      dogru(await kutu.getByRole('link', { name: 'Üye ol' }).getAttribute('href') === '#basvuru', `${ad}: kutudaki Üye ol başvuruya gider`);
      dogru(!/TL|₺|\d\.\d{3}/.test(await kutu.innerText()), `${ad}: kutuda para/fiyat yazmıyor`);
      await s.page.waitForTimeout(2200);
      dogru(await s.page.locator(POP).count() === 0, `${ad}: açılış penceresi çıkmıyor (kullanıcı isteğiyle kapalı)`);
      dogru(await s.page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth + 1), `${ad}: yana taşma yok`);
      if (ekran) { await kutu.scrollIntoViewIfNeeded(); await s.page.waitForTimeout(300); await kutu.screenshot({ path: `${ekran}/kutu_${ad}.png` }); }
      dogru(!s.konsol.some((x) => /pageerror/.test(x)), `${ad}: sayfa hatası yok`);
      await s.ctx.close();
    }
    // /uyelik/ sayfasında yok
    {
      const s = await sayfaAc(tarayici, veri());
      await s.page.route(`${SITE}/uyelik/**`, (r) => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: ana }));
      await s.page.goto(`${SITE}/uyelik/`);
      await s.page.locator('#basvuru').waitFor({ timeout: 15000 });
      await s.page.waitForTimeout(2200);
      dogru(await s.page.locator(POP).count() === 0 && await s.page.locator('section.fs-dahil').count() === 0, '/uyelik/: pop-up ve kutu yok');
      await s.ctx.close();
    }
    // yakında modunda yok
    {
      const s = await sayfaAc(tarayici, veri(true));
      await s.page.goto(`${SITE}/`);
      await s.page.locator('#bulusmalar').waitFor({ timeout: 15000 });
      await s.page.waitForTimeout(2200);
      dogru(await s.page.locator(POP).count() === 0 && await s.page.locator('section.fs-dahil').count() === 0, 'yakında modu: pop-up ve kutu yok');
      await s.ctx.close();
    }
    // giriş yapmış üyede yok
    {
      const s = await sayfaAc(tarayici, veri(), oturum('uye-1', 'deniz@ornek.com', 'aal1', []));
      await s.page.goto(`${SITE}/`);
      await s.page.locator('#bulusmalar').waitFor({ timeout: 15000 });
      await s.page.waitForTimeout(2200);
      dogru(await s.page.locator(POP).count() === 0 && await s.page.locator('section.fs-dahil').count() === 0, 'giriş yapmış üye: pop-up ve kutu yok');
      await s.ctx.close();
    }
  } catch (h) {
    console.log('HATA', h.message.split('\n').slice(0, 3).join(' | ')); kalan++;
  } finally {
    await tarayici.close(); sunucu.kill();
  }
  console.log(kalan ? `${kalan} test kaldı` : 'Hepsi geçti');
  process.exit(kalan ? 1 : 0);
})();
