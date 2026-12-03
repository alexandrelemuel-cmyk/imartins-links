/* iMartins - extras do site: titulo (H1) das listagens, selo da nota do Google, contador de fotos e nomes dos botoes de icone.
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
  function tituloLista() {
    var m = location.pathname.replace(/\/+$/, '').match(/^\/(comprar|alugar)\/([a-z-]+)\/araguari-mg$/);
    var old = document.getElementById('imx-h1');
    if (!m || !PL[m[2]]) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    var lista = document.querySelector('main section');           // secao dos resultados (vale no computador e no celular)
    var wrap = lista && lista.parentElement;
    if (!wrap || wrap.tagName === 'MAIN') return;
    var txt = PL[m[2]] + (m[1] === 'comprar' ? ' à venda' : ' para alugar') + ' em Araguari/MG';
    if (old && old.parentElement === wrap) { if (old.textContent !== txt) old.textContent = txt; return; }
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (document.querySelector('h1')) return;     // se o Tecimob passar a ter titulo, nao duplica
    var h = document.createElement('h1'); h.id = 'imx-h1'; h.textContent = txt;
    wrap.insertBefore(h, wrap.firstChild);
  }

  /* So mexe na pagina depois de carregada, para nao atrapalhar a montagem do site pelo Tecimob. */
  function tudo() {
    try { tituloLista(); } catch (e) {}
    try { selos(); } catch (e) {}
    try { fotos(); } catch (e) {}
    try { acessos(); } catch (e) {}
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
