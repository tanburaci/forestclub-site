// Meta pikseli (07.12.2026): çerez bandında karar yokken / "Reddet" denince Meta'ya hiçbir istek gitmez; "Kabul et"
// denince betik yüklenir ve PageView gider. Onaylıyken: etkinlik sayfasında ViewContent, bilet isteği açılınca
// InitiateCheckout (+ istekte _fbp kimliği sunucuya gider), Shopier ödemesi gelince Purchase (eventID bilet-<no>).
// Meta'nın gerçek betiği yerine olayları kaydeden sahte betik yüklenir.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { sayfaAc, gun, SITE } = require('./yardim.js');
const DENEME = path.join(__dirname, '../../deneme-site');
const SB = 'https://gflabqnazkstsyafzdmn.supabase.co';
let kalan = 0;
const dogru = (k, ad) => { console.log(`${k ? 'GEÇTİ' : 'KALDI'}  ${ad}`); if (!k) kalan++; };
const etk = { id: 7, tarih: gun(6), saat: '10.00', tur: 'yoga', ad: 'Yoga Sabahı', kim: null, kontenjan: 12, bilet_fiyati: 1000, uyelere: 'yuzde50',
  satilan_bilet: 0, durum: 'yayinda', aciklama: 'Yoga', link: null };
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
// Sahte fbevents.js: sıradaki ve sonraki çağrıları window.__fb'ye yazar, gerçek Meta gibi _fbp çerezi bırakır
const SAHTE_FB = `(function(){window.__fb=window.__fb||[];var n=window.fbq;var kaydet=function(a){window.__fb.push(Array.prototype.slice.call(a));};
(n.queue||[]).forEach(kaydet);n.queue=[];n.callMethod=function(){kaydet(arguments);};document.cookie='_fbp=fb.1.1700000000000.123456789; path=/';})();`;

async function hazirla(tarayici, cerez, rpcEk = {}) {
  let sor = 0;
  const v = { cerez, tablolar: { etkinlikler: [etk], ayarlar: [{ anahtar: 'yakinda', deger: false }, { anahtar: 'kart_odeme', deger: true }] },
    rpc: { etkinlik_doluluk: () => [200, []], sayac_artir: () => [200, null], etkinlik_urun_listesi: () => [200, []],
      bilet_istek_durum: () => [200, ++sor >= 2 ? 'onaylandi' : 'bekliyor'], ...rpcEk } };
  const s = await sayfaAc(tarayici, v);
  s.fb = [];
  await s.page.unroute('https://fonts.googleapis.com/**').catch(() => {});
  await s.ctx.route('https://connect.facebook.net/**', (r) => { s.fb.push(r.request().url()); r.fulfill({ status: 200, contentType: 'application/javascript', body: SAHTE_FB }).catch(() => {}); });
  await s.ctx.route('https://www.facebook.com/**', (r) => { s.fb.push(r.request().url()); r.fulfill({ status: 200, body: '' }).catch(() => {}); });
  return s;
}
const olaylar = (s) => s.page.evaluate(() => (window.__fb || []).filter((c) => c[0] === 'track'));

