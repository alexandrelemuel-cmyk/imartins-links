/* Seleção de imóveis para o cliente · página leve em link.imartins.imb.br/<cliente> (18/12/2026)
 * A página traz em window.IMS: nome (primeiro nome), busca (caminho da busca do site), slug
 * e p1 (a 1ª página da busca já pedida no <head>, para ganhar tempo).
 * A lista vem da própria busca do site (imartins.imb.br/comprar/...), que aceita leitura de outro
 * domínio (CORS); daqui só se lê o __NEXT_DATA__ dela. Sem o Tecimob inteiro carregando no celular.
 * Se a lista não vier, abre a página antiga do site (/selecao?c=<slug>). */
(function () {
  var C = window.IMS || {};
  var SITE = 'https://imartins.imb.br';
  var WA = 'https://wa.me/553432490430?text=';
  var raiz = document.getElementById('ims');
  if (!raiz || !C.busca) return;
  var elT = document.getElementById('ims-t'), elS = document.getElementById('ims-s'),
      elG = document.getElementById('ims-g'), elM = document.getElementById('ims-m'),
      elW = document.getElementById('ims-w');
  var nome = String(C.nome || '').replace(/[<>]/g, '').slice(0, 30);
  var pagina = 1, paginas = 1, total = 0, tentou = false;

  var TIPOS = {
    apartamento: ['apartamento', 'apartamentos', 'estes'],
    casa: ['casa', 'casas', 'estas'],
    terreno: ['terreno', 'terrenos', 'estes'],
    sobrado: ['sobrado', 'sobrados', 'estes'],
    chacara: ['chácara', 'chácaras', 'estas'],
    comercial: ['imóvel comercial', 'imóveis comerciais', 'estes']
  };
  var GERAL = ['imóvel', 'imóveis', 'estes'];

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function numero(s) {
    var n = parseFloat(String(s || '').replace(/\./g, '').replace(',', '.'));
    return isFinite(n) && n > 0 ? n : 0;
  }
  function reais(v) {
    if (v >= 1e6) {
      var m = (Math.round(v / 1e4) / 100).toString().replace('.', ',');
      return 'R$ ' + m + (v < 2e6 ? ' milhão' : ' milhões');
    }
    if (v >= 1000 && v % 1000 === 0) return 'R$ ' + (v / 1000) + ' mil';
    return 'R$ ' + Math.round(v).toLocaleString('pt-BR');
  }
  function lerBusca() {
    var u = new URL(C.busca, SITE);
    var partes = u.pathname.split('/');
    return {
      aluguel: partes[1] === 'alugar',
      tipo: TIPOS[partes[2]] || GERAL,
      araguari: /araguari/.test(u.pathname),
      min: numero(u.searchParams.get('minValue')),
      max: numero(u.searchParams.get('maxValue'))
    };
  }
  var B = lerBusca();

  function titulo() {
    elT.textContent = '';
    if (nome) {
      elT.appendChild(el('em', '', nome));
      elT.appendChild(document.createTextNode(', separei ' + B.tipo[2] + ' ' + B.tipo[1] + ' para você.'));
    } else {
      elT.textContent = 'Separei ' + B.tipo[2] + ' ' + B.tipo[1] + ' para você.';
    }
    elW.href = WA + encodeURIComponent('Olá! ' + (nome ? 'Sou ' + nome + '. ' : '') + 'Vi a minha seleção de ' + B.tipo[1] +
      ' no site da iMartins e quero ajuda para encontrar o ideal.');
  }
  function resumo() {
    var faixa = B.min && B.max ? ', de ' + reais(B.min) + ' a ' + reais(B.max)
      : B.min ? ', a partir de ' + reais(B.min)
      : B.max ? ', até ' + reais(B.max) : '';
    elS.textContent = '';
    elS.appendChild(el('b', '', total + ' ' + (total === 1 ? B.tipo[0] : B.tipo[1])));
    elS.appendChild(document.createTextNode(' ' + (B.aluguel ? 'para alugar' : 'à venda') +
      (B.araguari ? ' em Araguari' : '') + faixa + '. A lista vem direto do nosso site.'));
  }
  function esqueleto(n) {
    for (var i = 0; i < n; i++) {
      var s = el('div', 'sk');
      s.appendChild(el('i', 'a')); s.appendChild(el('i', 'l')); s.appendChild(el('i', 'l s')); s.appendChild(el('i', 'l e'));
      elG.appendChild(s);
    }
  }
  function limpaEsqueleto() {
    var s = elG.querySelectorAll('.sk');
    for (var i = 0; i < s.length; i++) s[i].parentNode.removeChild(s[i]);
  }
  function aviso(forte, texto) {
    var a = el('div', 'aviso glass');
    a.appendChild(el('b', '', forte));
    a.appendChild(document.createTextNode(texto));
    elG.appendChild(a);
  }
  function caracteristicas(p) {
    var o = [];
    function q(v, um, varios) { if (v > 0) o.push(v + ' ' + (v === 1 ? um : varios)); }
    q(p.q, 'quarto', 'quartos'); q(p.su, 'suíte', 'suítes'); q(p.g, 'vaga', 'vagas');
    if (p.a) o.push(p.a);
    return o.join(' · ');
  }
  var nCartao = 0;
  function cartao(p) {
    var link = SITE + (/^\/imovel\//.test(p.u) ? p.u : '/');
    var nomeImovel = p.t || 'Imóvel';
    var c = el('article', 'c');
    var f = el('a', 'f'); f.href = link;
    if (p.i && /^https:\/\//.test(p.i)) {
      var im = el('img');
      im.alt = nomeImovel; im.decoding = 'async'; im.width = 600; im.height = 450;
      if (nCartao < 2) { im.setAttribute('fetchpriority', 'high'); } else { im.loading = 'lazy'; }
      im.src = p.i;
      f.appendChild(im);
    }
    nCartao++;
    if (p.s) f.appendChild(el('span', 'tarja', p.s));
    c.appendChild(f);
    var b = el('div', 'b');
    b.appendChild(el('p', 'loc', String(p.l || '').replace(' - ', ' · ')));
    var h = el('h3'); var ha = el('a', '', nomeImovel); ha.href = link; h.appendChild(ha); b.appendChild(h);
    var car = caracteristicas(p); if (car) b.appendChild(el('p', 'car', car));
    var pe = el('div', 'pe');
    pe.appendChild(el('b', 'pr', String(p.p || 'Consulte').replace(/^R\$\s*/, 'R$ ')));
    if (p.r) pe.appendChild(el('span', 'ref', 'Ref. ' + p.r));
    b.appendChild(pe);
    var ac = el('div', 'ac');
    var ver = el('a', 'ver', 'Ver fotos'); ver.href = link; ac.appendChild(ver);
    var it = el('a', 'int'); it.target = '_blank'; it.rel = 'noopener';
    it.href = WA + encodeURIComponent('Olá! ' + (nome ? 'Sou ' + nome + '. ' : '') + 'Tenho interesse no imóvel ref. ' +
      (p.r || '') + ' (' + nomeImovel + '), que vi na minha seleção da iMartins.');
    it.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.85L2.2 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2zm0 1.8a8 8 0 1 1-4.1 14.87l-.3-.17-2.85.75.76-2.78-.19-.3A8 8 0 0 1 12 4z"/></svg>';
    it.appendChild(document.createTextNode('Tenho interesse'));
    ac.appendChild(it); b.appendChild(ac);
    c.appendChild(b);
    return c;
  }
  function url(pg) {
    var u = new URL(C.busca, SITE);
    u.searchParams.set('offset', pg);
    if (!u.searchParams.get('limit')) u.searchParams.set('limit', '21');
    return u.href;
  }
  function item(p) {
    var r = p.rooms || {}, a = p.areas || {};
    function n(k) { var v = r[k] && +r[k].value; return v > 0 ? v : 0; }
    var ar = a.primary_area || a.built_area;
    var img = p.images && p.images[0] && p.images[0].file_url;
    return {
      u: '/imovel/' + String(p.url || '').replace(/^\/+/, ''),
      t: p.title_formatted || p.meta_title || 'Imóvel',
      i: img ? (img.medium || img.large || '') : '',
      s: p.stripe_text && p.stripe_text !== 'Indefinido' ? p.stripe_text : '',
      l: String((p.address && p.address.formatted) || ''),
      q: n('bedroom'), su: n('suite'), g: n('garage'),
      a: ar && numero(ar.value) ? String(ar.value).replace(/,00$/, '') + ' ' + (ar.measure || 'm²') : '',
      p: String(p.price || ''),
      r: p.reference || ''
    };
  }
  function ler(h) {
    var m = String(h || '').match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!m) throw new Error('sem dados');
    var P = JSON.parse(m[1]).props.initialState.properties;
    var pg = (P.meta && P.meta.pagination) || {};
    var dados = P.data || [];
    return { ok: true, total: +pg.total || dados.length, paginas: +pg.total_pages || 1, itens: dados.map(item) };
  }
  function pedir(pg) {
    var p = (pg === 1 && C.p1) ? C.p1 : null;
    C.p1 = null;
    if (!p) p = fetch(url(pg), { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.text(); });
    return p.then(ler);
  }
  function antiga() { location.replace(SITE + '/selecao?c=' + encodeURIComponent(C.slug || '')); }
  function mostrar() {
    elM.disabled = true;
    if (pagina > 1) esqueleto(3);
    pedir(pagina).then(function (j) {
      if (!j || !j.ok) throw new Error((j && j.erro) || 'sem lista');
      total = +j.total || 0; paginas = +j.paginas || 1;
      limpaEsqueleto();
      var lista = j.itens || [];
      if (pagina === 1 && !lista.length) {
        elT.textContent = (nome ? nome + ', ainda' : 'Ainda') + ' não encontrei o imóvel ideal.';
        elS.textContent = 'No momento não há imóveis nessa faixa no site.';
        aviso('Vou procurar para você.', 'Novos imóveis entram toda semana. Me chame no WhatsApp e eu aviso assim que aparecer um que combine.');
      } else {
        for (var i = 0; i < lista.length; i++) elG.appendChild(cartao(lista[i]));
        resumo();
      }
      elM.hidden = pagina >= paginas;
      elM.disabled = false;
    }).catch(function () {
      if (pagina === 1) { if (!tentou) { tentou = true; return mostrar(); } return antiga(); }
      limpaEsqueleto();
      pagina--;
      elM.disabled = false;
    });
  }
  elM.addEventListener('click', function () { pagina++; mostrar(); });
  titulo();
  mostrar();
})();
