/* iMartins · aplicador de destaques. Rodar numa aba de https://app.tecimob.com.br.
   __imxLoad(): lê os dados vindos do coletor (hash #IMX...) e guarda em sessionStorage.
   __imxOpen(label): na tela Menu/Páginas, abre o editor da página com esse título de menu.
   __imxApply(label): no editor aberto, troca só os cartões de destaque e salva. Devolve o resultado. */
(function () {
  var REG = {
    'Casas à venda': [['<div class="g">', 'main', 5]],
    'Apartamentos à venda': [['<div class="g" id="iml-g">', 'main', 4]],
    'Terrenos à venda': [['<div class="g" id="iml-g">', 'main', 4]],
    'Imóveis no Centro': [['<div class="g" id="iml-g">', 'main', 4]],
    'Imóveis no Jardim Interlagos': [['<div class="g" id="iml-g">', 'main', 4]],
    'Imóveis no Santiago': [['<div class="g" id="iml-g">', 'main', 4]],
    'Imóveis no Miranda': [['<div class="g" id="iml-g">', 'main', 4]],
    'Imóveis no Industrial': [['<div class="g" id="iml-g">', 'main', 4]],
    'Imóveis no Sibipiruna': [['<div class="g" id="iml-g">', 'main', 4]],
    'Casas para alugar': [['<div class="g" id="iml-res">', 'res', 1], ['<div class="g" id="iml-com">', 'com', 1]],
    'Comerciais para alugar': [['<div class="g" id="iml-g">', 'com', 1]]
  };
  window.__imxLabels = Object.keys(REG);
  window.__imxLoad = function () {
    var h = location.hash;
    if (h.indexOf('#IMX') === 0) { var o = JSON.parse(decodeURIComponent(h.slice(4))); sessionStorage.setItem('imx_cards2', JSON.stringify(o)); history.replaceState(null, '', location.pathname); }
    var s = sessionStorage.getItem('imx_cards2'); if (!s) return 'sem dados: rode o coletor no site e chame __imxGo()';
    return 'dados carregados para: ' + Object.keys(JSON.parse(s)).join(', ');
  };
  window.__imxOpen = function (label) {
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
  window.__imxApply = async function (label) {
    var regs = REG[label]; if (!regs) return 'label desconhecido';
    var s = sessionStorage.getItem('imx_cards2'); if (!s) return 'sem dados';
    var data = JSON.parse(s)[label]; if (!data) return 'sem cartões para ' + label;
    var lab = document.querySelector('[name=label]'); if (!lab || lab.value !== label) return 'editor errado: ' + (lab ? lab.value : 'sem campo');
    var edEl = document.querySelector('.ace_editor'); if (!edEl) return 'sem editor';
    var ed = ace.edit(edEl); var v = ed.getValue(); var antes = v.length; var log = [];
    for (var r = 0; r < regs.length; r++) {
      var open = regs[r][0], key = regs[r][1], min = regs[r][2]; var html = data[key] || '';
      var n = (html.match(/class="c"/g) || []).length;
      if (n < min) { log.push(key + ': só ' + n + ' cartões, mantive os atuais'); continue; }
      var a = v.indexOf(open); if (a < 0) return 'não achei a região ' + open;
      var b = v.indexOf('</div>', a + open.length); if (b < 0) return 'região sem fechamento';
      v = v.slice(0, a + open.length) + html + v.slice(b); log.push(key + ': ' + n + ' cartões');
    }
    if (v.length < 6000 || v.indexOf('id="iml"') < 0 || v.indexOf('</script>') < 0) return 'resultado suspeito, não salvei';
    if (v === ed.getValue()) return label + ': sem mudança (' + log.join('; ') + ')';
    ed.setValue(v, 1); await new Promise(function (res) { setTimeout(res, 500); });
    var sv = [].slice.call(document.querySelectorAll('button')).filter(function (x) { return /Salvar P/.test(x.innerText); })[0]; if (!sv) return 'sem botão salvar';
    sv.click(); await new Promise(function (res) { setTimeout(res, 4000); });
    return label + ': salvo (' + log.join('; ') + '; ' + antes + ' → ' + v.length + ' bytes); tela atual: ' + location.pathname.split('/').pop();
  };

  /* __imxPatch(label): atualiza, no editor aberto, as expressões que leem o endereço dos anúncios (aceita títulos personalizados). */
  window.__imxPatch = async function (label) {
    var lab = document.querySelector('[name=label]'); if (!lab || lab.value !== label) return 'editor errado: ' + (lab ? lab.value : 'sem campo');
    var ed = ace.edit(document.querySelector('.ace_editor')); var v = ed.getValue(); var n = 0;
    var R = [
      ['([a-z-]+?)-(a-venda|para-alugar)-no-bairro-', '([a-z]+)[a-z0-9-]*?-(a-venda|para-alugar)-no-bairro-'],
      ['-a-venda-no-bairro-(.+?)-em-araguari-mg\\/(\\d+)$/', '[a-z0-9-]*?-a-venda-no-bairro-(.+?)-(?:em-)?araguari(?:-mg)?\\/(\\d+)$/'],
      ['-em-araguari-mg\\/(\\d+)$/', '-(?:em-)?araguari(?:-mg)?\\/(\\d+)$/']
    ];
    R.forEach(function (r) { var parts = v.split(r[0]); if (parts.length > 1) { n += parts.length - 1; v = parts.join(r[1]); } });
    if (!n) return label + ': nada a trocar';
    ed.setValue(v, 1); await new Promise(function (res) { setTimeout(res, 500); });
    var sv = [].slice.call(document.querySelectorAll('button')).filter(function (x) { return /Salvar P/.test(x.innerText); })[0]; sv.click();
    await new Promise(function (res) { setTimeout(res, 4000); });
    return label + ': ' + n + ' troca(s), salvo; tela: ' + location.pathname.split('/').pop();
  };
})();