(async () => {
  const sunucu = require('child_process').spawn('python3', ['-m', 'http.server', '8090', '--bind', '127.0.0.1'], { cwd: DENEME, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 800));
  const tarayici = await chromium.launch();
  try {
    // ---------- Karar yok: bant çıkar, Meta yüklenmez; Reddet → yine yok; telefonda bant ekrana sığar ----------
    {
      const s = await hazirla(tarayici, 'bant');
      await s.page.setViewportSize({ width: 390, height: 844 });
      await s.page.goto(`${SITE}/`);
      const bant = s.page.locator('#fc-cerez');
      await bant.waitFor({ timeout: 8000 });
      const kutu = await bant.boundingBox();
      dogru(kutu && kutu.x >= 0 && kutu.x + kutu.width <= 390 && kutu.y + kutu.height <= 844, 'telefon: çerez bandı ekrana sığıyor');
      await s.page.waitForTimeout(500);
      dogru(s.fb.length === 0, 'karar yokken Meta\'ya istek yok');
      await bant.getByRole('button', { name: 'Reddet' }).click();
      await s.page.reload();
      await s.page.waitForTimeout(800);
      dogru(await s.page.locator('#fc-cerez').count() === 0 && s.fb.length === 0, 'Reddet: bant bir daha çıkmıyor, Meta\'ya istek yok');
      dogru(await s.page.evaluate(() => localStorage.getItem('fc_cerez')) === 'hayir', 'Reddet kaydedildi');
      await s.ctx.close();
    }
    // ---------- Kabul et → PageView; gizlilik sayfasından tercih değiştirilebilir ----------
    {
      const s = await hazirla(tarayici, 'bant');
      await s.page.goto(`${SITE}/`);
      await s.page.locator('#fc-cerez').getByRole('button', { name: 'Kabul et' }).click();
      await s.page.waitForFunction(() => (window.__fb || []).some((c) => c[0] === 'track' && c[1] === 'PageView'), null, { timeout: 5000 });
      const init = await s.page.evaluate(() => (window.__fb || []).find((c) => c[0] === 'init'));
      dogru(init && init[1] === '995217873343840', 'Kabul et: piksel 995217873343840 ile başladı, PageView gitti');
      await s.page.goto(`${SITE}/gizlilik/`);
      await s.page.locator('[data-cerez-tercih]').click();
      await s.page.locator('#fc-cerez').getByRole('button', { name: 'Reddet' }).click();
      const kalanCerez = await s.page.evaluate(() => document.cookie);
      dogru(!/_fbp=/.test(kalanCerez) && await s.page.evaluate(() => localStorage.getItem('fc_cerez')) === 'hayir', 'gizlilik: tercih değişti, Meta çerezi silindi');
      dogru(!s.konsol.some((x) => /pageerror|Content Security Policy/.test(x)), 'sayfa / CSP hatası yok');
      await s.ctx.close();
    }
    // ---------- Onaylı: etkinlik sayfası → ViewContent ----------
    {
      const s = await hazirla(tarayici, 'evet');
      const html = fs.readFileSync(path.join(DENEME, 'index.html'), 'utf8');
      await s.page.route(`${SITE}/e/**`, (r) => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
      await s.page.goto(`${SITE}/e/7`);
      await s.page.waitForFunction(() => (window.__fb || []).some((c) => c[1] === 'ViewContent'), null, { timeout: 8000 }).catch(() => {});
      const vc = (await olaylar(s)).find((c) => c[1] === 'ViewContent');
      dogru(vc && vc[2].content_ids[0] === '7' && vc[2].value === 1000 && vc[2].currency === 'TRY', 'etkinlik sayfası: ViewContent (id 7, 1000 TL)');
      await s.ctx.close();
    }
    // ---------- Onaylı: kartla bilet → InitiateCheckout, _fbp sunucuya, ödeme gelince Purchase (eventID) ----------
    {
      const s = await hazirla(tarayici, 'evet');
      const gelen = [];
      await s.page.route('https://challenges.cloudflare.com/turnstile/v0/api.js**', (r) => r.fulfill({ status: 200, contentType: 'application/javascript',
        body: "window.turnstile = { n: 0, render(el, o) { setTimeout(() => o.callback('jeton-' + (++this.n)), 20); return this.n; }, remove() {} };" }));
      await s.page.route(`${SB}/functions/v1/form-gonder`, (r) => {
        if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, headers: CORS });
        gelen.push(JSON.parse(r.request().postData()));
        r.fulfill({ status: 200, contentType: 'application/json', headers: CORS, body: JSON.stringify({ sonuc: { id: 55, tutar: 2000, yol: 'kart', sayfa: 'https://shopier.test/odeme/123' } }) });
      });
      await s.ctx.route('https://shopier.test/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>Shopier</title>' }).catch(() => {}));
      await s.page.goto(`${SITE}/`);
      await s.page.waitForFunction(() => (window.__fb || []).some((c) => c[1] === 'PageView'), null, { timeout: 5000 });
      await s.page.getByRole('button', { name: 'Randevu oluştur' }).first().click();
      await s.page.getByRole('button', { name: /Randevuda 1 kişi/ }).first().click();
      await s.page.locator('.fs-sepet-dugme').click();
      const m = s.page.locator('.fs-modal');
      await m.getByRole('button', { name: 'Devam et' }).click();
      await m.getByLabel('Ad Soyad *').fill('Misafir Kişi');
      await m.getByLabel(/E-posta \*/).fill('misafir@posta.test');
      await m.getByLabel('Telefon *').fill('0532 000 00 00');
      await m.locator('input[type="checkbox"]').first().check();
      const pencereSoz = s.ctx.waitForEvent('page');
      await m.getByRole('button', { name: /Kartla öde/ }).click();
      await pencereSoz;
      await m.getByText('Ödemen alındı! 🎟️').waitFor({ timeout: 15000 });
      const istek = gelen.find((g) => g.tur === 'bilet_adres');
      dogru(istek && istek.veri.olcum && istek.veri.olcum.fbp === 'fb.1.1700000000000.123456789', 'bilet isteği tarayıcının _fbp kimliğini sunucuya taşıdı');
      const o = await olaylar(s);
      const ic = o.find((c) => c[1] === 'InitiateCheckout');
      dogru(ic && ic[2].value === 2000 && ic[2].content_ids[0] === '7' && ic[2].num_items === 2 && !('gitti' in ic[2]), 'InitiateCheckout: 2000 TL, etkinlik 7, 2 kişi');
      const sat = o.filter((c) => c[1] === 'Purchase');
      dogru(sat.length === 1 && sat[0][2].value === 2000 && sat[0][3].eventID === 'bilet-55', 'Purchase bir kez, 2000 TL, eventID bilet-55');
      await s.ctx.close();
    }
    // ---------- Reddetmiş ziyaretçi: bilet isteğinde ölçüm kimliği yok ----------
    {
      const s = await hazirla(tarayici, 'hayir');
      const gelen = [];
      await s.page.route('https://challenges.cloudflare.com/turnstile/v0/api.js**', (r) => r.fulfill({ status: 200, contentType: 'application/javascript',
        body: "window.turnstile = { n: 0, render(el, o) { setTimeout(() => o.callback('jeton-' + (++this.n)), 20); return this.n; }, remove() {} };" }));
      await s.page.route(`${SB}/functions/v1/form-gonder`, (r) => {
        if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, headers: CORS });
        gelen.push(JSON.parse(r.request().postData()));
        r.fulfill({ status: 200, contentType: 'application/json', headers: CORS, body: JSON.stringify({ sonuc: { id: 56, tutar: 2000, yol: 'yeni/1-a', jeton: 'j' } }) });
      });
      await s.page.goto(`${SITE}/`);
      await s.page.getByRole('button', { name: 'Randevu oluştur' }).first().click();
      await s.page.getByRole('button', { name: /Randevuda 1 kişi/ }).first().click();
      await s.page.locator('.fs-sepet-dugme').click();
      const m = s.page.locator('.fs-modal');
      await m.getByRole('button', { name: 'Devam et' }).click();
      await m.getByLabel('Ad Soyad *').fill('Misafir Kişi');
      await m.getByLabel(/E-posta \*/).fill('misafir@posta.test');
      await m.getByLabel('Telefon *').fill('0532 000 00 00');
      await m.locator('input[type="checkbox"]').first().check();
      await m.getByRole('button', { name: /Havale/ }).first().click().catch(() => {});
      await m.getByRole('button', { name: /Devam|Öde|Dekont/ }).last().click().catch(() => {});
      await s.page.waitForTimeout(1500);
      const istek = gelen.find((g) => g.tur === 'bilet_adres');
      dogru(!istek || !('olcum' in istek.veri), 'Reddeden ziyaretçi: istekte ölçüm kimliği yok');
      dogru(s.fb.length === 0, 'Reddeden ziyaretçi: Meta\'ya hiç istek yok');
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
