/* iMartins - extras do site: titulo (H1) das paginas de listagem e selo da nota do Google.
   Instalacao no Tecimob: <script defer src="https://link.imartins.imb.br/midia/js/site-extras.js"></script>
   Para atualizar a nota do Google, mude os valores de GOOGLE abaixo. */
(function () {
  if (window.__imxExtras) return; window.__imxExtras = 1;

  var GOOGLE = {
    nota: '4,9',
    texto: 'mais de 500 avaliações',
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
  function selo(cls) {
    var a = document.createElement('a');
    a.className = 'imx-selo ' + cls;
    a.href = GOOGLE.link; a.target = '_blank'; a.rel = 'noopener';
    a.title = 'Nota da iMartins no Google em ' + GOOGLE.conferido + '. Clique para ver as avaliações.';
    a.innerHTML = '<span class="imx-e" aria-hidden="true">★</span><b>' + GOOGLE.nota + '</b><span>no Google</span>' +
      '<i aria-hidden="true">·</i><span>' + GOOGLE.texto + '</span>';
    a.addEventListener('click', function () {
      try { if (window.gtag) window.gtag('event', 'clique_selo_google', { local: cls }); } catch (e) {}
    });
    return a;
  }
  function selos() {
    var topo = document.querySelector('.HeaderFullscreenSection');
    if (topo && !topo.querySelector('.imx-selo')) topo.appendChild(selo('imx-selo-topo'));
    var aside = document.querySelector('.Detail__aside');
    var card = aside && aside.querySelector('.CardContact');
    if (card && !aside.querySelector('.imx-selo')) {
      var bloco = card;                           // filho direto da coluna que contem o formulario
      while (bloco.parentElement && bloco.parentElement !== aside) bloco = bloco.parentElement;
      bloco.insertBefore(selo('imx-selo-imovel'), bloco.firstChild);
    }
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
