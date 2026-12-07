// Forest Club Urla · Meta (Facebook) pikseli, çerez onayıyla (07.12.2026).
// Ziyaretçi alttaki bantta "Kabul et" demeden Meta'nın betiği yüklenmez, çerez bırakılmaz, hiçbir olay gitmez.
// Karar tarayıcıda saklanır (localStorage fc_cerez: 'evet' | 'hayir'); gizlilik sayfasındaki
// [data-cerez-tercih] düğmesi bandı yeniden açar.
// Olaylar: PageView (her sayfa), ViewContent (/e/<id>, site.js), InitiateCheckout (bilet isteği açılınca, ortak.js),
// Purchase (Shopier ödemesi bu sayfada görülünce, ortak.js). IBAN ve Shopier onayları ayrıca sunucudan
// (Conversions API, supabase/functions/meta-olay) gider; ikisi aynı eventID'yi (bilet-<istek no>) taşır, Meta çift saymaz.
(function () {
  'use strict';
  const PIKSEL = '995217873343840';
  const ANAHTAR = 'fc_cerez';
  let yuklu = false;

  const karar = () => { try { return localStorage.getItem(ANAHTAR); } catch (e) { return null; } };
  const kaydet = (d) => { try { localStorage.setItem(ANAHTAR, d); } catch (e) { /* gizli sekme */ } };

  // Reklamdan gelen tıklama kimliği (fbclid): onay sonradan verilse de kaybolmasın (yalnız bu sekmede tutulur)
  try {
    const cl = new URLSearchParams(location.search).get('fbclid');
    if (cl) sessionStorage.setItem('fc_fbclid', JSON.stringify({ cl: cl.slice(0, 500), t: Date.now() }));
  } catch (e) { /* yok */ }

  function yukle() {
    if (yuklu || karar() !== 'evet') return;
    yuklu = true;
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', PIKSEL);
    window.fbq('track', 'PageView');
  }

  function cerez(ad) {
    const m = document.cookie.match(new RegExp(`(?:^|; )${ad}=([^;]*)`));
    return m ? decodeURIComponent(m[1]) : null;
  }

  window.FCOlcum = {
    // Onay yoksa hiçbir şey yapmaz. kimlik: Meta'nın çift sayımı önlemesi için eventID
    olay(ad, veri, kimlik) {
      if (karar() !== 'evet') return;
      yukle();
      window.fbq('track', ad, veri || {}, kimlik ? { eventID: kimlik } : {});
    },
    // Sunucudan gidecek satış bildirimi için tarayıcı kimlikleri (yalnız onay verildiyse; yoksa null)
    bilgi() {
      if (karar() !== 'evet') return null;
      let fbc = cerez('_fbc');
      if (!fbc) {
        try {
          const k = JSON.parse(sessionStorage.getItem('fc_fbclid') || 'null');
          if (k && k.cl) fbc = `fb.1.${k.t}.${k.cl}`;
        } catch (e) { /* yok */ }
      }
      return { fbp: cerez('_fbp'), fbc, sayfa: location.href.slice(0, 500) };
    },
  };

  // --- Onay bandı -----------------------------------------------------------------------------------------------
  function bant() {
    if (document.getElementById('fc-cerez')) return;
    const b = document.createElement('div');
    b.id = 'fc-cerez';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Çerez tercihi');
    b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:560px;margin:0 auto;'
      + 'background:#FFFFFF;color:#111111;border:2.5px solid #111111;border-radius:14px;padding:14px 16px;'
      + 'box-shadow:0 6px 24px rgba(0,0,0,.18);font:15px/1.45 system-ui,-apple-system,Segoe UI,sans-serif';
    const p = document.createElement('p');
    p.style.cssText = 'margin:0 0 10px';
    p.append('Reklamlarımızın işe yarayıp yaramadığını ölçmek için Meta (Facebook) çerezlerini kullanmak istiyoruz. ');
    const a = document.createElement('a');
    a.href = '/gizlilik/';
    a.textContent = 'Ayrıntı';
    a.style.cssText = 'color:#111111';
    p.append(a);
    const dugme = (metin, d, ana) => {
      const x = document.createElement('button');
      x.type = 'button';
      x.textContent = metin;
      x.dataset.cerez = d;
      x.style.cssText = `min-height:44px;padding:0 18px;border-radius:999px;border:2.5px solid #111111;font:600 15px system-ui,sans-serif;cursor:pointer;${
        ana ? 'background:#111111;color:#FFFFFF' : 'background:#FFFFFF;color:#111111'}`;
      x.addEventListener('click', () => {
        kaydet(d);
        b.remove();
        if (d === 'evet') yukle();
        else {
          // Önceden kabul edip vazgeçen: Meta çerezleri silinir (sonraki sayfalarda betik de yüklenmez)
          const alan = location.hostname.replace(/^www\./, '');
          ['_fbp', '_fbc'].forEach((c) => {
            document.cookie = `${c}=; Max-Age=0; path=/`;
            document.cookie = `${c}=; Max-Age=0; path=/; domain=.${alan}`;
          });
        }
      });
      return x;
    };
    const satir = document.createElement('div');
    satir.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end';
    satir.append(dugme('Reddet', 'hayir', false), dugme('Kabul et', 'evet', true));
    b.append(p, satir);
    document.body.appendChild(b);
  }

  function basla() {
    document.querySelectorAll('[data-cerez-tercih]').forEach((x) => x.addEventListener('click', (e) => {
      e.preventDefault();
      bant();
    }));
    const k = karar();
    if (k === 'evet') yukle();
    else if (k !== 'hayir') bant();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla);
  else basla();
})();
