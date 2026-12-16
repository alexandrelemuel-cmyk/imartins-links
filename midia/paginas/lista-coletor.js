/* iMartins · coletor da lista completa por bairro (desde 15/12/2026).
   Rodar numa aba de https://imartins.imb.br. Lê as listagens públicas do próprio site
   (/comprar/<tipo>/araguari-mg, 21 por página, parâmetro offset) e guarda em window.__lst:
   { em: 'AAAA-MM-DD', d: { casa: [[ref, preço, título, endereço do anúncio, bairro, quartos, suítes, área do terreno, área construída], ...], apartamento: [...], terreno: [...] } }.
   Só entram anúncios de VENDA. Ao terminar, window.__lstDone = true; window.__lstResumo() mostra o andamento.
   Depois chame await window.__lstGo(): os dados vão para o painel do Tecimob no endereço (depois de #LST),
   onde o lista-aplicador.js monta a seção "por bairro" de cada página. */
(function () {
  window.__lstDone = false; window.__lstErr = null; window.__lstLog = []; window.__lst = null;
  var TIPOS = ['casa', 'apartamento', 'terreno'];
  (async function () {
    var d = {};
    for (var t = 0; t < TIPOS.length; t++) {
      var k = TIPOS[t], page = 1, tp = 1, total = 0, vistos = {}; d[k] = [];
      do {
        var h = await fetch('/comprar/' + k + '/araguari-mg?sort=-created_at%2Cid&limit=21&offset=' + page, { cache: 'no-store' }).then(function (r) { return r.text(); });
        var m = h.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
        if (!m) throw new Error(k + ': página ' + page + ' sem dados');
        var pr = JSON.parse(m[1]).props.initialState.properties, pg = pr.meta.pagination;
        tp = pg.total_pages; total = pg.total;
        if (pg.current_page !== page) throw new Error(k + ': pedi a página ' + page + ' e veio a ' + pg.current_page);
        pr.data.forEach(function (p) {
          var ref = String(p.reference || '');
          if (!ref || vistos[ref] || p.transaction !== 'VENDA' || !p.url) return;
          vistos[ref] = 1;
          var rm = p.rooms || {}, ar = p.areas || {};
          function val(o, n) { return (o[n] && o[n].value) || ''; }
          /* As áreas vêm por nome: "primary_area" aponta para a principal (terreno: ground_total_area; casa: built_area). */
          function areaDe(nomes) { for (var n in ar) { var v = ar[n]; if (v && v.value && nomes.indexOf(v.name || n) >= 0) return v.value; } return ''; }
          d[k].push([ref, p.price || '', p.title_formatted || '', p.url, (p.address && p.address.formatted) || '', val(rm, 'bedroom'), val(rm, 'suite'), areaDe(['ground_total_area', 'total_area']), areaDe(['built_area', 'private_area', 'useful_area'])]);
        });
        window.__lstLog.push(k + ' ' + page + '/' + tp + ': ' + d[k].length + ' de ' + total);
        page++;
        await new Promise(function (r) { setTimeout(r, 300); });
      } while (page <= tp);
      if (d[k].length < total * 0.9) throw new Error(k + ': só ' + d[k].length + ' de ' + total);
    }
    var hoje = new Date();
    window.__lst = { em: hoje.getFullYear() + '-' + ('0' + (hoje.getMonth() + 1)).slice(-2) + '-' + ('0' + hoje.getDate()).slice(-2), d: d };
    window.__lstDone = true;
  })().catch(function (e) { window.__lstErr = String(e); });

  window.__lstResumo = function () {
    var o = { done: window.__lstDone, err: window.__lstErr, ultimo: window.__lstLog[window.__lstLog.length - 1] || '' };
    if (window.__lst) { o.em = window.__lst.em; for (var k in window.__lst.d) o[k] = window.__lst.d[k].length; }
    return o;
  };

  window.__lstGo = async function () {
    if (!window.__lstDone) return 'ainda coletando';
    var s = JSON.stringify(window.__lst);
    var buf = new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
    var bin = ''; for (var i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i]);
    var b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_');
    setTimeout(function () { location.href = 'https://app.tecimob.com.br/site/layout/style/menu#LST' + b64; }, 300);
    return 'indo para o Tecimob (' + b64.length + ' caracteres)';
  };
})();
