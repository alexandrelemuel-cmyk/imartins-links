/* iMartins · coletor de destaques (versão API, desde 06/12/2026).
   Rodar numa aba de https://imartins.imb.br. Antes de carregar, defina window.IMX_API com o endereço
   do Web App do Apps Script (fica só nas tarefas agendadas, nunca neste repositório público).
   Pede os cartões prontos em IMX_API + '?acao=destaques' (montados pela API do Tecimob) e guarda em window.__imxCards.
   Se a API falhar ou vier pouca coisa, carrega coletor-site.js (método antigo, lê o sitemap).
   Ao terminar, window.__imxDone = true. Depois chame window.__imxGo() para levar os dados ao painel do Tecimob. */
(function () {
  window.__imxDone = false; window.__imxErr = null; window.__imxCards = {}; window.__imxFonte = 'api';
  var MIN = { 'Casas à venda': 6, 'Apartamentos à venda': 4, 'Terrenos à venda': 4 };
  function reserva(motivo) {
    window.__imxFonte = 'site (' + motivo + ')';
    var s = document.createElement('script');
    s.src = 'https://link.imartins.imb.br/midia/paginas/coletor-site.js?v=' + Date.now();
    document.head.appendChild(s);
  }
  if (!window.IMX_API) return reserva('IMX_API não definido');
  fetch(window.IMX_API + '?acao=destaques&t=' + Date.now()).then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !j.cards || (j.total || 0) < 30) return reserva('API com poucos imóveis: ' + (j && j.total));
    var idade = (Date.now() - new Date(j.gerado).getTime()) / 36e5;
    for (var k in MIN) {
      var n = ((j.cards[k] && j.cards[k].main) || '').split('class="c"').length - 1;
      if (n < MIN[k]) return reserva(k + ' com ' + n + ' cartões');
    }
    window.__imxCards = j.cards;
    window.__imxIdadeHoras = Math.round(idade);
    return completar().then(function () { window.__imxDone = true; });
  }).catch(function (e) { reserva('erro: ' + e); });
  /* Cartão sem título (anúncio sem título próprio no Tecimob, 16/12/2026): monta o nome com os dados do anúncio,
     como "Casa com 3 quartos (1 suíte) à venda no Centro" ou "Terreno de 360 m² à venda no Goiás". */
  var TIPO = { casa: 'Casa', apartamento: 'Apartamento', terreno: 'Terreno', sobrado: 'Sobrado', kitnet: 'Kitnet', chacara: 'Chácara', sitio: 'Sítio', barracao: 'Barracão', galpao: 'Galpão', loja: 'Loja', sala: 'Sala comercial', predio: 'Prédio', ponto: 'Ponto comercial', area: 'Área', fazenda: 'Fazenda', pavilhao: 'Galpão' };
  var ACENTO = { 'Jardim Botanico': 'Jardim Botânico', 'Goias': 'Goiás', 'Joquei Clube': 'Jóquei Clube', 'Sibipuruna': 'Sibipiruna', 'Brasilia': 'Brasília', 'Fatima': 'Fátima', 'Sao Sebastiao': 'São Sebastião' };
  var escH = function (s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); };
  function nomeDe(path, d) {
    var w = path.split('/')[2].split('-')[0];
    var t = TIPO[w] || (w.charAt(0).toUpperCase() + w.slice(1));
    var ro = (d && d.rooms) || {}, q = ro.bedroom && +ro.bedroom.value, su = ro.suite && +ro.suite.value;
    var ar = (d && d.areas) || {}, a = (ar.ground_total_area || ar.total_area || ar.built_area || {}).value;
    var b = d && d.address && d.address.formatted ? String(d.address.formatted).split(' - ')[0].trim() : '';
    if (!b) { var m = path.match(/-no-bairro-(.+?)-(?:em-)?araguari/); b = m ? m[1].split('-').map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1); }).join(' ') : ''; }
    b = ACENTO[b] || b;
    var meio = '';
    if (q) meio = ' com ' + q + (q > 1 ? ' quartos' : ' quarto') + (su ? ' (' + su + (su > 1 ? ' suítes' : ' suíte') + ')' : '');
    else if (a && /^(Terreno|Chácara|Sítio|Área|Fazenda)$/.test(t)) meio = ' de ' + a + ' m²';
    var trans = d && /alug|loca/i.test(d.transaction || '') ? ' para alugar' : ' à venda';
    return t + meio + trans + (b ? ' no ' + b : '');
  }
  function completar() {
    var faltam = {};
    for (var k in window.__imxCards) for (var r in window.__imxCards[k]) {
      var re = /<a class="c" data-ref="\d+" href="([^"]+)">(?:(?!<\/a>).)*?<span class="n"><\/span>/g, m;
      while ((m = re.exec(window.__imxCards[k][r]))) faltam[m[1]] = '';
    }
    var lista = Object.keys(faltam);
    return Promise.all(lista.map(function (u) {
      return fetch(u).then(function (x) { return x.text(); }).then(function (h) {
        var mm = h.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
        var d = mm ? JSON.parse(mm[1]).props.initialState.property.data : null;
        faltam[u] = nomeDe(u, d);
      }).catch(function () { faltam[u] = nomeDe(u, null); });
    })).then(function () {
      window.__imxSemTitulo = lista.length;
      for (var k in window.__imxCards) for (var r in window.__imxCards[k]) {
        window.__imxCards[k][r] = window.__imxCards[k][r].replace(/(<a class="c" data-ref="\d+" href="([^"]+)">(?:(?!<\/a>).)*?alt=")( em Araguari\/MG"(?:(?!<\/a>).)*?<span class="n">)(<\/span>)/g,
          function (all, a, href, b, c) { var n = faltam[href]; return n ? a + escH(n) + b + escH(n) + c : all; });
      }
    });
  }
  window.__imxResumo = function () { var o = {}; for (var k in window.__imxCards) { o[k] = {}; for (var r in window.__imxCards[k]) o[k][r] = (window.__imxCards[k][r].match(/class="c"/g) || []).length; } return { done: window.__imxDone, semTitulo: window.__imxSemTitulo, err: window.__imxErr, fonte: window.__imxFonte, cartoes: o }; };
  window.__imxGo = function () { if (!window.__imxDone) return 'ainda coletando'; var p = encodeURIComponent(JSON.stringify(window.__imxCards)); setTimeout(function () { location.href = 'https://app.tecimob.com.br/site/layout/style/menu#IMX' + p; }, 300); return 'indo para o Tecimob (' + p.length + ' bytes)'; };
})();
