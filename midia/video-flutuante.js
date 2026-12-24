/* iMartins · vídeo flutuante em todas as páginas
   Instalação no Tecimob: <script src="https://link.imartins.imb.br/midia/video-flutuante.js" defer></script>
   Para trocar o vídeo: substituir midia/fala-previa.mp4 (240x426, sem som, cerca de 100 KB), midia/fala.mp4,
   midia/fala.jpg (capa do vídeo completo) e midia/fala-capa-p.jpg (capa pequena da bolha, 240x426)
   e aumentar VERSAO (quem fechou a versão anterior volta a ver).
   A prévia só é baixada quando a bolha aparece; com economia de dados ou rede 2G fica só a capa. */
(function () {
  var VERSAO = '1';
  var BASE = 'https://link.imartins.imb.br/midia/';
  var PREVIA = BASE + 'fala-previa.mp4';
  var COMPLETO = BASE + 'fala.mp4';
  var CAPA = BASE + 'fala.jpg';
  var CAPA_P = BASE + 'fala-capa-p.jpg';
  var CHAVE = 'imartins_video_fechado_v' + VERSAO;
  var OCULTAR_EM = [/^\/creditoimartins/i];

  if (window.__imvLoaded) return; window.__imvLoaded = true;
  function celular() { return !!(window.matchMedia && window.matchMedia('(max-width:820px)').matches); }
  function pagBloqueada() {
    var path = location.pathname || '/';
    for (var i = 0; i < OCULTAR_EM.length; i++) if (OCULTAR_EM[i].test(path)) return true;
    if (celular() && /^\/imovel\//i.test(path)) return true;   // no celular a bolha cobria o preco do imovel
    return false;
  }
  function economia() {                          // visitante pediu economia de dados ou esta em rede muito lenta
    var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    return !!(c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || '')));
  }
  try { if (localStorage.getItem(CHAVE)) return; } catch (e) {}

  function iniciar() {
    var css = '' +
      '#imv-bolha{position:fixed;left:16px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:2147483000;width:112px;height:199px;border-radius:18px;overflow:hidden;border:3px solid #F17100;box-shadow:0 10px 30px rgba(0,0,0,.35);background:#1C1C1B;cursor:pointer;opacity:0;transform:translateY(20px) scale(.9);transition:opacity .35s ease,transform .35s ease}' +
      '#imv-bolha.imv-on{opacity:1;transform:none}' +
      '#imv-bolha video{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}' +
      '#imv-bolha .imv-play{position:absolute;left:0;right:0;bottom:0;padding:18px 6px 7px;text-align:center;color:#fff;font:700 11px/1.1 Arial,sans-serif;letter-spacing:.3px;background:linear-gradient(transparent,rgba(0,0,0,.75));pointer-events:none}' +
      '#imv-fechar{position:fixed;z-index:2147483001;width:26px;height:26px;border-radius:50%;border:0;background:#1C1C1B;color:#fff;font:700 16px/26px Arial,sans-serif;text-align:center;padding:0;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.4);opacity:0;transition:opacity .35s}' +
      '#imv-fechar.imv-on{opacity:1}' +
      '#imv-modal{position:fixed;inset:0;z-index:2147483002;background:rgba(0,0,0,.88);display:none;align-items:center;justify-content:center;padding:16px}' +
      '#imv-modal.imv-on{display:flex}' +
      '#imv-modal video{max-width:100%;max-height:calc(100vh - 32px);width:auto;height:auto;aspect-ratio:9/16;border-radius:14px;background:#000}' +
      '#imv-modal .imv-x{position:absolute;top:14px;right:14px;width:42px;height:42px;border-radius:50%;border:0;background:#F17100;color:#fff;font:700 22px/42px Arial,sans-serif;cursor:pointer;padding:0}' +
      '#imv-bolha.imv-topo,#imv-fechar.imv-topo{opacity:0!important;pointer-events:none!important}' +
      '@media (max-width:768px){#imv-bolha{width:88px;height:156px;border-radius:14px}}';
    var st = document.createElement('style'); st.id = 'imv-css'; st.textContent = css; document.head.appendChild(st);

    var bolha = document.createElement('div'); bolha.id = 'imv-bolha';
    bolha.setAttribute('role', 'button'); bolha.setAttribute('aria-label', 'Assistir vídeo da iMartins'); bolha.tabIndex = 0;
    var v = document.createElement('video');
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('preload', 'auto');
    v.poster = CAPA_P;                                         // a previa so e baixada em carregarPrevia()
    var tag = document.createElement('div'); tag.className = 'imv-play'; tag.textContent = '▶ Toque para ouvir';
    bolha.appendChild(v); bolha.appendChild(tag);

    var fechar = document.createElement('button'); fechar.id = 'imv-fechar'; fechar.type = 'button';
    fechar.setAttribute('aria-label', 'Fechar vídeo'); fechar.innerHTML = '&times;';

    var modal = document.createElement('div'); modal.id = 'imv-modal';
    var vg = document.createElement('video'); vg.controls = true; vg.playsInline = true; vg.setAttribute('playsinline', ''); vg.preload = 'none'; vg.poster = CAPA;
    var x = document.createElement('button'); x.className = 'imv-x'; x.type = 'button'; x.setAttribute('aria-label', 'Fechar'); x.innerHTML = '&times;';
    modal.appendChild(vg); modal.appendChild(x);

    document.body.appendChild(bolha); document.body.appendChild(fechar); document.body.appendChild(modal);

    function ajustarAltura() {
      if (celular()) { bolha.style.bottom = ''; return; }      // no celular a posicao vem do CSS
      var extra = 0, h = window.innerHeight, w = window.innerWidth;
      var pilha = document.elementsFromPoint ? document.elementsFromPoint(w / 2, h - 3) : [];
      for (var k = 0; k < pilha.length; k++) {
        var el = pilha[k]; if (el.id && el.id.indexOf('imv') === 0) continue;
        if (getComputedStyle(el).position !== 'fixed') continue;
        var r = el.getBoundingClientRect();
        if (r.width > w * 0.6 && r.height > 0 && r.height < h * 0.3 && Math.abs(r.bottom - h) < 4) extra = Math.max(extra, r.height);
      }
      bolha.style.bottom = 'calc(' + (extra + 16) + 'px + env(safe-area-inset-bottom,0px))';
    }
    function posFechar() {
      var r = bolha.getBoundingClientRect();
      fechar.style.left = (r.right - 16) + 'px';
      fechar.style.top = (r.top - 10) + 'px';
    }
    function abrir() {
      if (!vg.src) vg.src = COMPLETO;
      modal.classList.add('imv-on'); v.pause();
      try { vg.currentTime = 0; } catch (e) {}
      var p = vg.play(); if (p && p.catch) p.catch(function () {});
    }
    function fecharModal() { vg.pause(); modal.classList.remove('imv-on'); carregarPrevia(); }
    function remover() {
      try { localStorage.setItem(CHAVE, '1'); } catch (e) {}
      vg.pause(); [bolha, fechar, modal, st].forEach(function (n) { n.parentNode && n.parentNode.removeChild(n); });
    }
    bolha.addEventListener('click', abrir);
    bolha.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } });
    fechar.addEventListener('click', function (e) { e.stopPropagation(); remover(); });
    x.addEventListener('click', fecharModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) fecharModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('imv-on')) fecharModal(); });
    /* No celular a bolha so aparece depois da primeira rolagem: no topo ela cobria a busca. */
    var noTopo = null;
    /* Baixa e toca a previa so quando a bolha esta a vista: fora das paginas bloqueadas, com a aba visivel,
       sem economia de dados e, no celular, depois da primeira rolagem. */
    function carregarPrevia() {
      if (!bolha.parentNode || economia() || pagBloqueada()) return;
      if (noTopo !== false) return;
      if (!v.getAttribute('src')) v.src = PREVIA;
      if (!modal.classList.contains('imv-on') && !document.hidden) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    }
    /* 24/12/2026: no anuncio, no computador, a bolha cobria o comeco do titulo; ali ela so aparece
       depois de 400 px de rolagem. */
    function limiteTopo() {
      if (celular()) return 8;
      return /^\/imovel\//i.test(location.pathname || '') ? 400 : 0;
    }
    function aoRolar() {
      var t = (window.pageYOffset || document.documentElement.scrollTop || 0) < limiteTopo();
      if (t === noTopo) return; noTopo = t;
      bolha.classList.toggle('imv-topo', t); fechar.classList.toggle('imv-topo', t);
      if (t) v.pause(); else carregarPrevia();
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) v.pause(); else carregarPrevia(); });
    window.addEventListener('scroll', aoRolar, { passive: true });
    var tR;
    window.addEventListener('resize', function () {
      clearTimeout(tR);
      tR = setTimeout(function () { ultimo = null; verificarPagina(); ajustarAltura(); posFechar(); aoRolar(); }, 200);
    });

    var ultimo = null;
    function verificarPagina() {
      if (!bolha.parentNode) return;
      var b = pagBloqueada();
      if (b === ultimo) return; ultimo = b;
      bolha.style.display = b ? 'none' : ''; fechar.style.display = b ? 'none' : '';
      if (b) { v.pause(); if (modal.classList.contains('imv-on')) fecharModal(); v.pause(); }
      else { ajustarAltura(); posFechar(); carregarPrevia(); }
    }
    function aoNavegar() { setTimeout(function () { verificarPagina(); aoRolar(); }, 80); setTimeout(verificarPagina, 700); }
    ['pushState', 'replaceState'].forEach(function (fn) {
      var orig = history[fn];
      if (typeof orig !== 'function') return;
      history[fn] = function () { var r = orig.apply(this, arguments); aoNavegar(); return r; };
    });
    window.addEventListener('popstate', aoNavegar);
    verificarPagina();

    requestAnimationFrame(function () {
      aoRolar();
      ajustarAltura();
      bolha.classList.add('imv-on'); posFechar(); fechar.classList.add('imv-on');
      carregarPrevia();
      setTimeout(function () { ajustarAltura(); posFechar(); }, 400);
    });
  }

  function agendar() { setTimeout(iniciar, 1500); }
  if (document.readyState === 'complete') agendar();
  else window.addEventListener('load', agendar);
})();
