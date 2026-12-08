/* iMartins · página /depoimentos com as avaliações do Google (padrão vidro).
   Vai num bloco do "Injetar script" do Tecimob (posição head). Lê o JSON do Apps Script "iMartins Avaliações do Google",
   que atualiza uma vez por dia pela API oficial do Perfil da Empresa. Só troca o que aparece em /depoimentos:
   esconde a lista do Tecimob e põe a nossa no lugar. Se o JSON falhar, a lista do Tecimob continua lá. */
(function () {
  var URL_DADOS = 'https://script.google.com/macros/s/AKfycbwmZ5E7W_t5FsRna32-gGyQvzAPoEkonxtC473gKNTl7ggDEdM9GHv0BIp51XIGJYsp/exec';
  var CAMINHO = '/depoimentos', LOTE = 24, dados = null, pedindo = false;

  var CSS = [
    'body.imr-on main>:not(header):not(#imr){display:none!important}',
    'body.imr-on .WrapperSite{background:#120C09!important}',
    '#imr{--or:#F17100;--sf:#FFB063;position:relative;overflow:hidden;background:#120C09;color:#fff;font-family:Poppins,system-ui,sans-serif;padding:120px 20px 90px}',
    '#imr:before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(760px 620px at 92% 0%,rgba(241,113,0,.32),transparent 70%),radial-gradient(700px 680px at 0% 70%,rgba(184,50,26,.22),transparent 70%)}',
    '#imr .w{position:relative;max-width:1180px;margin:0 auto}',
    '#imr .topo{display:grid;grid-template-columns:auto 1fr;gap:36px;align-items:center;margin-bottom:52px}',
    '#imr .nota{font-size:104px;line-height:.9;font-weight:500;letter-spacing:-.04em}',
    '#imr .est{color:var(--sf);font-size:22px;letter-spacing:4px;margin:10px 0 4px}',
    '#imr .rot{font-size:12px;letter-spacing:.3em;text-transform:uppercase;color:rgba(255,255,255,.7);margin:0 0 10px}',
    '#imr h1{font-size:40px;line-height:1.12;font-weight:500;letter-spacing:-.022em;margin:0 0 12px;color:#fff}',
    '#imr .sub{color:rgba(255,255,255,.72);font-size:16px;line-height:1.55;margin:0 0 22px;max-width:560px}',
    '#imr .bts{display:flex;flex-wrap:wrap;gap:10px}',
    '#imr .bt{display:inline-flex;align-items:center;gap:8px;padding:13px 20px;border-radius:999px;font-size:14px;font-weight:500;text-decoration:none;transition:transform .2s,background .2s}',
    '#imr .bt:hover{transform:translateY(-1px)}',
    '#imr .bt.p{background:var(--or);color:#fff}',
    '#imr .bt.s{color:#fff;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.06);backdrop-filter:blur(14px)}',
    '#imr .grade{column-count:3;column-gap:18px}',
    '#imr .c{break-inside:avoid;margin:0 0 18px;padding:22px;border-radius:24px;background:linear-gradient(140deg,rgba(255,255,255,.13),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(22px) saturate(140%);-webkit-backdrop-filter:blur(22px) saturate(140%);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 24px 50px -30px rgba(0,0,0,.7)}',
    '#imr .ca{display:flex;align-items:center;gap:12px;margin-bottom:12px}',
    '#imr .ft{width:40px;height:40px;border-radius:50%;object-fit:cover;flex:none;background:rgba(255,255,255,.12)}',
    '#imr .ini{width:40px;height:40px;border-radius:50%;flex:none;display:grid;place-items:center;background:rgba(241,113,0,.22);color:#fff;font-weight:500}',
    '#imr .nm{font-weight:500;font-size:15px;line-height:1.25}',
    '#imr .dt{font-size:12px;color:rgba(255,255,255,.55)}',
    '#imr .ce{color:var(--sf);font-size:14px;letter-spacing:2px;margin-bottom:8px}',
    '#imr .tx{font-size:15px;line-height:1.6;color:rgba(255,255,255,.88);margin:0;white-space:pre-line}',
    '#imr .tx.cort{display:-webkit-box;-webkit-line-clamp:7;-webkit-box-orient:vertical;overflow:hidden}',
    '#imr .lk{background:none;border:0;padding:8px 0 0;color:var(--sf);font:inherit;font-size:13px;cursor:pointer}',
    '#imr .rp{margin-top:12px;padding:12px 14px;border-radius:16px;background:rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.08);font-size:13.5px;line-height:1.55;color:rgba(255,255,255,.75)}',
    '#imr .rp b{display:block;font-weight:500;color:#fff;margin-bottom:4px;font-size:12.5px}',
    '#imr .mais{display:flex;justify-content:center;margin-top:16px}',
    '#imr .mais button{cursor:pointer;font-family:inherit}',
    '#imr .ass{text-align:center;margin-top:46px;color:rgba(255,255,255,.55);font-size:13px}',
    '#imr .ass a{color:rgba(255,255,255,.8)}',
    '#imr .ass span{color:var(--sf)}',
    '@media(max-width:1000px){#imr .grade{column-count:2}}',
    '@media(max-width:640px){#imr{padding:96px 14px 120px}#imr .topo{grid-template-columns:1fr;gap:6px;margin-bottom:30px}#imr .nota{font-size:80px}#imr h1{font-size:30px}#imr .grade{column-count:1}#imr .c{padding:18px}}',
    '@media(prefers-reduced-motion:reduce){#imr .bt{transition:none}}'
  ].join('\n');

  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function estrelas(n) { return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); }
  function quando(iso) {
    var d = new Date(iso + 'T12:00:00'), dias = Math.floor((Date.now() - d) / 864e5);
    if (dias < 1) return 'hoje';
    if (dias < 30) return 'há ' + dias + (dias === 1 ? ' dia' : ' dias');
    var m = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    return m[d.getMonth()] + ' de ' + d.getFullYear();
  }
  function cartao(a) {
    var foto = a.f ? '<img class="ft" src="' + esc(a.f) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML=\'<span class=ini>' + esc((a.n || '?').charAt(0)) + '</span>\'">'
      : '<span class="ini">' + esc((a.n || '?').charAt(0)) + '</span>';
    var longo = a.t.length > 330;
    return '<article class="c"><div class="ca">' + foto + '<div><div class="nm">' + esc(a.n) + '</div><div class="dt">' + quando(a.d) + ' · Google</div></div></div>' +
      '<div class="ce" aria-label="' + a.e + ' de 5 estrelas">' + estrelas(a.e) + '</div>' +
      '<p class="tx' + (longo ? ' cort' : '') + '">' + esc(a.t) + '</p>' +
      (longo ? '<button class="lk" data-ler>Ler tudo</button>' : '') +
      (a.r ? '<details class="rp"><summary class="lk" style="list-style:none">Resposta da iMartins</summary><b>iMartins</b>' + esc(a.r) + '</details>' : '') +
      '</article>';
  }

  function montar() {
    if (location.pathname.replace(/\/$/, '') !== CAMINHO) { document.body.classList.remove('imr-on'); return; }
    var main = document.querySelector('main');
    if (!main || !dados || document.getElementById('imr')) return;
    var media = String((Math.round((dados.media || 4.9) * 10) / 10).toFixed(1)).replace('.', ',');
    var sec = document.createElement('section');
    sec.id = 'imr';
    sec.innerHTML = '<div class="w"><div class="topo"><div><div class="nota">' + media + '</div><div class="est">★★★★★</div></div><div>' +
      '<p class="rot">Avaliações no Google</p><h1>O que nossos clientes dizem</h1>' +
      '<p class="sub">' + (dados.total || '') + ' avaliações de quem comprou, vendeu, alugou ou financiou com a iMartins em Araguari. Os textos vêm direto do Google, sem edição.</p>' +
      '<div class="bts">' + (dados.avaliar ? '<a class="bt p" href="' + esc(dados.avaliar) + '" target="_blank" rel="noopener">Avaliar a iMartins</a>' : '') +
      (dados.mapa ? '<a class="bt s" href="' + esc(dados.mapa) + '" target="_blank" rel="noopener">Ver todas no Google</a>' : '') +
      '</div></div></div><div class="grade"></div><div class="mais"></div>' +
      '<p class="ass">Viva o seu <span>melhor.</span> · <a href="https://wa.me/5534988975948" target="_blank" rel="noopener">Fale com a iMartins no WhatsApp</a></p></div>';
    var cab = main.querySelector(':scope>header');
    if (cab && cab.nextSibling) main.insertBefore(sec, cab.nextSibling); else main.appendChild(sec);
    document.body.classList.add('imr-on');
    var lista = dados.avaliacoes || [], feitos = 0, grade = sec.querySelector('.grade'), mais = sec.querySelector('.mais');
    function lote() {
      grade.insertAdjacentHTML('beforeend', lista.slice(feitos, feitos + LOTE).map(cartao).join(''));
      feitos += LOTE;
      mais.innerHTML = feitos < lista.length ? '<button class="bt s">Mostrar mais avaliações</button>' : '';
    }
    lote();
    sec.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-ler]');
      if (b) { b.previousElementSibling.classList.remove('cort'); b.remove(); return; }
      if (ev.target.closest('.mais button')) lote();
    });
  }

  function carregar() {
    if (location.pathname.replace(/\/$/, '') !== CAMINHO) { document.body && document.body.classList.remove('imr-on'); return; }
    if (dados) { montar(); return; }
    if (pedindo) return;
    pedindo = true;
    fetch(URL_DADOS).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.avaliacoes && j.avaliacoes.length) { dados = j; montar(); }
    }).catch(function () {}).then(function () { pedindo = false; });
  }

  function iniciar() {
    if (!document.getElementById('imr-css')) {
      var st = document.createElement('style'); st.id = 'imr-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    carregar();
    var r = window.next && window.next.router;
    if (r && r.events) r.events.on('routeChangeComplete', function () { setTimeout(carregar, 50); });
    // reserva: quando a página volta pelo histórico ou o roteador não está exposto
    window.addEventListener('popstate', function () { setTimeout(carregar, 120); });
    var ult = location.pathname;
    setInterval(function () { if (location.pathname !== ult) { ult = location.pathname; carregar(); } else if (ult.replace(/\/$/, '') === CAMINHO && dados && !document.getElementById('imr')) montar(); }, 1000);
  }
  // só depois do load: mexer no <main> antes da hidratação do Next.js faz o React refazer a página
  if (document.readyState === 'complete') iniciar(); else window.addEventListener('load', iniciar);
})();
