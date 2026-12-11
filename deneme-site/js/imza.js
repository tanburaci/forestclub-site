// Forest Club Urla · her sayfanın en altında "Teknoloji partneri" TKT imzası (kullanıcı isteği 11.12.2026).
// Ana sayfada imza alt bilginin içinde zaten var (.fs-partner); orada tekrar eklenmez.
(function () {
  if (document.querySelector('.fs-partner, .fc-imza')) return;
  var alt = document.createElement('footer');
  alt.className = 'fc-imza';
  alt.style.cssText = 'display:flex;justify-content:center;padding:24px 16px 32px;clear:both';
  var a = document.createElement('a');
  a.href = 'https://tkt-app.online';
  a.target = '_blank';
  a.rel = 'noopener';
  a.style.cssText = 'display:inline-flex;align-items:center;gap:8px;color:#5E5E5E;font:13px Figtree,Helvetica,Arial,sans-serif;' +
    'text-decoration:none;opacity:.5;transition:opacity .15s';
  a.addEventListener('mouseenter', function () { a.style.opacity = '1'; });
  a.addEventListener('mouseleave', function () { a.style.opacity = '.5'; });
  a.addEventListener('focus', function () { a.style.opacity = '1'; });
  a.addEventListener('blur', function () { a.style.opacity = '.5'; });
  a.appendChild(document.createTextNode('Teknoloji partneri '));
  var img = document.createElement('img');
  img.src = '/_blob/tkt-logo.svg';
  img.alt = 'TKT';
  img.width = 61;
  img.height = 20;
  img.style.cssText = 'display:block;height:20px;width:auto';
  a.appendChild(img);
  alt.appendChild(a);
  document.body.appendChild(alt);
})();
