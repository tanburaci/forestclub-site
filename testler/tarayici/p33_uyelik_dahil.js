// Üyeliğe neler dahil: ana sayfada sayfa içi kutu (her zaman) + açılışta köşede küçük kart (1,5 sn sonra; kapatan 7 gün görmez).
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
      await s.page.locator(POP).waitFor({ timeout: 10000 });
      dogru(await s.page.locator(`${POP} li`).count() === 6, `${ad}: pop-up açıldı, 6 madde`);
      dogru(!/TL|₺|\d\.\d{3}/.test(await s.page.locator(POP).innerText()), `${ad}: kartta para/fiyat yazmıyor`);
      dogru(await s.page.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0; }, POP), `${ad}: pop-up ekrana sığıyor`);
      if (ekran) { await s.page.screenshot({ path: `${ekran}/pop_${ad}.png` }); }
      dogru(await s.page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth + 1), `${ad}: yana taşma yok`);
      if (ad === 'telefon') {
        await s.page.locator(POP).getByRole('button', { name: 'Üye ol' }).click();
        await s.page.waitForTimeout(1200);
        dogru(await s.page.locator(POP).count() === 0 && await s.page.evaluate(() => Math.abs(document.getElementById('basvuru').getBoundingClientRect().top) < 120), 'telefon: pop-up Üye ol → kapanır, başvuruya iner');
      } else {
        if (ad === 'tablet') await s.page.locator(POP).getByRole('button', { name: 'Şimdi değil' }).click();
        else await s.page.keyboard.press('Escape');
        dogru(await s.page.locator(POP).count() === 0, `${ad}: ${ad === 'tablet' ? '"Şimdi değil"' : 'Esc'} ile kapanır`);
      }
      if (ekran) { await kutu.scrollIntoViewIfNeeded(); await s.page.waitForTimeout(300); await kutu.screenshot({ path: `${ekran}/kutu_${ad}.png` }); }
      await s.page.reload();
      await s.page.locator('#bulusmalar').waitFor({ timeout: 15000 });
      await s.page.waitForTimeout(2200);
      dogru(await s.page.locator(POP).count() === 0 && await s.page.locator('section.fs-dahil').count() === 1, `${ad}: kapatınca yeniden açılmaz, kutu yerinde`);
      await s.page.evaluate(() => localStorage.setItem('fc_dahil_kapali', String(Date.now() - 8 * 864e5)));
      await s.page.reload();
      await s.page.locator(POP).waitFor({ timeout: 10000 });
      dogru(true, `${ad}: 7 gün sonra yeniden açılır`);
      const x = await s.page.locator(POP).getByRole('button', { name: 'Kapat' }).boundingBox();
      dogru(x && x.width >= 44 && x.height >= 44 && x.y >= 0 && x.x + x.width <= boy.width, `${ad}: X en az 44 px ve ekranda`);
      await s.page.locator(POP).getByRole('button', { name: 'Kapat' }).click();
      dogru(await s.page.locator(POP).count() === 0, `${ad}: X ile kapanır`);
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
