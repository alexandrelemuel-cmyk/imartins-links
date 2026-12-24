/* iMartins - extras do site: titulo (H1) das listagens, selo da nota do Google, contador de fotos, nomes dos botoes de icone
   e conserto das fotos dos cartoes das paginas de SEO; na pagina do imovel, sem o cartao de agendamento e com o balao do WhatsApp;
   para quem chegou pelo anuncio do Google, a mensagem do WhatsApp termina com "Vim pelo anúncio do Google."
   Instalacao no Tecimob: <script defer src="https://link.imartins.imb.br/midia/js/site-extras.js"></script>
   Para atualizar a nota do Google, mude os valores de GOOGLE abaixo e o texto do selo sem script,
   no fim do css/topo-vidro.css (ele aparece para quem ainda nao aceitou os cookies). */
(function () {
  if (window.__imxExtras) return; window.__imxExtras = 1;

  var GOOGLE = {
    nota: '4,9',
    texto: 'mais de 500 avaliações',
    curto: '500+ avaliações',
    link: 'https://www.google.com/maps?cid=15285355993606187586',
    conferido: 'dezembro de 2026'
  };
  var PL = {
    'imoveis': 'Imóveis', 'casa': 'Casas', 'apartamento': 'Apartamentos', 'terreno': 'Terrenos',
    'area': 'Áreas', 'chacara': 'Chácaras', 'fazenda': 'Fazendas', 'hotel': 'Hotéis', 'loja': 'Lojas',
    'loteamento': 'Loteamentos', 'pavilhao-galpao': 'Galpões e pavilhões', 'ponto-comercial': 'Pontos comerciais',
    'predio': 'Prédios', 'rancho': 'Ranchos', 'sala-comercial': 'Salas comerciais',
    'salao-comercial': 'Salões comerciais', 'sitio': 'Sítios', 'sobrado': 'Sobrados', 'flat': 'Flats',
    'garagem': 'Garagens', 'pousada': 'Pousadas', 'haras': 'Haras', 'industria': 'Indústrias', 'laje': 'Lajes'
  };
  /* Listagens do Tecimob dos tipos que têm página de venda própria (21/12/2026): o título vira "busca"
     e um link no topo leva à página de venda. O título da aba está no seo-titulos.js (BUSCA). */
  var VENDA = {
    casa: ['Buscar casas em Araguari/MG', '/casas-a-venda-araguari',
      'Ver todas as casas à venda em Araguari, separadas por bairro'],
    apartamento: ['Buscar apartamentos em Araguari/MG', '/apartamentos-a-venda-araguari',
      'Ver todos os apartamentos à venda em Araguari, separados por bairro'],
    terreno: ['Buscar terrenos em Araguari/MG', '/terrenos-a-venda-araguari',
      'Ver todos os terrenos e lotes à venda em Araguari, separados por bairro']
  };

  /* ---------- Selo da nota do Google ---------- */
  function selo(cls, texto) {
    var a = document.createElement('a');
    a.className = 'imx-selo ' + cls;
    a.href = GOOGLE.link; a.target = '_blank'; a.rel = 'noopener';
    a.title = 'Nota da iMartins no Google em ' + GOOGLE.conferido + '. Clique para ver as avaliações.';
    a.innerHTML = '<span class="imx-e" aria-hidden="true">★</span><b>' + GOOGLE.nota + '</b><span>no Google</span>' +
      '<i aria-hidden="true">·</i><span class="imx-t">' + (texto || GOOGLE.texto) + '</span>';
    a.addEventListener('click', function () {
      try { if (window.gtag) window.gtag('event', 'clique_selo_google', { local: cls }); } catch (e) {}
    });
    return a;
  }
  function selos() {
    var topo = document.querySelector('.HeaderFullscreenSection');
    if (topo && !topo.querySelector('.imx-selo')) {
      /* no celular (modelo HeaderFs1) o selo fica logo abaixo do slogan, na primeira tela */
      var sub = /HeaderFs1/.test(topo.className) ? topo.querySelector('.HeaderSubtitle') : null;
      if (sub && sub.parentNode) sub.parentNode.insertBefore(selo('imx-selo-topo'), sub.nextSibling);
      else topo.appendChild(selo('imx-selo-topo'));
    }
    var aside = document.querySelector('.Detail__aside');
    var card = aside && aside.querySelector('.CardContact');
    if (card && !aside.querySelector('.imx-selo')) {
      var bloco = card;                           // filho direto da coluna que contem o formulario
      while (bloco.parentElement && bloco.parentElement !== aside) bloco = bloco.parentElement;
      bloco.insertBefore(selo('imx-selo-imovel'), bloco.firstChild);
    }
    /* celular: nota do Google na linha da referencia, acima do titulo do anuncio. Fica na primeira tela e longe dos
       botoes flutuantes (WhatsApp, video e menu de baixo). Nao empurra o conteudo. O CSS esconde no computador. */
    var h1 = document.querySelector('.Detail h1');
    var corpo = h1 && h1.closest('.Detail__body');
    if (corpo) {
      var topoInfo = h1;                          // filho direto do corpo: referencia, titulo, bairro e preco
      while (topoInfo.parentElement && topoInfo.parentElement !== corpo) topoInfo = topoInfo.parentElement;
      if (topoInfo !== h1) {
        if (!topoInfo.classList.contains('imx-ref')) topoInfo.classList.add('imx-ref');
        if (!corpo.querySelector('.imx-selo-linha')) topoInfo.appendChild(selo('imx-selo-linha', GOOGLE.curto));
      }
    }
  }

  /* ---------- Nomes para os botoes so com icone (leitores de tela) ---------- */
  function acessos() {
    var nomes = ['Favoritar imóvel', 'Compartilhar imóvel', 'Imprimir ficha do imóvel'];
    var grupos = document.querySelectorAll('.Detail [class*="sc-oriifh-10"]');
    for (var g = 0; g < grupos.length; g++) {
      var bs = grupos[g].querySelectorAll('button');
      if (bs.length !== nomes.length) continue;
      for (var i = 0; i < bs.length; i++) if (!bs[i].getAttribute('aria-label')) bs[i].setAttribute('aria-label', nomes[i]);
    }
  }

  /* ---------- Fotos do anuncio no celular: avisa quantas fotos ha (o toque na foto abre a galeria) ---------- */
  function fotos() {
    var img = document.querySelector('.Detail [class*="sc-oriifh-1"].mobile-only img') || document.querySelector('.Detail .mobile-only img');
    var box = img && img.parentElement;
    if (!box) return;
    var n = 0;
    try {
      var d = window.__NEXT_REDUX_STORE__.getState().property.data;
      if (d && d.images_extra) n = d.images_extra.length + 1;
    } catch (e) {}
    if (!n) {
      var els = document.querySelectorAll('.Detail .desktop-only div');
      for (var i = 0; i < els.length && !n; i++) {
        var m = els[i].children.length ? null : (els[i].textContent || '').match(/^\+(\d+)$/);
        if (m) n = Number(m[1]) + 5;
      }
    }
    var old = box.querySelector('.imx-fotos');
    if (n < 2) { if (old) box.removeChild(old); return; }
    var txt = 'Ver ' + n + ' fotos';
    if (old) { if (old.lastChild.textContent !== txt) old.lastChild.textContent = txt; return; }
    var s = document.createElement('span'); s.className = 'imx-fotos';
    s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="3" y="7" width="14" height="12" rx="2.5"/><path d="M7 4h11a2.500 2.500 0 0 1 2.500 2.500V16"/><path d="m3.500 16 3.500-3.500 3 3 2.500-2.500 4.500 4.500"/></svg><b></b>';
    s.lastChild.textContent = txt;
    box.appendChild(s);
  }

  /* ---------- Titulo das listagens ---------- */
  function tira(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }
  function tituloLista() {
    var m = location.pathname.replace(/\/+$/, '').match(/^\/(comprar|alugar)\/([a-z-]+)\/araguari-mg$/);
    var old = document.getElementById('imx-h1');
    var oldA = document.getElementById('imx-h1-a');
    if (!m || !PL[m[2]]) { tira(old); tira(oldA); return; }
    var lista = document.querySelector('main section');           // secao dos resultados (vale no computador e no celular)
    var wrap = lista && lista.parentElement;
    if (!wrap || wrap.tagName === 'MAIN') return;
    var v = m[1] === 'comprar' ? VENDA[m[2]] : null;
    var txt = v ? v[0] : PL[m[2]] + (m[1] === 'comprar' ? ' à venda' : ' para alugar') + ' em Araguari/MG';
    if (!(old && old.parentElement === wrap)) {
      tira(old); old = null;
      if (!document.querySelector('h1')) {          // se o Tecimob passar a ter titulo, nao duplica
        old = document.createElement('h1'); old.id = 'imx-h1';
        wrap.insertBefore(old, wrap.firstChild);
      }
    }
    if (old && old.textContent !== txt) old.textContent = txt;
    /* link para a pagina de venda do tipo, logo abaixo do titulo */
    if (!v) { tira(oldA); return; }
    if (oldA && oldA.parentElement === wrap && oldA.getAttribute('data-p') === v[1]) return;
    tira(oldA);
    var p = document.createElement('p'); p.id = 'imx-h1-a'; p.setAttribute('data-p', v[1]);
    var a = document.createElement('a'); a.href = v[1]; a.textContent = v[2] + ' →';
    p.appendChild(a);
    wrap.insertBefore(p, old ? old.nextSibling : wrap.firstChild);
  }

  /* ---------- Fotos dos cartões das páginas de SEO (#iml) ----------
     Os cartões guardam o endereço da foto do dia em que foram montados. Quando o Tecimob regera as fotos
     de um anúncio (troca de foto, marca d'água), o endereço antigo some (404). Aqui a foto que falha é
     trocada pela capa atual do anúncio (og:image da página do imóvel). Enquanto isso, ou se não houver
     capa, o cartão fica com o fundo neutro, sem ícone de imagem quebrada. Só busca o que quebrou. */
  var capaFila = [], capaAtivos = 0;
  function capaCss() {
    if (document.getElementById('imx-capa-css')) return;
    var st = document.createElement('style'); st.id = 'imx-capa-css';
    st.textContent = '.c img.imx-sem-foto{opacity:0}';
    (document.head || document.documentElement).appendChild(st);
  }
  function capaProxima() {
    while (capaAtivos < 3 && capaFila.length) {
      capaAtivos++;
      capaFila.shift()().then(fim, fim);
    }
    function fim() { capaAtivos--; capaProxima(); }
  }
  function capaConserta(img) {
    if (img.__imxCapa) return; img.__imxCapa = 1;
    capaCss(); img.classList.add('imx-sem-foto');
    var a = img.closest && img.closest('a.c[href]'); if (!a) return;
    var href = a.getAttribute('href');
    capaFila.push(function () {
      return fetch(href, { credentials: 'omit' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (h) {
        var m = h.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/) || h.match(/<meta[^>]+content="([^"]+)"[^>]+property="og:image"/);
        if (!m) return;
        var u = m[1].replace(/&amp;/g, '&');
        if (u === img.src) return;
        img.addEventListener('load', function () { if (img.naturalWidth) img.classList.remove('imx-sem-foto'); });
        img.src = u;
      });
    });
    capaProxima();
  }
  function capaDoCartao(img) { return img && img.tagName === 'IMG' && img.closest && img.closest('#iml a.c'); }
  document.addEventListener('error', function (e) { if (capaDoCartao(e.target)) capaConserta(e.target); }, true);
  function capas() {
    [].forEach.call(document.querySelectorAll('#iml a.c img'), function (i) { if (i.complete && !i.naturalWidth) capaConserta(i); });
  }


  /* ---------- Página do imóvel (20/12/2026, pedido dele) ----------
     1) Esconde o cartão "Agende agora sua visita" do Tecimob (o painel não tem chave para tirar).
     2) Balão do WhatsApp com a mensagem já citando a referência, o título e o link do anúncio. Vai para o fixo.
     24/12/2026: o balão do Tecimob (.sc-1q2d7l8-1) aparece no anúncio em horário de atendimento e ficava
     embaixo do nosso; some só em /imovel/ (classe imx-imovel no <html>). No celular o nosso fica sempre
     acima da barra laranja (60 px), que só surge depois da rolagem e antes ficava embaixo do balão. */
  var WA_FIXO = '553432490430';
  function semAgenda() {
    if (!/^\/imovel\//.test(location.pathname)) return;
    [].forEach.call(document.querySelectorAll('h2,h3'), function (h) {
      if (h.textContent.trim() !== 'Agende agora sua visita') return;
      var c = h.parentElement;
      if (c && c.textContent.length < 220 && c.querySelector('button')) c.style.display = 'none';
    });
  }
  function dadosImovel() {
    var d = null;
    try { d = window.__NEXT_REDUX_STORE__.getState().property.data; } catch (e) {}
    var ref = (d && d.reference) || (location.pathname.match(/\/(\d+)\/?$/) || [])[1] || '';
    var tit = (d && (d.title_formatted || d.meta_title)) || document.title.split(/\s+\|\s+/)[0] || '';
    return { ref: String(ref), tit: String(tit).replace(/\s+/g, ' ').trim() };
  }
  function balaoWa() {
    var el = document.getElementById('imx-wa'), noImovel = /^\/imovel\//.test(location.pathname);
    document.documentElement.classList.toggle('imx-imovel', noImovel);
    if (!noImovel) { if (el) el.style.display = 'none'; return; }
    if (!document.getElementById('imx-wa-css')) {
      var st = document.createElement('style'); st.id = 'imx-wa-css';
      st.textContent = '#imx-wa{position:fixed;right:18px;bottom:calc(var(--imx-wa-b,20px) + env(safe-area-inset-bottom,0px));z-index:2147482999;' +
        'width:58px;height:58px;border-radius:50%;background:#25D366;color:#fff;display:flex;align-items:center;justify-content:center;' +
        'box-shadow:0 8px 24px rgba(0,0,0,.28);text-decoration:none;-webkit-tap-highlight-color:transparent;transition:transform .2s ease}' +
        '#imx-wa:active{transform:scale(.94)}#imx-wa svg{width:31px;height:31px}' +
        '@media (hover:hover){#imx-wa:hover{transform:scale(1.06)}}@media print{#imx-wa{display:none}}' +
        'html.imx-imovel .sc-1q2d7l8-1{display:none!important}';
      document.head.appendChild(st);
    }
    if (!el) {
      el = document.createElement('a'); el.id = 'imx-wa'; el.target = '_blank'; el.rel = 'noopener';
      el.setAttribute('aria-label', 'Falar no WhatsApp sobre este imóvel');
      el.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.17.2-.3.3-.49.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.01-1.04 2.47 0 1.46 1.06 2.87 1.21 3.07.15.2 2.09 3.2 5.07 4.48.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.94.95-3.48-.22-.36a9.42 9.42 0 1 1 7.99 4.41zm8.02-17.44A11.27 11.27 0 0 0 12.04.75 11.3 11.3 0 0 0 2.25 17.7L.65 23.25l5.68-1.49a11.28 11.28 0 0 0 5.71 1.46h.01a11.3 11.3 0 0 0 8.02-19.16z"/></svg>';
      document.body.appendChild(el);
    }
    el.style.display = '';
    var d = dadosImovel();
    var msg = 'Olá! Vi no site da iMartins o imóvel' + (d.ref ? ' Ref. ' + d.ref : '') + (d.tit ? ' (' + d.tit + ')' : '') +
      ' e gostaria de mais informações.\n\n' + location.origin + location.pathname;
    el.href = 'https://wa.me/' + WA_FIXO + '?text=' + encodeURIComponent(msg);
    // acima da barra laranja do Tecimob no celular (Início, Histórico, Favoritos)
    var extra = 0, n = document.elementFromPoint(innerWidth / 2, innerHeight - 3);
    while (n && n !== document.body && n !== document.documentElement) {
      if (n !== el && getComputedStyle(n).position === 'fixed') {
        var r = n.getBoundingClientRect();
        if (r.width > innerWidth * 0.6 && r.height < 140) extra = r.height;
        break;
      }
      n = n.parentElement;
    }
    if (innerWidth < 800) extra = Math.max(extra, 60);   // barra Início, Histórico, Favoritos e menu
    el.style.setProperty('--imx-wa-b', (extra + 16) + 'px');
  }

  /* ---------- Marca do anúncio no WhatsApp (24/12/2026, pedido dele) ----------
     Quem chega pelo anúncio do Google (gclid, gbraid ou wbraid no endereço, ou utm_source=google com utm_medium=cpc)
     fica marcado na aba (sessionStorage, sem dado pessoal) e toda mensagem de WhatsApp aberta pelo site ganha, no fim,
     "Vim pelo anúncio do Google." Assim dá para contar no WhatsApp os contatos que vieram do anúncio.
     Cobre os links do site (wa.me e api.whatsapp.com, inclusive o balão do anúncio e os das páginas próprias), o número
     do topo e do rodapé e o botão flutuante do Tecimob (eles criam um link solto e chamam .click()) e window.open.
     Para desligar, apague este bloco. Teste: window.__imxMarcaWa(url) devolve o endereço como ficaria. */
  var ADS_K = 'imx_ads', ADS_MARCA = 'Vim pelo anúncio do Google.';
  try {
    var adsQ = location.search || '';
    if (/[?&](gclid|gbraid|wbraid)=/.test(adsQ) ||
        (/[?&]utm_source=google(&|$)/i.test(adsQ) && /[?&]utm_medium=(cpc|ppc|paid)(&|$)/i.test(adsQ))) sessionStorage.setItem(ADS_K, '1');
  } catch (e) {}
  function veioDoAnuncio() { try { return sessionStorage.getItem(ADS_K) === '1'; } catch (e) { return false; } }
  function marcaWa(href) {
    if (!href || typeof href !== 'string' || !veioDoAnuncio()) return href;
    var u;
    try { u = new URL(href, location.href); } catch (e) { return href; }
    if (!/(^|\.)(wa\.me|whatsapp\.com)$/i.test(u.hostname)) return href;
    var txt = u.searchParams.get('text') || '';
    if (txt.indexOf(ADS_MARCA) !== -1) return href;
    var partes = [];
    u.searchParams.forEach(function (v, k) { if (k !== 'text') partes.push(encodeURIComponent(k) + '=' + encodeURIComponent(v)); });
    partes.push('text=' + encodeURIComponent((txt ? txt + '\n\n' : '') + ADS_MARCA));
    return u.origin + u.pathname + '?' + partes.join('&') + u.hash;
  }
  window.__imxMarcaWa = marcaWa;
  function marcaClique(e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var n = marcaWa(a.href);
    if (n !== a.href) a.href = n;
  }
  document.addEventListener('click', marcaClique, true);
  document.addEventListener('auxclick', marcaClique, true);
  var clickOrig = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    try { var n = marcaWa(this.href); if (n !== this.href) this.href = n; } catch (e) {}
    return clickOrig.apply(this, arguments);
  };
  var openOrig = window.open;
  window.open = function (url) {
    var args = [].slice.call(arguments);
    try { if (typeof url === 'string') args[0] = marcaWa(url); } catch (e) {}
    return openOrig.apply(window, args);
  };

  /* So mexe na pagina depois de carregada, para nao atrapalhar a montagem do site pelo Tecimob. */
  function tudo() {
    try { tituloLista(); } catch (e) {}
    try { selos(); } catch (e) {}
    try { fotos(); } catch (e) {}
    try { acessos(); } catch (e) {}
    try { capas(); } catch (e) {}
    try { semAgenda(); } catch (e) {}
    try { balaoWa(); } catch (e) {}
  }
  function serie() { [60, 500, 1500, 3500].forEach(function (t) { setTimeout(tudo, t); }); }
  if (document.readyState === 'complete') serie(); else window.addEventListener('load', serie);
  ['pushState', 'replaceState'].forEach(function (fn) {
    var orig = history[fn];
    if (typeof orig !== 'function') return;
    history[fn] = function () { var r = orig.apply(this, arguments); serie(); return r; };
  });
  window.addEventListener('popstate', serie);
})();
