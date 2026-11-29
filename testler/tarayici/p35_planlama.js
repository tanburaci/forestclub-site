// Yönetim › Planlama: iş listesi (geciken / bugün / tamamlanan), işaretle → üstü çizilir ve kaydedilir, yeni iş, sorumlu,
// sil (iki adım), etkinliğe hazır liste ekle (planlama_sablon_uygula), şablona iş ekle. Telefon ve bilgisayar.
const path = require('path');
const { chromium } = require('playwright');
const { sayfaAc, yonetimVerisi, oturum, gun, SITE } = require('./yardim.js');
const DENEME = path.join(__dirname, '../../deneme-site');
let kalan = 0;
const dogru = (k, ad) => { console.log(`${k ? 'GEÇTİ' : 'KALDI'}  ${ad}`); if (!k) kalan++; };
(async () => {
  const sunucu = require('child_process').spawn('python3', ['-m', 'http.server', '8090', '--bind', '127.0.0.1'], { cwd: DENEME, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 800));
  const tarayici = await chromium.launch();
  const S = process.env.EKRAN;
  try {
    for (const [ad, boy] of [['bilgisayar', { width: 1280, height: 900 }], ['telefon', { width: 390, height: 844 }]]) {
      const v = yonetimVerisi(); v.tablolar.uyeler = v.tablolar.uyeler.slice(0, 5);
      v.tablolar.yoneticiler = [{ ad: 'Yönetici', user_id: 'yon-1' }, { ad: 'Pelin', user_id: 'yon-2' }];
      v.tablolar.planlama_isleri = [
        { id: 1, baslik: 'Bilet fiyatını belirle', notlar: null, etkinlik_id: 10, sorumlu: null, son_tarih: gun(-2), yapildi: false },
        { id: 2, baslik: 'Afişi hazırla', notlar: 'A3 baskı', etkinlik_id: 10, sorumlu: 'yon-2', son_tarih: gun(0), yapildi: false },
        { id: 3, baslik: 'WhatsApp grubunu düzenle', notlar: null, etkinlik_id: null, sorumlu: 'yon-1', son_tarih: gun(20), yapildi: false },
        { id: 4, baslik: 'Matları say', notlar: null, etkinlik_id: null, sorumlu: 'yon-1', son_tarih: gun(-5), yapildi: true, yapildi_at: '2026-11-01T10:00:00Z' },
      ];
      v.tablolar.planlama_sablonlari = [{ id: 1, sablon: 'Breakfast Club', baslik: 'Menüyü belirle', gun: 10, sira: 1 }];
      v.rpc.planlama_sablon_uygula = (g) => { v.rpcler.push(['uygula', g]); v.tablolar.planlama_isleri.push({ id: 9, baslik: 'Menüyü belirle', etkinlik_id: 10, sorumlu: null, son_tarih: gun(0), yapildi: false }); return [200, 1]; };
      const y = await sayfaAc(tarayici, v, oturum('yon-1', 'yonetici@posta.test'));
      await y.page.setViewportSize(boy);
      await y.page.goto(`${SITE}/yonetim/`);
      await y.page.getByText('Üyelik ödemeleri').waitFor({ timeout: 15000 });
      await y.page.locator('button').filter({ hasText: /^Planlama$/ }).first().click();
      const k = y.page.locator('#fc-planlama');
      await k.getByRole('heading', { name: 'Planlama' }).waitFor({ timeout: 10000 });
      const liste = k.getByRole('region', { name: 'İşler' });
      dogru(await liste.locator('.pl-satir').count() === 3, `${ad}: açık 3 iş listelendi (tamamlanan gizli)`);
      dogru(/Gecikti/.test(await liste.locator('.pl-satir').first().innerText()), `${ad}: en üstte geciken iş, "Gecikti" rozetiyle`);
      dogru(await k.getByRole('group', { name: 'İş özeti' }).getByRole('button').first().innerText().then((t) => /1\s*Geciken/.test(t)), `${ad}: özet 1 geciken`);
      // İşaretle → üstü çizilir, PATCH yapildi=true
      await liste.getByRole('checkbox', { name: 'Afişi hazırla: yapıldı' }).check();
      await y.page.waitForTimeout(300);
      const patch = y.istekler.find((x) => x.yontem === 'PATCH' && x.yol.endsWith('/planlama_isleri') && x.govde && x.govde.yapildi === true);
      dogru(!!patch && /id=eq\.2/.test(patch.ara), `${ad}: işaretleyince kaydedildi`);
      dogru(await liste.locator('.pl-bitti').filter({ hasText: 'Afişi hazırla' }).count() === 1, `${ad}: üstü çizildi`);
      await liste.getByRole('button', { name: 'Tamamlanan' }).click();
      dogru(await liste.locator('.pl-bitti').count() >= 1 && /Matları say/.test(await liste.innerText()), `${ad}: Tamamlanan filtresi`);
      await liste.getByRole('button', { name: 'Açık işler' }).click();
      // Yeni iş
      await k.getByRole('button', { name: '+ Yeni iş' }).click();
      const form = k.getByRole('region', { name: 'İş formu' });
      await form.getByRole('button', { name: 'Kaydet' }).click();
      dogru(await form.getByText('İşi yaz.').count() === 1, `${ad}: boş iş uyarısı`);
      await form.getByLabel('İş *').fill('Ses sistemini test et');
      await form.getByLabel('Sorumlu').selectOption('yon-2');
      await form.getByLabel('Son tarih').fill(gun(3));
      await form.getByRole('button', { name: 'Kaydet' }).click();
      await y.page.waitForTimeout(300);
      const post = y.istekler.find((x) => x.yontem === 'POST' && x.yol.endsWith('/planlama_isleri'));
      dogru(post && post.govde.baslik === 'Ses sistemini test et' && post.govde.sorumlu === 'yon-2' && post.govde.son_tarih === gun(3), `${ad}: yeni iş kaydedildi`);
      // Sil: iki adım
      const satir = liste.locator('.pl-satir').filter({ hasText: 'WhatsApp grubunu düzenle' });
      await satir.getByRole('button', { name: 'WhatsApp grubunu düzenle: sil' }).click();
      dogru(!y.istekler.some((x) => x.yontem === 'DELETE'), `${ad}: ilk tıkta silinmez`);
      await satir.getByRole('button', { name: 'Evet, sil' }).click();
      await y.page.waitForTimeout(300);
      dogru(y.istekler.some((x) => x.yontem === 'DELETE' && x.yol.endsWith('/planlama_isleri')), `${ad}: onayla silindi`);
      // Hazır liste: Breakfast Club önerilir, Ekle → rpc
      const haz = k.getByRole('region', { name: 'Etkinliklerin hazırlığı' });
      dogru(await haz.getByLabel('Hazır liste').inputValue() === 'Breakfast Club', `${ad}: etkinliğe uygun liste önerildi`);
      await haz.getByRole('button', { name: 'Ekle' }).click();
      await k.getByText(/1 iş eklendi/).waitFor({ timeout: 5000 });
      dogru(v.rpcler.some((x) => x[0] === 'uygula' && x[1].p_sablon === 'Breakfast Club' && x[1].p_etkinlik === 10), `${ad}: hazır liste eklendi`);
      // Şablona iş ekle
      await k.getByRole('button', { name: 'Listeleri gör / düzenle' }).click();
      const sb = k.getByRole('region', { name: 'Hazır iş listeleri' });
      await sb.getByLabel('Liste (etkinlik türü)').fill('Breakfast Club');
      await sb.getByLabel('İş').fill('Tanışma oyunlarını hazırla');
      await sb.getByLabel('Kaç gün önce').fill('3');
      await sb.getByRole('button', { name: 'Listeye ekle' }).click();
      await y.page.waitForTimeout(300);
      dogru(y.istekler.some((x) => x.yontem === 'POST' && x.yol.endsWith('/planlama_sablonlari') && x.govde.gun === 3), `${ad}: şablona iş eklendi`);
      dogru(await y.page.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth + 1), `${ad}: yana taşma yok`);
      if (S) await k.screenshot({ path: `${S}/planlama_${ad}.png` });
      dogru(!y.konsol.some((x) => /pageerror/.test(x)), `${ad}: sayfa hatası yok`);
      await y.ctx.close();
    }
  } catch (h) {
    console.log('HATA', h.message.split('\n').slice(0, 3).join(' | ')); kalan++;
  } finally {
    await tarayici.close(); sunucu.kill();
  }
  console.log(kalan ? `${kalan} test kaldı` : 'Hepsi geçti');
  process.exit(kalan ? 1 : 0);
})();
