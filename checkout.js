/* Producto Claro · paso de correo antes de pagar (P1b, 23-dic-2026) + oferta de regreso VUELVE15 (P1c, 24-dic-2026).
   Al hacer clic en un botón de pago de Stripe se pide el correo (y, opcional, el boletín),
   se guarda en un Google Form y se sigue al pago con el correo precargado.
   Si el registro falla, se sigue al pago igual. */
(function () {
  var FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSfpD_4PittYA2ndpVCzuwc9DYRsrqIpICUfhFJXQdFkjK8QrQ/formResponse';
  var E = { correo: 'entry.209229442', boletin: 'entry.287125746', producto: 'entry.1647223371', origen: 'entry.818862050' };
  var PRODUCTOS = {
    '28E4gAdae8XabHF0rWdUY00': 'Kit Copiloto PO',
    '14A8wQ4DIddq8vtb6AdUY01': 'Ebook quincena',
    '4gM14odaea1ebHF1w0dUY02': 'Pack 50 prompts IA',
    'fZu6oI5HMehu2757UodUY03': 'Plantilla Presupuesto 2027',
    '9B6fZieei8XacLJeiMdUY04': '30 días de actividades sin pantallas',
    '14A5kE8TYgpC3b92A4dUY05': 'Consultoría de producto',
    '4gM14o4DIddq275eiMdUY06': 'Nadie me llama'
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
      '<h3 id="pc-t">¿Cuál es tu correo?</h3>' +
      '<p>Lo usamos para tu recibo y por si necesitas ayuda con tu compra. Luego sigues al pago seguro con Stripe.</p>' +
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
    guardar('pc_inicio_' + id, String(Date.now()));
    e.preventDefault();
    cerrarOferta();
    abrir(href, PRODUCTOS[id] || id);
  });

  /* ---------- P1c (24-dic-2026): oferta de regreso VUELVE15 + intención de salida ----------
     - Si la persona inició una compra y vuelve a la página sin haber comprado: barra amable arriba.
     - Intención de salida (mouse hacia arriba en computadora; en celular, volver a la pestaña tras 30 s
       o subir rápido después de leer): un aviso UNA sola vez por visitante.
     - La página de gracias marca pc_compro_<id> y ya no se muestra nada.
     - Sin contadores ni urgencia falsa. Garantía de 7 días visible. */
  var ALT = {
    '28E4gAdae8XabHF0rWdUY00': { g: 'https://fabmunoz.gumroad.com/l/kit-copiloto-po', h: 'https://pay.hotmart.com/G109031566R' },
    '14A8wQ4DIddq8vtb6AdUY01': { g: 'https://fabmunoz.gumroad.com/l/quincena', h: 'https://pay.hotmart.com/G109067256O' },
    '4gM14odaea1ebHF1w0dUY02': { g: 'https://fabmunoz.gumroad.com/l/prompts-ia', h: 'https://pay.hotmart.com/Q109067380R' },
    'fZu6oI5HMehu2757UodUY03': { g: 'https://fabmunoz.gumroad.com/l/presupuesto-2027', h: 'https://pay.hotmart.com/W109202916M' }
  };
  function leer(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function guardar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function sesion(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }

  var link = document.querySelector('a[href^="https://buy.stripe.com/"]');
  if (!link) return;
  var BASE = link.getAttribute('href').split('?')[0];
  var PID = BASE.split('/').pop();
  if (!ALT[PID]) return;
  var PROMO = BASE + '?prefilled_promo_code=VUELVE15';
  function compro() { return !!leer('pc_compro_' + PID); }

  var css2 = '.pc-bar{position:relative;z-index:9000;background:#fff7e6;border-bottom:1px solid #f1d7a6;color:#14213d;font-family:Inter,system-ui,-apple-system,Segoe UI,Arial,sans-serif;padding:12px 44px 12px 16px;text-align:center;font-size:.95rem;line-height:1.45}' +
    '.pc-bar b{display:block;font-size:1.02rem;margin-bottom:4px}.pc-bar .pc-cta{display:inline-block;background:#2a9d8f;color:#fff!important;text-decoration:none;font-weight:700;border-radius:10px;padding:9px 16px;margin:6px 0}' +
    '.pc-bar small,.pc-of small{display:block;font-size:.84rem;color:#5b6777;margin-top:4px}.pc-bar small a,.pc-of small a{color:#14213d;font-weight:700}' +
    '.pc-bar .pc-x,.pc-of .pc-x{position:absolute;top:6px;right:10px;background:none;border:0;font-size:1.6rem;color:#8a94a3;cursor:pointer;line-height:1;padding:4px}' +
    '.pc-ov2{position:fixed;inset:0;background:rgba(20,33,61,.45);z-index:9998;display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.pc-of{background:#fff;border-radius:16px;max-width:420px;width:100%;padding:24px 22px 20px;font-family:Inter,system-ui,-apple-system,Segoe UI,Arial,sans-serif;color:#14213d;box-shadow:0 20px 50px rgba(0,0,0,.25);position:relative;text-align:center;line-height:1.45}' +
    '.pc-of h3{margin:0 0 8px;font-size:1.2rem}.pc-of p{margin:0 0 12px;color:#5b6777;font-size:.93rem}' +
    '.pc-of .pc-cta{display:block;background:#2a9d8f;color:#fff!important;text-decoration:none;font-weight:700;border-radius:12px;padding:13px;margin:4px 0 10px}' +
    '.pc-of .pc-g{font-size:.78rem;color:#7a8494;margin-top:10px}' +
    '@media (max-width:600px){.pc-bar{font-size:.85rem;padding:8px 40px 10px 12px}.pc-bar b{font-size:.95rem}.pc-bar .pc-cta{padding:7px 12px;margin:4px 0}.pc-ov2{align-items:flex-end;padding:0}.pc-of{border-radius:16px 16px 0 0;max-width:none;max-height:62vh;overflow:auto}}';
  function estilos() {
    if (document.getElementById('pc-css2')) return;
    var s = document.createElement('style'); s.id = 'pc-css2'; s.textContent = css2; document.head.appendChild(s);
  }
  function alternativas() {
    return '<small>¿Prefieres pagar en una plataforma que ya conoces? Compra en <a href="' + ALT[PID].g + '">Gumroad</a> (acepta PayPal) o en <a href="' + ALT[PID].h + '">Hotmart</a>.</small>';
  }

  function mostrarBarra() {
    if (compro() || sesion('pc_bar_cerrada_' + PID) || document.querySelector('.pc-bar')) return;
    estilos();
    var b = document.createElement('div'); b.className = 'pc-bar'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Oferta de regreso');
    b.innerHTML = '<button class="pc-x" type="button" aria-label="Cerrar">×</button>' +
      '<b>¿Te quedaste a medias? Termina tu compra con 15% de descuento</b>' +
      '<a class="pc-cta" href="' + PROMO + '">Terminar con 15% de descuento</a>' +
      alternativas() + '<small>Garantía de 7 días: si no te sirve, te devolvemos el 100%.</small>';
    document.body.insertBefore(b, document.body.firstChild);
    var arriba = window.scrollY < 40; /* si estaba arriba, que la barra quede a la vista (el ancla de scroll la empuja fuera) */
    if (arriba) { window.scrollTo(0, 0); setTimeout(function () { if (window.scrollY <= b.offsetHeight + 10) window.scrollTo(0, 0); }, 60); }
    b.querySelector('.pc-x').onclick = function () { b.remove(); sesion('pc_bar_cerrada_' + PID, '1'); };
    guardar('pc_salida_visto', '1'); /* ya vio la oferta: no repetirla como aviso de salida */
  }
  var ovOferta = null;
  function cerrarOferta() { if (ovOferta) { ovOferta.remove(); ovOferta = null; } }
  function mostrarSalida() {
    if (compro() || leer('pc_salida_visto') || document.querySelector('.pc-ov') || document.querySelector('.pc-bar')) return;
    guardar('pc_salida_visto', '1');
    estilos();
    var ov = document.createElement('div'); ov.className = 'pc-ov2';
    ov.innerHTML = '<div class="pc-of" role="dialog" aria-modal="true" aria-labelledby="pc-t2">' +
      '<button class="pc-x" type="button" aria-label="Cerrar">×</button>' +
      '<h3 id="pc-t2">Antes de irte: 15% de descuento</h3>' +
      '<p>Si te interesa pero no te terminaba de convencer el precio, aquí lo tienes con 15% menos.</p>' +
      '<a class="pc-cta" href="' + PROMO + '">Comprar con 15% de descuento</a>' + alternativas() +
      '<p class="pc-g">Pago único · Garantía de 7 días: si no te sirve, te devolvemos el 100%.</p></div>';
    document.body.appendChild(ov); ovOferta = ov;
    ov.querySelector('.pc-x').onclick = cerrarOferta;
    ov.addEventListener('click', function (e) { if (e.target === ov) cerrarOferta(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarOferta(); });
  }

  function revisarRegreso() { if (leer('pc_inicio_' + PID) && !compro()) mostrarBarra(); }
  revisarRegreso();
  window.addEventListener('pageshow', function (e) { if (e.persisted) revisarRegreso(); });

  if (compro() || leer('pc_salida_visto')) return;
  var t0 = Date.now();
  var movil = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
  if (!movil) {
    document.addEventListener('mouseout', function (e) {
      if (!e.relatedTarget && e.clientY <= 0 && Date.now() - t0 > 8000) mostrarSalida();
    });
  } else {
    var oculto = 0;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { oculto = Date.now(); }
      else if (oculto && Date.now() - oculto > 30000) { mostrarSalida(); }
    });
    var maxY = 0, lastY = window.scrollY, lastT = Date.now();
    window.addEventListener('scroll', function () {
      var y = window.scrollY, t = Date.now();
      if (y > maxY) maxY = y;
      var leyo = maxY > (document.documentElement.scrollHeight - window.innerHeight) * 0.5 && t - t0 > 15000;
      var v = (lastY - y) / Math.max(t - lastT, 1); /* px por ms hacia arriba */
      if (leyo && v > 2.5 && lastY - y > 120) mostrarSalida();
      lastY = y; lastT = t;
    }, { passive: true });
  }
})();
