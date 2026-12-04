/* iMartins - aviso de cookies proprio + Google Analytics 4 (carregado pelo bloco 09 do "Injetar script").

   Regra: o Google Analytics so e carregado depois que o visitante aceita. Nenhum outro script do site
   depende deste aviso.

   Usa a mesma chave e os mesmos valores do aviso do Tecimob (localStorage.cookies_consent = accepted | rejected):
   quem ja escolheu la nao e perguntado de novo, e da para religar o aviso do Tecimob sem perder as escolhas.
   Com o aviso do Tecimob ligado, este arquivo so roda depois do aceite de la e nao mostra nada.

   Reabrir a escolha: qualquer elemento com o atributo data-imx-cookies (o link "Cookies" do rodape) ou
   window.imxCookies.abrir().

   Para testar sem tocar na escolha real nem no Analytics, antes de carregar:
   window.IMX_CK = { chave: 'imx_ck_teste', semGA: true, forcar: true }

   Texto do aviso: constantes TEXTO, LINK, NAO_TXT e SIM_TXT logo abaixo. */
(function () {
  'use strict';
  if (window.__imxCk) return;
  window.__imxCk = true;

  var GA = 'G-X0HZWQMXWT';
  var TEXTO = 'Ajude a iMartins a manter uma experi\u00eancia premium no site: aceite os cookies de medi\u00e7\u00e3o do Google Analytics.';
  var LINK = 'Política de privacidade';
  var POLITICA = '/politica-privacidade';
  var NAO_TXT = 'Recusar';
  var SIM_TXT = 'Aceitar';

  var OPC = window.IMX_CK || {};
  var CHAVE = OPC.chave || 'cookies_consent';
  var SIM = 'accepted', NAO = 'rejected';
  var memoria = null;

  function ler() {
    try {
      var v = localStorage.getItem(CHAVE);
      if (v) return v;
      /* chave antiga do Tecimob, mesma regra do /static/cookie-consent.js */
      if (!OPC.chave && localStorage.getItem('cookies') === 'true') { localStorage.setItem(CHAVE, SIM); return SIM; }
    } catch (e) {}
    return memoria;
  }
  function gravar(v) {
    memoria = v;
    try { localStorage.setItem(CHAVE, v); } catch (e) {}
  }
  /* aviso do Tecimob ligado no painel: a escolha e feita la */
  function avisoDoTecimob() {
    if (OPC.forcar) return false;
    try { return window.__NEXT_DATA__.props.initialState.config.lgpd.use_cookies_show === true; } catch (e) { return false; }
  }

  /* ---------- Google Analytics 4 (igual ao que estava no bloco 09) ---------- */
  var gaLigado = false, gaCarregado = false;
  function ligarGA() {
    gaLigado = true;
    if (OPC.semGA) return;
    window['ga-disable-' + GA] = false;
    if (gaCarregado) return;
    gaCarregado = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
    document.head.appendChild(s);
  }
  function desligarGA() {
    gaLigado = false;
    if (OPC.semGA) return;
    window['ga-disable-' + GA] = true;
    try {
      var nomes = document.cookie.split(';').map(function (c) { return c.split('=')[0].trim(); })
        .filter(function (n) { return n === '_ga' || n.indexOf('_ga_') === 0 || n === '_gid' || n === '_gat'; });
      var partes = location.hostname.split('.'), doms = ['', location.hostname];
      for (var i = 0; i < partes.length - 1; i++) doms.push('.' + partes.slice(i).join('.'));
      nomes.forEach(function (n) {
        doms.forEach(function (d) { document.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : ''); });
      });
    } catch (e) {}
  }
  function ev(n, p) {
    if (!gaLigado || OPC.semGA) return;
    try { window.gtag('event', n, p || {}); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    if (!gaLigado) return;
    var t = e.target, g = t, i = 0, verde = false;
    for (; g && g.nodeType === 1 && i < 5; i++, g = g.parentElement) {
      try { if (getComputedStyle(g).backgroundColor === 'rgb(49, 208, 132)') { verde = true; break; } } catch (x) {}
    }
    if (verde) { ev('clique_whatsapp', { page_path: location.pathname, origem: 'botao_flutuante' }); return; }
    var a = t && t.closest ? t.closest('a,button') : null; if (!a) return;
    var h = a.getAttribute('href') || '';
    var c = (typeof a.className === 'string' ? a.className : '') + ' ' + (a.getAttribute('aria-label') || '') + ' ' + (a.getAttribute('title') || '');
    if (/wa\.me|whatsapp\.com|whatsapp:/i.test(h) || /whatsapp/i.test(c)) { ev('clique_whatsapp', { page_path: location.pathname }); }
    else if (/^tel:/i.test(h)) { ev('clique_telefone', { page_path: location.pathname }); }
    else if (/^mailto:/i.test(h)) { ev('clique_email', { page_path: location.pathname }); }
  }, true);
  document.addEventListener('submit', function (e) {
    if (!gaLigado) return;
    var f = e.target; if (!f || !f.querySelector) return;
    if (!f.querySelector('input[type=email],input[type=tel],input[name*=phone],input[name*=email],input[name*=cellphone],textarea')) return;
    ev('generate_lead', { page_path: location.pathname });
  }, true);

  /* ---------- aviso ---------- */
  var CSS =
    '.imx-ck{position:fixed;z-index:2147482000;left:24px;right:24px;bottom:24px;margin:0 auto;box-sizing:border-box;width:fit-content;max-width:min(700px,calc(100vw - 200px));display:flex;align-items:center;gap:18px;padding:12px 14px 12px 22px;border-radius:22px;background:rgba(24,19,16,.74);border:1px solid rgba(255,255,255,.18);-webkit-backdrop-filter:blur(20px) saturate(150%);backdrop-filter:blur(20px) saturate(150%);box-shadow:0 18px 44px -18px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.14);color:rgba(255,255,255,.88);font:400 13px/1.5 Poppins,"Trebuchet MS",Arial,sans-serif;text-align:left;opacity:0;transform:translateY(14px);transition:opacity .35s ease,transform .35s ease}' +
    '.imx-ck.imx-ck-on{opacity:1;transform:none}' +
    '.imx-ck p{margin:0;padding:0;flex:1 1 auto;min-width:0;color:inherit;font:inherit}' +
    '.imx-ck a{color:#fff;font:inherit;text-decoration:underline;text-decoration-color:rgba(255,255,255,.45);text-underline-offset:3px;white-space:nowrap}' +
    '.imx-ck-b{display:flex;flex:0 0 auto;gap:8px;align-items:center}' +
    '.imx-ck button{box-sizing:border-box;margin:0;width:auto;min-width:0;height:36px;padding:0 18px;border-radius:999px;font:600 13px/34px Poppins,"Trebuchet MS",Arial,sans-serif;letter-spacing:.02em;text-transform:none;white-space:nowrap;cursor:pointer;-webkit-appearance:none;appearance:none;box-shadow:none}' +
    '.imx-ck-n{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.34);color:#fff}' +
    '.imx-ck-s{background:#F17100;border:1px solid #F17100;color:#151514}' +
    '.imx-ck button:focus-visible,.imx-ck a:focus-visible{outline:2px solid #FFB063;outline-offset:2px}' +
    '@media (hover:hover){.imx-ck-n:hover{background:rgba(255,255,255,.14)}.imx-ck-s:hover{filter:brightness(1.08)}}' +
    '@media (max-width:820px){' +
    '.imx-ck{left:12px;right:12px;width:auto;max-width:none;bottom:calc(68px + env(safe-area-inset-bottom,0px));gap:12px;padding:10px 10px 10px 16px;border-radius:20px;font-size:12px;line-height:1.45}' +
    '.imx-ck-b{flex-direction:column-reverse;align-items:stretch;gap:6px}' +
    '.imx-ck button{height:32px;line-height:30px;padding:0 16px;font-size:12.5px}' +
    '}' +
    '@media (prefers-reduced-motion:reduce){.imx-ck{transition:none}}' +
    /* uma coisa por vez: a bolha de video espera a resposta */
    'html.imx-ck-aberto #imv-bolha,html.imx-ck-aberto #imv-fechar{display:none!important}';

  var caixa = null;
  function montar() {
    if (caixa) return caixa;
    if (!document.getElementById('imx-ck-css')) {
      var st = document.createElement('style');
      st.id = 'imx-ck-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    caixa = document.createElement('div');
    caixa.className = 'imx-ck';
    caixa.setAttribute('role', 'dialog');
    caixa.setAttribute('aria-modal', 'false');
    caixa.setAttribute('aria-label', 'Aviso de cookies');
    var p = document.createElement('p');
    p.appendChild(document.createTextNode(TEXTO + ' '));
    var a = document.createElement('a');
    a.href = POLITICA;
    a.textContent = LINK;
    p.appendChild(a);
    var b = document.createElement('div');
    b.className = 'imx-ck-b';
    var n = document.createElement('button');
    n.type = 'button'; n.className = 'imx-ck-n'; n.textContent = NAO_TXT;
    var s = document.createElement('button');
    s.type = 'button'; s.className = 'imx-ck-s'; s.textContent = SIM_TXT;
    b.appendChild(n); b.appendChild(s);
    caixa.appendChild(p); caixa.appendChild(b);
    n.addEventListener('click', function () { gravar(NAO); desligarGA(); fechar(); });
    s.addEventListener('click', function () { gravar(SIM); ligarGA(); fechar(); });
    return caixa;
  }
  function mostrar(focar) {
    if (!document.body) return;
    montar();
    if (!caixa.parentNode) document.body.appendChild(caixa);
    document.documentElement.classList.add('imx-ck-aberto');
    /* dois quadros para a transicao de entrada valer */
    requestAnimationFrame(function () { requestAnimationFrame(function () { caixa.classList.add('imx-ck-on'); }); });
    if (focar) { try { caixa.querySelector('.imx-ck-s').focus(); } catch (e) {} }
  }
  function fechar() {
    document.documentElement.classList.remove('imx-ck-aberto');
    if (!caixa) return;
    caixa.classList.remove('imx-ck-on');
    setTimeout(function () { if (caixa && caixa.parentNode && !caixa.classList.contains('imx-ck-on')) caixa.parentNode.removeChild(caixa); }, 400);
  }

  /* reabrir: link do rodape ou window.imxCookies.abrir() */
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-imx-cookies]') : null;
    if (!t) return;
    e.preventDefault();
    mostrar(true);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && caixa && caixa.parentNode && ler()) fechar();
  });
  window.imxCookies = { abrir: function () { mostrar(true); }, estado: ler };

  /* ---------- inicio ---------- */
  function iniciar() {
    var c = ler();
    if (c === SIM) { ligarGA(); return; }
    if (c === NAO) return;
    if (avisoDoTecimob()) return;
    mostrar(false);
  }
  if (document.body) iniciar();
  else document.addEventListener('DOMContentLoaded', iniciar);
})();
