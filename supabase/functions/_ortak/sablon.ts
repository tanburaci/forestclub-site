// Forest Club Urla · e-posta şablonunu doldurur: {ad}, {bitis}, {etkinlik} … alanları verideki değerlerle değişir.
// Düz metin ve HTML sürümü üretilir; HTML'de değerler kaçırılır, https bağlantıları tıklanır olur.
// Saf işlevler (Deno'ya bağlı değil): yerelde node ile de denenir.

// Demo verisindeki uydurma adresler (site, SQL ve gönderici aynı kuralı kullanır)
export const demoAdresMi = (e: string): boolean => /@(ornek\.com|example\.(com|org|net))$/i.test(String(e || '').trim());

export function doldur(metin: string, veri: Record<string, unknown>): string {
  return String(metin || '').replace(/\{([A-Za-z]+)\}/g, (tamami, ad) => (veri[ad] == null ? tamami : String(veri[ad])));
}

const kacir = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function htmlYap(metin: string): string {
  return '<!doctype html><html lang="tr"><body style="margin:0;padding:24px;background:#FFFFFF">'
    + '<div style="max-width:560px;margin:0 auto;font:16px/1.55 Helvetica,Arial,sans-serif;color:#111111">'
    + paragraflarYap(metin) + '</div></body></html>';
}

function paragraflarYap(metin: string): string {
  return String(metin || '').split(/\n{2,}/).map((p) => {
    const ic = kacir(p).replace(/https:\/\/[^\s<]+/g, (u) => `<a href="${u}" style="color:#111111">${u}</a>`).replace(/\n/g, '<br>');
    return `<p style="margin:0 0 14px">${ic}</p>`;
  }).join('');
}

// Kulüp görünümlü metin: TAMAMI BÜYÜK HARF satır başlık olur; emojiyle başlayan satırlar emoji sütunlu liste olur;
// **kalın** yazılır. Diğer paragraflar düz.
const EMOJI = /^(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*)\s*(.*)$/u;
const kalin = (s: string): string => s.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');
const baglanti = (s: string): string => s.replace(/https:\/\/[^\s<]+/g, (u) => `<a href="${u}" style="color:#111111">${u}</a>`);
function zenginMetinYap(metin: string): string {
  return String(metin || '').split(/\n{2,}/).map((p) => {
    const satirlar = p.split('\n').map((x) => x.trim()).filter(Boolean);
    if (!satirlar.length) return '';
    const duz = satirlar.join(' ').replace(/\p{Extended_Pictographic}|\uFE0F|\*/gu, '');
    if (satirlar.length === 1 && /\p{Lu}/u.test(duz) && duz === duz.toLocaleUpperCase('tr') && duz.length <= 80) {
      return `<h2 style="margin:6px 0 14px;font:800 22px/1.25 Figtree,Helvetica,Arial,sans-serif;letter-spacing:.02em">${kalin(kacir(satirlar[0]))}</h2>`;
    }
    if (satirlar.every((x) => EMOJI.test(x))) {
      const sat = satirlar.map((x) => {
        const [, e, yazi] = EMOJI.exec(x) as RegExpExecArray;
        return `<tr><td width="34" valign="top" style="font-size:20px;line-height:1.4;padding:5px 0">${e}</td>`
          + `<td valign="top" style="font:16px/1.5 Figtree,Helvetica,Arial,sans-serif;padding:6px 0">${kalin(baglanti(kacir(yazi)))}</td></tr>`;
      }).join('');
      return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" '
        + `style="margin:0 0 14px;background:#F4F1EA;border-radius:12px;padding:6px 14px">${sat}</table>`;
    }
    // Tek başına bağlantı olan satır düğme olur (ödeme, şifre, yerini ayır…); kalan satırlar paragraf
    const yazi = satirlar.filter((x) => !TEK_URL.test(x));
    const dugmeler = satirlar.filter((x) => TEK_URL.test(x)).map(dugmeYap).join('');
    return (yazi.length ? `<p style="margin:0 0 14px">${kalin(baglanti(kacir(yazi.join('\n')))).replace(/\n/g, '<br>')}</p>` : '') + dugmeler;
  }).join('');
}

const TEK_URL = /^https:\/\/\S+$/;
function dugmeYap(u: string): string {
  const ad = /\/dekont/.test(u) ? 'Dekontu yükle' : /sifre|recovery|token=|type=/i.test(u) ? 'Şifreni belirle'
    : /\/e\/\d/.test(u) ? 'Yerini ayır' : /\/uyelik/.test(u) ? 'Üyeliğe git' : /\/yonetim/.test(u) ? 'Planlamayı aç' : /\/anket|puan/.test(u) ? 'Ankete katıl' : 'Bağlantıyı aç';
  return `<p style="margin:4px 0 18px"><a href="${kacir(u)}" style="display:inline-block;background:#111111;color:#FFFFFF;`
    + `font:700 15px Figtree,Helvetica,Arial,sans-serif;text-decoration:none;padding:12px 24px;border-radius:999px">${ad} →</a></p>`;
}

