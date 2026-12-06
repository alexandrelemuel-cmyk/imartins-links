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
    window.__imxDone = true;
  }).catch(function (e) { reserva('erro: ' + e); });
  window.__imxResumo = function () { var o = {}; for (var k in window.__imxCards) { o[k] = {}; for (var r in window.__imxCards[k]) o[k][r] = (window.__imxCards[k][r].match(/class="c"/g) || []).length; } return { done: window.__imxDone, err: window.__imxErr, fonte: window.__imxFonte, cartoes: o }; };
  window.__imxGo = function () { if (!window.__imxDone) return 'ainda coletando'; var p = encodeURIComponent(JSON.stringify(window.__imxCards)); setTimeout(function () { location.href = 'https://app.tecimob.com.br/site/layout/style/menu#IMX' + p; }, 300); return 'indo para o Tecimob (' + p.length + ' bytes)'; };
})();
