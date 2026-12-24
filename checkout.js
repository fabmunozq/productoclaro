/* Producto Claro · paso de correo antes de pagar (P1b, 23-dic-2026).
   Al hacer clic en un botón de pago de Stripe se pide el correo (y, opcional, el boletín),
   se guarda en un Google Form y se sigue al pago con el correo precargado.
   Si el registro falla, se sigue al pago igual. */
(function () {
  var FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSfpD_4PittYA2ndpVCzuwc9DYRsrqIpICUfhFJXQdFkjK8QrQ/formResponse';
  var E = { correo: 'entry.209229442', boletin: 'entry.287125746', producto: 'entry.1647223371', origen: 'entry.818862050' };
  var PRODUCTOS = {
    '28E4gAdae8XabHF0rWdUY00': 'Kit Copiloto PO',
    '14A8wQ4DIddq8vtb6AdUY01': 'Ebook quincena',
    '4gM14odaea1ebHF1w0dUY02': 'Pack 50 prompts IA'
  };
  var PRIV = 'https://fabmunozq.github.io/productoclaro/politicas.html#privacidad';

  function origen() {
    var p = new URLSearchParams(location.search);
    var o = p.get('utm_source') || p.get('ref') || '';
    if (!o && document.referrer) { try { o = new URL(document.referrer).hostname; } catch (e) {} }
    return (o || 'directo') + ' · ' + location.pathname;
  }

  var css = '.pc-ov{position:fixed;inset:0;background:rgba(20,33,61,.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px}' +
    '.pc-box{background:#fff;border-radius:16px;max-width:420px;width:100%;padding:26px 22px;font-family:Inter,system-ui,-apple-system,Segoe UI,Arial,sans-serif;color:#14213d;box-shadow:0 20px 50px rgba(0,0,0,.25);position:relative}' +
    '.pc-box h3{font-size:1.2rem;margin:0 0 6px}.pc-box p{font-size:.92rem;color:#5b6777;margin:0 0 14px;line-height:1.5}' +
    '.pc-box input[type=email]{width:100%;padding:13px 14px;border:1px solid #c9d3e0;border-radius:10px;font-size:1rem;margin-bottom:12px;box-sizing:border-box}' +
    '.pc-box label{display:flex;gap:8px;align-items:flex-start;font-size:.88rem;color:#14213d;margin-bottom:14px;line-height:1.4;cursor:pointer}' +
    '.pc-box label input{margin-top:3px}' +
    '.pc-go{width:100%;background:#2a9d8f;color:#fff;border:0;border-radius:12px;padding:14px;font-size:1.02rem;font-weight:700;cursor:pointer}' +
    '.pc-go[disabled]{opacity:.7}' +
    '.pc-x{position:absolute;top:8px;right:12px;background:none;border:0;font-size:1.6rem;color:#8a94a3;cursor:pointer;line-height:1}' +
    '.pc-fine{font-size:.76rem!important;color:#7a8494!important;margin:12px 0 0!important}.pc-fine a{color:#2a9d8f}' +
    '.pc-err{color:#b42318!important;font-size:.85rem!important;display:none;margin:-6px 0 10px!important}';

  function abrir(href, producto) {
    if (!document.getElementById('pc-css')) {
      var s = document.createElement('style'); s.id = 'pc-css'; s.textContent = css; document.head.appendChild(s);
    }
    var ov = document.createElement('div'); ov.className = 'pc-ov';
    ov.innerHTML = '<div class="pc-box" role="dialog" aria-modal="true" aria-labelledby="pc-t">' +
      '<button class="pc-x" type="button" aria-label="Cerrar">×</button>' +
      '<h3 id="pc-t">¿A qué correo te lo mandamos?</h3>' +
      '<p>Lo usamos para tu recibo y por si necesitas ayuda con la descarga. Luego sigues al pago seguro con Stripe.</p>' +
      '<form novalidate><input type="email" name="email" placeholder="tucorreo@ejemplo.com" autocomplete="email" required aria-label="Correo electrónico">' +
      '<p class="pc-err">Revisa tu correo, parece incompleto.</p>' +
      '<label><input type="checkbox" name="bol"> Quiero recibir el boletín de Producto Claro (máx. 2 al mes, me doy de baja cuando quiera).</label>' +
      '<button class="pc-go" type="submit">Continuar al pago</button></form>' +
      '<p class="pc-fine">Garantía de 7 días: si no te sirve, te devolvemos el 100%. Tus datos los trata Fabián Muñoz (Producto Claro) solo para tu compra y, si lo marcas, el boletín. <a href="' + PRIV + '" target="_blank" rel="noopener">Aviso de privacidad</a>.</p></div>';
    document.body.appendChild(ov);
    var f = ov.querySelector('form'), inp = f.email, err = ov.querySelector('.pc-err'), btn = ov.querySelector('.pc-go');
    function cerrar() { ov.remove(); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') cerrar(); }
    document.addEventListener('keydown', esc);
    ov.querySelector('.pc-x').onclick = cerrar;
    ov.addEventListener('click', function (e) { if (e.target === ov) cerrar(); });
    setTimeout(function () { inp.focus(); }, 50);
    inp.addEventListener('input', function () { err.style.display = 'none'; });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var correo = (inp.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) { err.style.display = 'block'; inp.focus(); return; }
      btn.disabled = true; btn.textContent = 'Abriendo el pago…';
      var destino = href + (href.indexOf('?') > -1 ? '&' : '?') + 'prefilled_email=' + encodeURIComponent(correo);
      var ir = function () { location.href = destino; };
      try {
        var d = new URLSearchParams();
        d.append(E.correo, correo);
        d.append(E.boletin, f.bol.checked ? 'si' : 'no');
        d.append(E.producto, producto);
        d.append(E.origen, origen());
        var t = setTimeout(ir, 1500);
        fetch(FORM, { method: 'POST', mode: 'no-cors', body: d, keepalive: true })
          .then(function () { clearTimeout(t); ir(); }, function () { clearTimeout(t); ir(); });
      } catch (x) { ir(); }
    });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://buy.stripe.com/"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var href = a.getAttribute('href');
    var id = href.split('/').pop().split('?')[0];
    e.preventDefault();
    abrir(href, PRODUCTOS[id] || id);
  });
})();
