/* iMartins - titulos e descricoes de SEO das paginas que o painel do Tecimob nao deixa editar.
   Provisorio: quando o Tecimob corrigir a tela "SEO > Paginas de listagem", cadastrar la e remover este arquivo. */
(function () {
  var FIX = {
    '/negocie': {
      t: 'Venda ou alugue seu imóvel em Araguari/MG | iMartins',
      d: 'Quer vender ou alugar seu imóvel em Araguari/MG? Cadastre os dados em poucos minutos e a iMartins entra em contato para avaliar e anunciar.'
    },
    '/contato': {
      t: 'Contato | iMartins Imobiliária em Araguari/MG',
      d: 'Fale com a iMartins Imobiliária em Araguari/MG: WhatsApp (34) 3249-0430, e-mail e endereço no Centro. Atendimento para compra, venda e aluguel de imóveis.'
    },
    '/postagens': {
      t: 'Blog da iMartins | Mercado imobiliário em Araguari/MG',
      d: 'Guias sobre comprar, vender, alugar e financiar imóveis em Araguari/MG, com custos, documentos e bairros.'
    }
  };
  var PL = {
    'imoveis': 'Imóveis', 'casa': 'Casas', 'apartamento': 'Apartamentos', 'terreno': 'Terrenos',
    'area': 'Áreas', 'chacara': 'Chácaras', 'fazenda': 'Fazendas', 'hotel': 'Hotéis', 'loja': 'Lojas',
    'loteamento': 'Loteamentos', 'pavilhao-galpao': 'Galpões e pavilhões', 'ponto-comercial': 'Pontos comerciais',
    'predio': 'Prédios', 'rancho': 'Ranchos', 'sala-comercial': 'Salas comerciais',
    'salao-comercial': 'Salões comerciais', 'sitio': 'Sítios', 'sobrado': 'Sobrados', 'flat': 'Flats',
    'garagem': 'Garagens', 'pousada': 'Pousadas', 'haras': 'Haras', 'industria': 'Indústrias', 'laje': 'Lajes'
  };
  var counts = {};

  function build() {
    var p = location.pathname.replace(/\/+$/, '') || '/';
    if (FIX[p]) return FIX[p];
    var m = p.match(/^\/(comprar|alugar)\/([a-z-]+)\/araguari-mg$/);
    if (!m || !PL[m[2]]) return null;
    var key = p + location.search;
    var c = (document.title.match(/(\d+)\s+im[óo]ve/i) || [])[1];
    if (c) counts[key] = c;
    var n = counts[key];
    var filtrado = /[?&](?!sort=|offset=|limit=)[^=&]+=/.test(location.search);
    if (!n && filtrado) return null;
    var nome = PL[m[2]];
    var acao = m[1] === 'comprar' ? 'à venda' : 'para alugar';
    var t = nome + ' ' + acao + ' em Araguari/MG' +
      (n ? ' – ' + n + (n === '1' ? ' opção' : ' opções') : ': todos os anúncios') + ' | iMartins';
    var d = (n ? 'Veja ' + n + (n === '1' ? ' anúncio de ' : ' anúncios de ') : 'Veja ') + nome.toLowerCase() + ' ' + acao +
      ' em Araguari/MG com fotos, preço e localização. Filtre por bairro e valor e fale com a iMartins pelo WhatsApp.';
    return { t: t, d: d };
  }

  function setMeta(sel, val) {
    var e = document.querySelector(sel);
    if (e && e.getAttribute('content') !== val) e.setAttribute('content', val);
  }

  var busy = false;
  function apply() {
    if (busy) return;
    var o;
    try { o = build(); } catch (e) { return; }
    if (!o) return;
    busy = true;
    try {
      if (document.title !== o.t) document.title = o.t;
      setMeta('meta[name="description"]', o.d);
      setMeta('meta[property="og:title"]', o.t);
      setMeta('meta[property="og:description"]', o.d);
      setMeta('meta[name="twitter:title"]', o.t);
      setMeta('meta[name="twitter:description"]', o.d);
    } finally { busy = false; }
  }

  apply();
  try {
    new MutationObserver(apply).observe(document.head, { childList: true, subtree: true, characterData: true });
  } catch (e) {}
  ['pushState', 'replaceState'].forEach(function (fn) {
    var orig = history[fn];
    if (typeof orig !== 'function') return;
    history[fn] = function () {
      var r = orig.apply(this, arguments);
      setTimeout(apply, 60); setTimeout(apply, 600);
      return r;
    };
  });
  window.addEventListener('popstate', function () { setTimeout(apply, 60); setTimeout(apply, 600); });
})();
