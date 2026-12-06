/* iMartins · coletor de destaques. Rodar numa aba de https://imartins.imb.br (qualquer página).
   Monta os cartões (foto, título, preço) de cada página de SEO e guarda em window.__imxCards.
   Ao terminar, window.__imxDone = true. Depois chame window.__imxGo() para levar os dados ao painel do Tecimob. */
(function () {
  window.__imxDone = false; window.__imxErr = null; window.__imxCards = {};
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); };
  var ref = function (l) { return +l.split('/').pop(); };
  async function card(u, mes) {
    var h = await fetch(u).then(function (r) { return r.text(); });
    var d = new DOMParser().parseFromString(h, 'text/html');
    var img = (d.querySelector('meta[property="og:image"]') || {}).content || '';
    if (!img) return '';
    var ti = d.title.replace(/\s*(em|–|-|\|)\s*Araguari.*$/i, '').replace(/ no bairro /, ' no ').replace(/\s*[|–-]\s*$/, '').trim();
    var pm = h.match(/R\$\s?([\d.]+),\d{2}/);
    if (!pm) return '';
    if (!mes && pm[1].indexOf('.') < 0) return '';            // preço de venda sem milhar = cadastro errado
    var can = d.querySelector('link[rel=canonical]'); var path = can ? new URL(can.href).pathname : u; var r = path.split('/').pop();
    return '<a class="c" data-ref="' + r + '" href="' + path + '"><img loading="lazy" width="600" height="450" src="' + img + '" alt="' + esc(ti) + ' em Araguari/MG"><span class="t"><span class="n">' + esc(ti) + '</span><span class="p">R$ ' + pm[1] + (mes ? '<small style=\'font-size:12px;font-weight:500\'>/mês</small>' : '') + '</span><span class="r">Ref. ' + r + '</span></span></a>';
  }
  (async function () {
    try {
      var t = await fetch('/sitemap.xml', { cache: 'reload' }).then(function (r) { return r.text(); });
      var L = []; var m; var re = /<loc>https:\/\/imartins\.imb\.br(\/imovel\/[^<]+)<\/loc>/g; while ((m = re.exec(t))) L.push(m[1]);
      if (L.length < 50) throw new Error('sitemap com poucos imóveis: ' + L.length);
      var top = function (f, n) { return L.filter(f).sort(function (a, b) { return ref(b) - ref(a); }).slice(0, n); };
      var S = {};
      S['Casas à venda'] = { main: top(function (l) { return /^\/imovel\/casa[a-z0-9-]*-a-venda-no-bairro/.test(l); }, 12) };
      S['Apartamentos à venda'] = { main: top(function (l) { return /^\/imovel\/apartamento[a-z0-9-]*-a-venda/.test(l); }, 10) };
      S['Terrenos à venda'] = { main: top(function (l) { return /^\/imovel\/terreno[a-z0-9-]*-a-venda/.test(l); }, 10) };
      [['centro', 'Centro'], ['jardim-interlagos', 'Jardim Interlagos'], ['santiago', 'Santiago'], ['miranda', 'Miranda'], ['industrial', 'Industrial'], ['sibipiruna', 'Sibipiruna']].forEach(function (b) {
        var c = top(function (l) { return new RegExp('^/imovel/(casa|sobrado)[a-z0-9-]*-a-venda-no-bairro-' + b[0] + '-(em-)?araguari(-mg)?/').test(l); }, 10);
        var o = top(function (l) { return new RegExp('^/imovel/[a-z0-9-]+-a-venda-no-bairro-' + b[0] + '-(em-)?araguari(-mg)?/').test(l) && c.indexOf(l) < 0; }, Math.max(0, 10 - c.length));
        S['Imóveis no ' + b[1]] = { main: c.concat(o) };
      });
      var rl = await fetch('/alugar/imoveis/araguari-mg', { cache: 'reload' }).then(function (r) { return r.text(); });
      var rent = []; var rr = /href="(\/imovel\/[^"]+)"/g; while ((m = rr.exec(rl))) if (rent.indexOf(m[1]) < 0) rent.push(m[1]);
      var isRes = function (l) { return /^\/imovel\/(casa|apartamento|sobrado|kitnet)/.test(l); };
      S['Casas para alugar'] = { res: rent.filter(isRes), com: rent.filter(function (l) { return !isRes(l); }) };
      S['Comerciais para alugar'] = { com: rent.filter(function (l) { return !isRes(l); }) };
      var LIM = { 'Casas à venda': 9 };
      for (var k in S) {
        window.__imxCards[k] = {};
        for (var reg in S[k]) {
          var mes = (reg === 'res' || reg === 'com');
          var res = await Promise.all(S[k][reg].map(function (u) { return card(u, mes).catch(function () { return ''; }); }));
          res = res.filter(Boolean); if (!mes) res = res.slice(0, LIM[k] || 8);
          window.__imxCards[k][reg] = res.join('');
        }
      }
      window.__imxDone = true;
    } catch (e) { window.__imxErr = String(e); }
  })();
  window.__imxResumo = function () { var o = {}; for (var k in window.__imxCards) { o[k] = {}; for (var r in window.__imxCards[k]) o[k][r] = (window.__imxCards[k][r].match(/class="c"/g) || []).length; } return { done: window.__imxDone, err: window.__imxErr, cartoes: o }; };
  window.__imxGo = function () { if (!window.__imxDone) return 'ainda coletando'; var p = encodeURIComponent(JSON.stringify(window.__imxCards)); setTimeout(function () { location.href = 'https://app.tecimob.com.br/site/layout/style/menu#IMX' + p; }, 300); return 'indo para o Tecimob (' + p.length + ' bytes)'; };
})();
