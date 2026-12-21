/* iMartins - titulos e descricoes de SEO que o painel do Tecimob nao deixa editar.
   1) Listagens, contato, negocie e blog: provisorio, ate o Tecimob corrigir a tela "SEO > Paginas de listagem".
   2) Paginas de imovel: o titulo automatico do Tecimob se repete entre imoveis do mesmo tipo e bairro;
      aqui ele ganha quartos, area e referencia. Titulos escritos a mao so recebem a referencia. */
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
  /* Casas, apartamentos e terrenos à venda têm página própria (/casas-a-venda-araguari e as outras duas).
     Desde 21/12/2026 a listagem do Tecimob desses três tipos fica como "busca com filtros", para as duas
     páginas não disputarem a mesma busca no Google. O link para a página de venda fica no site-extras.js. */
  var BUSCA = {
    casa: {
      t: 'Buscar casas em Araguari/MG com filtros | iMartins',
      d: 'Filtre as casas à venda da iMartins em Araguari/MG por bairro, preço e quartos e fale com a gente pelo WhatsApp.'
    },
    apartamento: {
      t: 'Buscar apartamentos em Araguari/MG com filtros | iMartins',
      d: 'Filtre os apartamentos à venda da iMartins em Araguari/MG por bairro, preço e quartos e fale com a gente pelo WhatsApp.'
    },
    terreno: {
      t: 'Buscar terrenos em Araguari/MG com filtros | iMartins',
      d: 'Filtre os terrenos e lotes à venda da iMartins em Araguari/MG por bairro, preço e tamanho e fale com a gente pelo WhatsApp.'
    }
  };

  /* ---------- Paginas de imovel ---------- */
  var MAX = 85;                                   // tamanho-alvo do titulo
  var NOME = { 'pavilhao-galpao': 'Galpão' };     // nome do tipo quando o do Tecimob nao serve
  var RURAL = { fazenda: 1, sitio: 1, chacara: 1, rancho: 1, haras: 1, area: 1 };
  var LOTE = { terreno: 1, area: 1, loteamento: 1 };
  var ndProp;                                     // imovel do __NEXT_DATA__, lido uma vez

  function propData(ref) {
    var d = null;
    try {
      var st = window.__NEXT_REDUX_STORE__;
      d = st && st.getState().property && st.getState().property.data;
    } catch (e) { d = null; }
    if (!d || String(d.reference) !== ref) {
      try {
        if (ndProp === undefined) {
          var nd = window.__NEXT_DATA__;
          if (!nd) { var el = document.getElementById('__NEXT_DATA__'); nd = el ? JSON.parse(el.textContent) : null; }
          if (nd) ndProp = (nd.props && nd.props.initialState && nd.props.initialState.property && nd.props.initialState.property.data) || null;
        }
        d = ndProp;
      } catch (e) { d = null; }
    }
    return d && String(d.reference) === ref ? d : null;
  }

  function num(v) {                               // "336" | "258,14" | "5.555" -> numero
    if (v === null || v === undefined) return null;
    var s = String(v).trim();
    if (!s) return null;
    s = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(',', '.');
    var n = parseFloat(s);
    return isFinite(n) && n > 0 ? n : null;
  }
  function fmt(n, dec) {                          // 12000 -> "12.000"; 45.5 -> "45,5"
    var r = dec ? Math.round(n * 10) / 10 : Math.round(n);
    var p = String(r).split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return p.join(',');
  }
  function pl(n, um, mais) { return fmt(n) + ' ' + (n === 1 ? um : mais); }
  function palavras(s) {
    s = String(s || '').toLowerCase();
    if (s.normalize) s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
    return s.replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  }

  function ehAutomatico(cur, tp, sub) {           // titulo gerado pelo Tecimob, sem nada escrito a mao
    var m = cur.match(/^(.+?) (à venda|para alugar|para locação|para temporada)(.*)$/);
    if (!m) return false;
    var resto = m[3];
    if (!(resto === '' || /^ em .+\/[A-Z]{2}$/.test(resto) || /^ no bairro .+ em .+\/[A-Z]{2}$/.test(resto))) return false;
    var ok = palavras((tp.title || '') + ' ' + (sub.title || ''));
    var pre = palavras(m[1]);
    for (var i = 0; i < pre.length; i++) if (ok.indexOf(pre[i]) < 0) return false;
    return pre.length > 0;
  }

  function areaTxt(d, tyid) {
    var a = d.areas || {};
    var x = a.primary_area || ((LOTE[tyid] || RURAL[tyid]) ? (a.total_area || a.ground_total_area) : null);
    var n = x ? num(x.value) : null;
    if (!n || n < 10) return '';
    var m = x.measure || 'm²';
    if (m === 'm²' && RURAL[tyid] && n >= 10000) return fmt(n / 10000, true) + ' ha';
    return fmt(n, n < 100) + ' ' + m;
  }
  function frenteLateral(d, tyid) {               // "(12x28)" so para lote regular
    if (tyid !== 'terreno') return '';
    var a = d.areas || {};
    function g(k) { return a[k] ? num(a[k].value) : null; }
    var f = g('front_ground'), b = g('back_ground'), r = g('right_ground'), l = g('left_ground');
    var lat = r || l;
    if (!f || !lat || f > 500 || lat > 500) return '';
    if (b && Math.abs(b - f) / f > 0.05) return '';
    if (r && l && Math.abs(r - l) / r > 0.05) return '';
    var tot = num((a.primary_area || a.total_area || {}).value);
    if (tot && Math.abs(f * lat - tot) / tot > 0.1) return '';
    return '(' + fmt(f, true) + 'x' + fmt(lat, true) + ')';
  }

  function buildProp(d) {
    var ref = String(d.reference || '').trim();
    var cur = String(d.meta_title || '').replace(/\s+/g, ' ').trim();
    if (!ref || !cur) return null;
    var sub = d.subtype || {}, tp = sub.type || {};
    var tyid = tp.id || '';
    var ty = NOME[tyid] || tp.title || '';
    var aluguel = /ALUG|LOCA/i.test(d.transaction || '');
    var acao = aluguel ? 'para alugar' : (/TEMPOR/i.test(d.transaction || '') ? 'para temporada' : 'à venda');
    var partes = String((d.address && d.address.formatted) || '').split(' - ');
    var cidade = partes[partes.length - 1].trim();
    if (!/\/[A-Z]{2}$/.test(cidade)) cidade = '';
    var bairro = partes.length > 1 ? partes[partes.length - 2].trim() : '';
    var rural = /rural/i.test(bairro);
    var lugar = !bairro ? 'em ' + cidade
      : rural ? 'na zona rural de ' + cidade
      : (bairro === 'Centro' ? 'no Centro' : 'no bairro ' + bairro);

    var r = d.rooms || {};
    var q = num(r.bedroom && r.bedroom.value), su = num(r.suite && r.suite.value), vg = num(r.garage && r.garage.value);
    if (q && q > 20) q = null;
    if (su && (!q || su > q)) su = null;
    if (vg && vg > 20) vg = null;
    if (LOTE[tyid]) { q = null; su = null; vg = null; }
    var soSuites = q && su === q;
    var Q = q ? (soSuites ? pl(q, 'suíte', 'suítes') : pl(q, 'quarto', 'quartos')) : '';
    var S = (su && !soSuites) ? pl(su, 'suíte', 'suítes') : '';
    var V = vg ? pl(vg, 'vaga', 'vagas') : '';
    var A = areaTxt(d, tyid);
    var F = A ? frenteLateral(d, tyid) : '';

    function attrs(useA, useS, useV, useF) {
      var out = [];
      if (Q) out.push(Q + (useS && S ? ' (' + S + ')' : ''));
      if (useV && V) out.push(V);
      if (useA && A) out.push(A + (useF && F ? ' ' + F : ''));
      return out;
    }

    var t;
    if (ty && cidade && ehAutomatico(cur.replace(/^Imobili[aá]ria em Araguari\s*[-–]?\s*/i, ''), tp, sub)) {
      var fim = ' ' + acao + ' ' + lugar + ((bairro && !rural) ? ' – ' + cidade : '') + ' | Ref. ' + ref;
      var monta = function (a, s, v, f) { var x = attrs(a, s, v, f); return ty + (x.length ? ' ' + x.join(', ') : '') + fim; };
      var useA = !Q, useS = false, useV = false, useF = false;      // sem quartos, a area e o que diferencia
      if (!useA && monta(true, false, false, false).length <= MAX) useA = true;
      if (monta(useA, true, false, false).length <= MAX) useS = true;
      if (monta(useA, useS, true, false).length <= MAX) useV = true;
      if (useA && monta(useA, useS, useV, true).length <= MAX) useF = true;
      t = monta(useA, useS, useV, useF);
    } else {
      var jaTem = new RegExp('(^|[^0-9A-Za-z])' + ref.replace(/[^0-9A-Za-z]/g, '.') + '([^0-9A-Za-z]|$)').test(cur);
      t = jaTem ? cur : cur + ' | Ref. ' + ref;
    }

    var dsc = null;
    var md = String(d.meta_description || '').replace(/\s+/g, ' ').trim();
    if (md.length < 70 && ty && cidade) {
      var x = attrs(true, true, true, true);
      var feat = !x.length ? '' : (Q ? ' com ' : ' de ') + (x.length > 1 ? x.slice(0, -1).join(', ') + ' e ' + x[x.length - 1] : x[0]);
      var preco = /^R\$\s?[1-9]/.test(d.price || '') ? ', por ' + String(d.price).replace(/^R\$\s?/, 'R$ ') + (aluguel ? ' por mês' : '') : '';
      dsc = ty + feat + ' ' + acao + ' ' + lugar + ((bairro && !rural) ? ', em ' + cidade : '') + preco + '. Ref. ' + ref + '.';
      var cta = [' Veja as fotos e fale com a iMartins pelo WhatsApp.', ' Veja as fotos no site da iMartins.'];
      for (var i = 0; i < cta.length; i++) if ((dsc + cta[i]).length <= 160) { dsc += cta[i]; break; }
    }
    return { t: t, d: dsc };
  }

  /* ---------- Escolha do titulo por pagina ---------- */
  function build() {
    var p = location.pathname.replace(/\/+$/, '') || '/';
    if (FIX[p]) return FIX[p];
    var mi = p.match(/^\/imovel\/[^/]+\/([^/]+)$/);
    if (mi) {
      var d = propData(decodeURIComponent(mi[1]));
      return d ? buildProp(d) : null;
    }
    var m = p.match(/^\/(comprar|alugar)\/([a-z-]+)\/araguari-mg$/);
    if (!m || !PL[m[2]]) return null;
    if (m[1] === 'comprar' && BUSCA[m[2]]) return BUSCA[m[2]];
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
    var dd = (n ? 'Veja ' + n + (n === '1' ? ' anúncio de ' : ' anúncios de ') : 'Veja ') + nome.toLowerCase() + ' ' + acao +
      ' em Araguari/MG com fotos, preço e localização. Filtre por bairro e valor e fale com a iMartins pelo WhatsApp.';
    return { t: t, d: dd };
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
    if (!o || !o.t) return;
    busy = true;
    try {
      if (document.title !== o.t) document.title = o.t;
      setMeta('meta[property="og:title"]', o.t);
      setMeta('meta[name="twitter:title"]', o.t);
      if (o.d) {
        setMeta('meta[name="description"]', o.d);
        setMeta('meta[property="og:description"]', o.d);
        setMeta('meta[name="twitter:description"]', o.d);
      }
    } finally { busy = false; }
  }
  function depois() { setTimeout(apply, 60); setTimeout(apply, 600); }

  window.__imxSeoTitulo = buildProp;              // para conferir um imovel pelo console
  apply();
  try {
    new MutationObserver(apply).observe(document.head, { childList: true, subtree: true, characterData: true });
  } catch (e) {}
  ['pushState', 'replaceState'].forEach(function (fn) {
    var orig = history[fn];
    if (typeof orig !== 'function') return;
    history[fn] = function () {
      var r = orig.apply(this, arguments);
      depois();
      return r;
    };
  });
  window.addEventListener('popstate', depois);
  document.addEventListener('DOMContentLoaded', apply);
  window.addEventListener('load', depois);
})();