// Görsel yalnız sitenin kendi /_blob dosyası olabilir (dışarıdan adres maile girmez)
const RESIM = /^\/_blob\/[a-f0-9]{32}\.(jpg|jpeg|png|webp)$/;
export const LOGO = '/_blob/1446f01d4f1e77e517c2b5c1ed9e8882.png';

// Kulüp görünümlü mail (üyelere duyuru): üstte logo, siyah çerçeveli kart, altta sırayla görseller ve siteye düğme.
// Tablo düzeni: Gmail/Outlook/Apple Mail'de aynı görünsün diye. Karekod eki kartın içindeki <!--ek--> yerine konur.
export function markaliHtmlYap(metin: string, site: string, resimler: unknown = [], dugme = false): string {
  const kok = String(site || '').replace(/\/$/, '');
  const liste = (Array.isArray(resimler) ? resimler : []).map(String).filter((r) => RESIM.test(r)).slice(0, 10);
  // Afişe tıklayınca afişin kendisi tam boy açılır (siteye gitmez)
  const gorseller = liste.map((r, i) => `<tr><td style="padding:0 0 14px"><a href="${kacir(kok + r)}" style="text-decoration:none">`
    + `<img src="${kacir(kok + r)}" width="508" alt="${liste.length > 1 ? `${i + 1}. hafta programı` : 'Program'}" `
    + 'style="display:block;width:100%;max-width:508px;height:auto;border:2px solid #111111;border-radius:12px"></a></td></tr>').join('');
  return '<!doctype html><html lang="tr"><head><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<meta name="color-scheme" content="light">'
    + '<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;700;800&display=swap" rel="stylesheet"></head>'
    + '<body style="margin:0;padding:0;background:#F4F1EA">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F1EA"><tr><td align="center" style="padding:24px 12px">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">'
    + `<tr><td align="center" style="padding:0 0 16px"><a href="${kacir(kok)}/" style="text-decoration:none;color:#111111">`
    + `<img src="${kacir(kok + LOGO)}" width="72" height="76" alt="Forest Club Urla" style="display:block;margin:0 auto 6px;border:0">`
    + '<span style="font:700 13px Figtree,Helvetica,Arial,sans-serif;letter-spacing:.24em">FOREST CLUB URLA</span></a></td></tr>'
    + '<tr><td style="background:#FFFFFF;border:3px solid #111111;border-radius:16px;padding:26px 26px 12px">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">'
    + `<tr><td style="font:16px/1.6 Figtree,Helvetica,Arial,sans-serif;color:#111111">${zenginMetinYap(metin)}</td></tr>`
    + '<tr><td><!--ek--></td></tr>'
    + gorseller
    + (dugme ? `<tr><td align="center" style="padding:6px 0 18px"><a href="${kacir(kok)}/" style="display:inline-block;background:#111111;color:#FFFFFF;`
      + 'font:700 16px Figtree,Helvetica,Arial,sans-serif;text-decoration:none;padding:14px 28px;border-radius:999px">Programa göz at</a></td></tr>' : '')
    + '</table></td></tr>'
    + '<tr><td align="center" style="padding:18px 8px 0;font:700 12px Figtree,Helvetica,Arial,sans-serif;letter-spacing:.14em;color:#111111">'
    + 'MOVE • EAT • LISTEN • CONNECT</td></tr>'
    + `<tr><td align="center" style="padding:6px 8px 0;font:13px Figtree,Helvetica,Arial,sans-serif;color:#5E5E5E">Ormanda görüşürüz! · `
    + `<a href="${kacir(kok)}/" style="color:#5E5E5E">${kacir(kok.replace(/^https?:\/\//, ''))}</a></td></tr>`
    + '</table></td></tr></table></body></html>';
}

export interface Ileti { konu: string; metin: string; html: string }

// markali: { site } verilirse kulüp görünümlü HTML (veri.resimler görselleri eklenir; dugme: "Programa göz at")
export function iletiYap(konu: string, metin: string, veri: Record<string, unknown>, markali?: { site: string; dugme?: boolean }): Ileti {
  const doluMetin = doldur(metin, veri);
  return { konu: doldur(konu, veri).replace(/[\r\n]+/g, ' ').trim(), metin: markali ? doluMetin.replace(/\*\*([^*\n]+)\*\*/g, '$1') : doluMetin,
    html: markali ? markaliHtmlYap(doluMetin, markali.site, veri.resimler, !!markali.dugme) : htmlYap(doluMetin) };
}
