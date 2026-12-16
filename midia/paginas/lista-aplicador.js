/* iMartins · aplicador da lista completa por bairro (desde 15/12/2026).
   Rodar numa aba de https://app.tecimob.com.br, na tela Menu/Páginas, depois do lista-coletor.js (que roda no site).
   await __lstLoad(): lê os dados vindos do coletor (#LST...) e guarda em sessionStorage.
   __lstOpen(label): abre o editor da página com esse título de menu (um por vez; recarregue a tela antes do próximo).
   await __lstApply(label): no editor aberto, troca o número do texto de abertura, a seção "por bairro", o script do fim,
     o título e a descrição do Google. NÃO salva: devolve um resumo para conferir.
   await __lstSave(label): confere de novo e clica em "Salvar Página".
   Páginas atendidas: Casas à venda, Apartamentos à venda, Terrenos à venda. Não mexe nos cartões nem nos outros textos. */
(function () {
  var BASE = 'https://link.imartins.imb.br/';
  var CFG = {
    'Casas à venda': { k: 'casa', um: 'Casa', pl: 'casas', PL: 'Casas', min: 100, fim: 'Fotos, preços, simulação Caixa e visita pelo WhatsApp.' },
    'Apartamentos à venda': { k: 'apartamento', um: 'Apartamento', pl: 'apartamentos', PL: 'Apartamentos', min: 8, fim: 'Fotos, preços, simulação Caixa e visita pelo WhatsApp.' },
    'Terrenos à venda': { k: 'terreno', um: 'Terreno', pl: 'terrenos', PL: 'Terrenos', tit: 'terrenos e lotes', min: 50, fim: 'Medidas, preços e visita pelo WhatsApp.' }
  };
  var NOMES = { 'Jardim Botanico': 'Jardim Botânico', 'GranVille': 'Granville' };
  var OUTRAS = 'Outras regiões';
  window.__lstLabels = Object.keys(CFG);

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function slug(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function bairro(end) { var b = String(end || '').replace(/\s*-\s*Araguari(\/MG)?\s*$/i, '').trim(); if (!b || /^araguari$/i.test(b)) return OUTRAS; return NOMES[b] || b; }
  function preco(p) { var m = String(p || '').match(/^R\$\s?([\d.]+)/); if (!m) return 'Consulte o valor'; var n = parseInt(m[1].replace(/\./g, ''), 10); if (!n || n < 20000) return 'Consulte o valor'; return 'R$ ' + m[1]; }
  function titulo(t) { t = String(t || '').replace(/\s+/g, ' ').trim(); if (t.length <= 90) return t; t = t.slice(0, 88); var i = t.lastIndexOf(' '); return (i > 50 ? t.slice(0, i) : t) + '…'; }
  function area(v) { var n = parseFloat(String(v || '').replace(/\./g, '').replace(',', '.')); if (!n || n < 10) return ''; return (Math.round(n * 100) / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 }); }
  /* Título curto demais ("Casa", "Terreno") não diz nada na lista: monta um com os dados do cadastro. */
  function texto(c, x, b) {
    var t = titulo(x[2]); if (t.length >= 22) return t;
    var q = parseInt(x[5], 10) || 0, su = parseInt(x[6], 10) || 0, at = area(x[7]), ac = area(x[8]), s = c.um;
    if (/alto padr/i.test(t)) s += ' de alto padrão';
    if (c.k === 'terreno') s += at ? ' de ' + at + ' m²' : '';
    else if (q) s += ' com ' + q + (q === 1 ? ' quarto' : ' quartos') + (su ? ' (' + su + (su === 1 ? ' suíte' : ' suítes') + ')' : '');
    else if (ac) s += ' de ' + ac + ' m²';
    return s + (b === OUTRAS ? '' : /^zona rural$/i.test(b) ? ' na zona rural' : ' no bairro ' + b) + ' · Ref. ' + x[0];
  }
  function paginaDe(s, paginas) { var achou = ''; paginas.forEach(function (p) { if ((s === p || s.indexOf(p + '-') === 0) && p.length > achou.length) achou = p; }); return achou ? '/imoveis-a-venda-' + achou + '-araguari' : ''; }
  async function sha(s) { var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').slice(0, 16); }
  function setF(name, val) {
    var el = document.querySelector('[name="' + name + '"]'); if (!el) return false;
    var proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, val);
    ['input', 'change', 'blur'].forEach(function (ev) { el.dispatchEvent(new Event(ev, { bubbles: true })); });
    return el.value === val;
  }

  function montar(label, itens, paginas, em) {
    var c = CFG[label], by = {}, ordem = [], usados = {};
    itens.forEach(function (x) { var b = bairro(x[4]); if (!by[b]) { by[b] = []; ordem.push(b); } by[b].push(x); });
    ordem.sort(function (a, b) { if (a === OUTRAS) return 1; if (b === OUTRAS) return -1; return by[b].length - by[a].length || a.localeCompare(b, 'pt'); });
    var nb = ordem.length - (by[OUTRAS] ? 1 : 0), ids = {};
    ordem.forEach(function (b) { var s = slug(b) || 'x', i = 2, id = s; while (usados[id]) id = s + '-' + (i++); usados[id] = 1; ids[b] = id; });
    var chips = ordem.slice(0, 14).map(function (b) { return '<a href="#b-' + ids[b] + '">' + esc(b) + '<small>' + by[b].length + '</small></a>'; }).join('');
    var det = ordem.map(function (b) {
      var pg = b === OUTRAS ? '' : paginaDe(slug(b), paginas);
      var nome = b === OUTRAS ? c.PL + ' à venda em outras regiões de Araguari' : /^zona rural$/i.test(b) ? c.PL + ' à venda na zona rural de Araguari' : c.PL + ' à venda no bairro ' + esc(b);
      var lis = by[b].map(function (x) { return '<li data-r="' + esc(x[0]) + '"><a href="/imovel/' + esc(x[3]) + '">' + esc(texto(c, x, b)) + '</a><span>' + preco(x[1]) + '</span></li>'; }).join('');
      return '<details id="b-' + ids[b] + '"><summary>' + nome + '<small>' + by[b].length + '</small></summary><ul>' + lis + '</ul>' + (pg ? '<p><a href="' + pg + '">Ver todos os imóveis à venda no bairro ' + esc(b) + '</a></p>' : '') + '</details>';
    }).join('');
    var html = '<h2>' + c.PL + ' à venda por bairro</h2>\n<p>São <strong class="iml-n">' + itens.length + '</strong> ' + (c.tit || c.pl) + ' à venda em ' + nb + ' bairros de Araguari. Toque no bairro para abrir a lista.</p>\n<div class="ch" id="iml-ch">' + chips + '</div>\n<div class="bl" id="iml-ls" data-em="' + esc(em) + '">' + det + '</div>\n\n';
    var top = ordem.filter(function (b) { return b !== OUTRAS; }).slice(0, 3).join(', ');
    return { html: html, n: itens.length, nb: nb,
      mt: itens.length + ' ' + (c.tit || c.pl) + ' à venda em Araguari/MG | iMartins',
      md: itens.length + ' ' + (c.tit || c.pl) + ' à venda em Araguari/MG, em ' + nb + ' bairros: ' + top + ' e outros. ' + c.fim };
  }

  window.__lstMontar = montar;

  window.__lstLoad = async function () {
    var h = location.hash;
    if (h.indexOf('#LST') === 0) {
      var b64 = h.slice(4).replace(/-/g, '+').replace(/_/g, '/'), bin = atob(b64), buf = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      var txt = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
      JSON.parse(txt); sessionStorage.setItem('imx_lst', txt); history.replaceState(null, '', location.pathname);
    }
    var s = sessionStorage.getItem('imx_lst'); if (!s) return 'sem dados: rode o lista-coletor.js no site e chame __lstGo()';
    var o = JSON.parse(s);
    return 'listas carregadas (' + o.em + '): ' + Object.keys(CFG).map(function (l) { return l + ' ' + ((o.d[CFG[l].k] || []).length); }).join(', ');
  };

  window.__lstOpen = function (label) {
    if (document.querySelector('.ReactModal__Content')) return 'já existe uma janela aberta: recarregue a tela antes';
    /* Desde a versão de 15/12/2026 do painel, "Editar" é um botão só com ícone (aria-label="Editar"), ao lado de "Excluir". */
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n, rows = [];
    while ((n = w.nextNode())) {
      if (n.nodeValue.trim() !== label) continue;
      var r = n.parentElement;
      for (var i = 0; i < 8 && r && r.parentElement; i++) { r = r.parentElement; if (r.querySelectorAll('input[type=checkbox]').length >= 2) break; }
      if (r && r.querySelectorAll('input[type=checkbox]').length === 2 && rows.indexOf(r) < 0) rows.push(r);
    }
    if (rows.length !== 1) return 'não achei "' + label + '" (linhas: ' + rows.length + ')';
    var b = [].slice.call(rows[0].querySelectorAll('button')).filter(function (x) { return x.getAttribute('aria-label') === 'Editar' || x.getAttribute('title') === 'Editar' || x.innerText.trim() === 'Editar'; });
    if (b.length !== 1) return 'botões Editar na linha: ' + b.length;
    b[0].click(); return 'abrindo ' + label;
  };

  window.__lstApply = async function (label) {
    var c = CFG[label]; if (!c) return 'label desconhecido';
    var s = sessionStorage.getItem('imx_lst'); if (!s) return 'sem dados';
    var o = JSON.parse(s), itens = o.d[c.k] || [];
    if (itens.length < c.min) return 'poucos anúncios (' + itens.length + '), não mexi';
    if (document.querySelectorAll('.ReactModal__Content').length !== 1) return 'esperava uma janela de edição aberta';
    var lab = document.querySelector('[name=label]'); if (!lab || lab.value !== label) return 'editor errado: ' + (lab ? lab.value : 'sem campo');
    var edEl = document.querySelector('.ace_editor'); if (!edEl) return 'sem editor';
    var partes = await Promise.all([
      fetch(BASE + 'midia/paginas/lista-script.html?v=' + Date.now()).then(function (r) { if (!r.ok) throw new Error('script ' + r.status); return r.text(); }),
      fetch(BASE + 'midia/paginas/lista-estilo.css?v=' + Date.now()).then(function (r) { if (!r.ok) throw new Error('estilo ' + r.status); return r.text(); }),
      fetch(BASE + 'sitemap-imartins.xml?v=' + Date.now()).then(function (r) { if (!r.ok) throw new Error('sitemap ' + r.status); return r.text(); })
    ]);
    var SCRIPT = partes[0].trim(), CSS = partes[1].trim(), paginas = [], m, re = /\/imoveis-a-venda-([a-z0-9-]+)-araguari</g;
    while ((m = re.exec(partes[2]))) paginas.push(m[1]);
    if (SCRIPT.indexOf('<script>/*LISTA') !== 0 || SCRIPT.slice(-9) !== '</script>' || CSS.indexOf('/*lista*/') !== 0) return 'peças inesperadas';
    var sec = montar(label, itens, paginas, o.em);
    var ed = ace.edit(edEl), v = ed.getValue(), antes = v.length, hAntes = await sha(v);
    var a = v.indexOf('<h2>' + c.PL + ' à venda por bairro</h2>'), b = v.indexOf('<h2>Outros imóveis à venda em Araguari</h2>');
    if (a < 0 || b < 0 || b < a) return 'não achei a seção por bairro';
    v = v.slice(0, a) + sec.html + v.slice(b);
    var rn = /<strong id="iml-n"[^>]*>[^<]*<\/strong>/; if (!rn.test(v)) return 'não achei o número da abertura';
    v = v.replace(rn, '<strong id="iml-n" class="iml-n">' + sec.n + '</strong>');
    var s0 = v.lastIndexOf('<script>'), s1 = v.lastIndexOf('</script>');
    if (s0 < 0 || s1 < s0 || v.slice(s0, s1).indexOf('/sitemap.xml') < 0) return 'não achei o script do fim';
    v = v.slice(0, s0) + SCRIPT + v.slice(s1 + 9);
    var st = v.indexOf('</style>'); if (st < 0) return 'sem style';
    var c0 = v.indexOf('/*lista*/');
    if (c0 >= 0 && c0 < st) v = v.slice(0, c0) + v.slice(st);
    st = v.indexOf('</style>'); v = v.slice(0, st) + CSS + v.slice(st);
    var nli = (v.match(/<li data-r="/g) || []).length;
    if (nli !== sec.n || v.indexOf('id="iml"') < 0 || v.indexOf('class="c" data-ref') < 0 || v.length > 200000) return 'resultado suspeito, não apliquei (' + nli + ' itens, ' + v.length + ' bytes)';
    ed.setValue(v, 1);
    var okT = setF('meta_title', sec.mt), okD = setF('meta_description', sec.md);
    window.__lstUlt = { label: label, sha: await sha(v), n: sec.n };
    return label + ': pronto para salvar · ' + sec.n + ' anúncios em ' + sec.nb + ' bairros · ' + antes + ' → ' + v.length + ' bytes · sha antes ' + hAntes + ', depois ' + window.__lstUlt.sha + ' · título ' + (okT ? 'ok' : 'FALHOU') + ' (' + sec.mt.length + '): ' + sec.mt + ' · descrição ' + (okD ? 'ok' : 'FALHOU') + ' (' + sec.md.length + ')';
  };

  window.__lstSave = async function (label) {
    var u = window.__lstUlt; if (!u || u.label !== label) return 'rode __lstApply("' + label + '") antes';
    var lab = document.querySelector('[name=label]'); if (!lab || lab.value !== label) return 'editor errado: ' + (lab ? lab.value : 'sem campo');
    var v = ace.edit(document.querySelector('.ace_editor')).getValue();
    if ((await sha(v)) !== u.sha) return 'o código mudou depois do __lstApply: não salvei';
    var sv = [].slice.call(document.querySelectorAll('button')).filter(function (x) { return /Salvar P/.test(x.innerText); });
    if (sv.length !== 1) return 'botões de salvar: ' + sv.length;
    sv[0].click(); await new Promise(function (res) { setTimeout(res, 4500); });
    window.__lstUlt = null;
    return label + ': salvo (' + u.n + ' anúncios, sha ' + u.sha + '); tela: ' + location.pathname.split('/').pop();
  };
})();
