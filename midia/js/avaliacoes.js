/* iMartins · avaliações do Google no site (padrão vidro).
   Vai num bloco do "Injetar script" do Tecimob (posição head). Lê o JSON do Apps Script "iMartins Avaliações do Google",
   que atualiza uma vez por dia pela API oficial do Perfil da Empresa.
   - /depoimentos: esconde a lista do Tecimob e põe a página inteira de avaliações.
   - página inicial: troca a seção "O que nossos clientes falam sobre nós" (TestimonialSection) por uma faixa com as mais recentes.
   Se o JSON falhar, o que é do Tecimob continua aparecendo. */
(function () {
  var URL_DADOS = 'https://script.google.com/macros/s/AKfycbwmZ5E7W_t5FsRna32-gGyQvzAPoEkonxtC473gKNTl7ggDEdM9GHv0BIp51XIGJYsp/exec';
  var DEPO = '/depoimentos', LOTE = 24, NA_INICIAL = 8, dados = null, pedindo = false;

  var CSS = [
    'body.imr-on main>:not(header):not(#imr){display:none!important}',
    'body.imr-on .WrapperSite{background:#120C09!important}',
    'body.imr-home main .TestimonialSection,body.imr-home main>.TestimonialSection+:has(a[href$="/depoimentos"]){display:none!important}',
    '.imr{--or:#F17100;--sf:#FFB063;position:relative;overflow:hidden;background:#120C09;color:#fff;font-family:Poppins,system-ui,sans-serif;text-align:left}',
    '.imr:before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(760px 620px at 92% 0%,rgba(241,113,0,.32),transparent 70%),radial-gradient(700px 680px at 0% 70%,rgba(184,50,26,.22),transparent 70%)}',
    '.imr{box-sizing:border-box;width:100%;align-self:stretch;min-width:0}',
    '.imr *,.imr *:before{box-sizing:border-box}',
    '.imr .w{position:relative;max-width:1180px;margin:0 auto;min-width:0}',
    '.imr .est{color:var(--sf);letter-spacing:4px}',
    '.imr .rot{font-size:12px;letter-spacing:.3em;text-transform:uppercase;color:rgba(255,255,255,.7);margin:0 0 10px}',
    '.imr h1,.imr h2{font-weight:500;letter-spacing:-.022em;color:#fff;margin:0 0 12px;line-height:1.12}',
    '.imr .sub{color:rgba(255,255,255,.72);font-size:16px;line-height:1.55;margin:0 0 22px;max-width:560px}',
    '.imr .bts{display:flex;flex-wrap:wrap;gap:10px}',
    '.imr .bt{display:inline-flex;align-items:center;gap:8px;padding:13px 20px;border-radius:999px;font-size:14px;font-weight:500;text-decoration:none;transition:transform .2s;font-family:inherit;cursor:pointer}',
    '.imr .bt:hover{transform:translateY(-1px)}',
    '.imr .bt.p{background:var(--or);color:#fff;border:0}',
    '.imr .bt.s{color:#fff;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.06);backdrop-filter:blur(14px)}',
    '.imr .c{padding:22px;border-radius:24px;background:linear-gradient(140deg,rgba(255,255,255,.13),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(22px) saturate(140%);-webkit-backdrop-filter:blur(22px) saturate(140%);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 24px 50px -30px rgba(0,0,0,.7)}',
    '.imr .ca{display:flex;align-items:center;gap:12px;margin-bottom:12px}',
    '.imr .ft,.imr .ini{width:40px;height:40px;border-radius:50%;flex:none}',
    '.imr .ft{object-fit:cover;background:rgba(255,255,255,.12)}',
    '.imr .ini{display:grid;place-items:center;background:rgba(241,113,0,.22);color:#fff;font-weight:500}',
    '.imr .nm{font-weight:500;font-size:15px;line-height:1.25}',
    '.imr .dt{font-size:12px;color:rgba(255,255,255,.55)}',
    '.imr .ce{color:var(--sf);font-size:14px;letter-spacing:2px;margin-bottom:8px}',
    '.imr .tx{font-size:15px;line-height:1.6;color:rgba(255,255,255,.88);margin:0;white-space:pre-line}',
    '.imr .tx.cort{display:-webkit-box;-webkit-line-clamp:7;-webkit-box-orient:vertical;overflow:hidden}',
    '.imr .lk{background:none;border:0;padding:8px 0 0;color:var(--sf);font:inherit;font-size:13px;cursor:pointer}',
    '.imr .rp{margin-top:12px;padding:12px 14px;border-radius:16px;background:rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.08);font-size:13.5px;line-height:1.55;color:rgba(255,255,255,.75)}',
    '.imr .rp b{display:block;font-weight:500;color:#fff;margin-bottom:4px;font-size:12.5px}',
    '.imr .ass{text-align:center;margin-top:46px;color:rgba(255,255,255,.55);font-size:13px}',
    '.imr .ass a{color:rgba(255,255,255,.8)}',
    '.imr .ass span{color:var(--sf)}',
    /* página /depoimentos */
    '#imr{padding:120px 20px 90px}',
    '#imr .topo{display:grid;grid-template-columns:auto 1fr;gap:36px;align-items:center;margin-bottom:52px}',
    '#imr .nota{font-size:104px;line-height:.9;font-weight:500;letter-spacing:-.04em}',
    '#imr .topo .est{font-size:22px;margin:10px 0 4px}',
    '#imr h1{font-size:40px}',
    '#imr .grade{column-count:3;column-gap:18px}',
    '#imr .grade .c{break-inside:avoid;margin:0 0 18px}',
    '#imr .mais{display:flex;justify-content:center;margin-top:16px}',
    /* faixa da página inicial */
    '#imrh{padding:72px 20px 64px}',
    '#imrh .cab{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:28px}',
    '#imrh h2{font-size:34px}',
    '#imrh .sel{display:flex;align-items:center;gap:14px;flex:none}',
    '#imrh .sel b{font-size:56px;font-weight:500;letter-spacing:-.04em;line-height:1}',
    '#imrh .sel small{display:block;font-size:13px;color:rgba(255,255,255,.65)}',
    '#imrh .sel .est{font-size:16px;display:block}',
    '#imrh .trilho{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 18px;scrollbar-width:none;-webkit-overflow-scrolling:touch}',
    '#imrh .trilho::-webkit-scrollbar{display:none}',
    '#imrh .trilho .c{flex:0 0 340px;scroll-snap-align:start;position:relative;margin-top:34px;padding-top:44px;text-align:center}',
    '#imrh .trilho .c .ft,#imrh .trilho .c .ini{position:absolute;top:-32px;left:50%;margin-left:-32px;width:64px;height:64px;border:3px solid rgba(255,255,255,.55);box-shadow:0 10px 24px -8px rgba(0,0,0,.7);font-size:22px}',
    '#imrh .trilho .c .ini{background:#5a2e12}',
    '#imrh .trilho .ce{margin:6px 0 10px}',
    '#imrh .trilho .rp{text-align:left}',
    '#imrh .rosto{display:flex;margin-top:8px}',
    '#imrh .rosto img{width:28px;height:28px;border-radius:50%;object-fit:cover;border:2px solid #120C09;margin-left:-8px;background:#3a2418}',
    '#imrh .rosto img:first-child{margin-left:0}',
    '#imrh .tx.cort{-webkit-line-clamp:6}',
    '#imrh .pe{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-top:10px}',
    '#imrh .set{display:flex;gap:8px}',
    '#imrh .set button{width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.06);color:#fff;font-size:20px;line-height:1;cursor:pointer}',
    '#imrh .set button:disabled{opacity:.3;cursor:default}',
    '.imr a:focus-visible,.imr button:focus-visible{outline:2px solid var(--sf);outline-offset:3px}',
    '@media(max-width:1000px){#imr .grade{column-count:2}}',
    '@media(max-width:640px){#imr{padding:96px 20px 120px}#imr .topo{grid-template-columns:1fr;gap:6px;margin-bottom:30px}#imr .nota{font-size:80px}#imr h1{font-size:30px}#imr .grade{column-count:1}.imr .c{padding:18px}',
    '#imrh{padding:56px 20px 52px}#imrh .cab{flex-direction:column;align-items:flex-start;gap:14px;margin-bottom:20px}#imrh h2{font-size:27px}#imrh .sel b{font-size:44px}#imrh .trilho{margin:0 -20px;padding:4px 20px 16px;scroll-padding:0 20px}#imrh .trilho .c{flex-basis:84%}#imrh .set{display:none}#imrh .pe{justify-content:flex-start}}',
    '@media(prefers-reduced-motion:reduce){.imr .bt{transition:none}#imrh .trilho{scroll-behavior:auto}}'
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
  function nota() { return (Math.round((dados.media || 4.9) * 10) / 10).toFixed(1).replace('.', ','); }
  function cartao(a, limite) {
    var ini = '<span class="ini">' + esc((a.n || '?').charAt(0)) + '</span>';
    var foto = a.f ? '<img class="ft" src="' + esc(a.f) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML=\'' + ini.replace(/"/g, '&quot;') + '\'">' : ini;
    var longo = a.t.length > limite;
    return '<article class="c"><div class="ca">' + foto + '<div><div class="nm">' + esc(a.n) + '</div><div class="dt">' + quando(a.d) + ' · Google</div></div></div>' +
      '<div class="ce" aria-label="' + a.e + ' de 5 estrelas">' + estrelas(a.e) + '</div>' +
      '<p class="tx' + (longo ? ' cort' : '') + '">' + esc(a.t) + '</p>' +
      (longo ? '<button class="lk" data-ler>Ler tudo</button>' : '') +
      (a.r ? '<details class="rp"><summary class="lk" style="list-style:none">Resposta da iMartins</summary><b>iMartins</b>' + esc(a.r) + '</details>' : '') +
      '</article>';
  }
  function cartaoTopo(a) {
    var ini = '<span class="ini">' + esc((a.n || '?').charAt(0)) + '</span>';
    var foto = a.f ? '<img class="ft" src="' + esc(a.f) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML=\'' + ini.replace(/"/g, '&quot;') + '\'">' : ini;
    var longo = a.t.length > 240;
    return '<article class="c">' + foto + '<div class="nm">' + esc(a.n) + '</div><div class="dt">' + quando(a.d) + ' · Google</div>' +
      '<div class="ce" aria-label="' + a.e + ' de 5 estrelas">' + estrelas(a.e) + '</div>' +
      '<p class="tx' + (longo ? ' cort' : '') + '">' + esc(a.t) + '</p>' +
      (longo ? '<button class="lk" data-ler>Ler tudo</button>' : '') +
      (a.r ? '<details class="rp"><summary class="lk" style="list-style:none">Resposta da iMartins</summary><b>iMartins</b>' + esc(a.r) + '</details>' : '') +
      '</article>';
  }
  function botoesGoogle(extra) {
    return '<div class="bts">' + extra + (dados.avaliar ? '<a class="bt ' + (extra ? 's' : 'p') + '" href="' + esc(dados.avaliar) + '" target="_blank" rel="noopener">Avaliar a iMartins</a>' : '') +
      (!extra && dados.mapa ? '<a class="bt s" href="' + esc(dados.mapa) + '" target="_blank" rel="noopener">Ver todas no Google</a>' : '') + '</div>';
  }
  function lerTudo(ev) {
    var b = ev.target.closest('[data-ler]');
    if (b) { b.previousElementSibling.classList.remove('cort'); b.remove(); return true; }
  }

  function montarDepoimentos(main) {
    if (document.getElementById('imr')) return;
    var sec = document.createElement('section');
    sec.id = 'imr'; sec.className = 'imr';
    sec.innerHTML = '<div class="w"><div class="topo"><div><div class="nota">' + nota() + '</div><div class="est">★★★★★</div></div><div>' +
      '<p class="rot">Avaliações no Google</p><h1>O que nossos clientes dizem</h1>' +
      '<p class="sub">' + (dados.total || '') + ' avaliações de quem comprou, vendeu, alugou ou financiou com a iMartins em Araguari. Os textos vêm direto do Google, sem edição.</p>' +
      botoesGoogle('') + '</div></div><div class="grade"></div><div class="mais"></div>' +
      '<p class="ass">Viva o seu <span>melhor.</span> · <a href="https://wa.me/5534988975948" target="_blank" rel="noopener">Fale com a iMartins no WhatsApp</a></p></div>';
    var cab = main.querySelector(':scope>header');
    if (cab && cab.nextSibling) main.insertBefore(sec, cab.nextSibling); else main.appendChild(sec);
    document.body.classList.add('imr-on');
    var lista = dados.avaliacoes, feitos = 0, grade = sec.querySelector('.grade'), mais = sec.querySelector('.mais');
    function lote() {
      grade.insertAdjacentHTML('beforeend', lista.slice(feitos, feitos + LOTE).map(function (a) { return cartao(a, 330); }).join(''));
      feitos += LOTE;
      mais.innerHTML = feitos < lista.length ? '<button class="bt s">Mostrar mais avaliações</button>' : '';
    }
    lote();
    sec.addEventListener('click', function (ev) { if (!lerTudo(ev) && ev.target.closest('.mais button')) lote(); });
  }

  function montarInicial(main) {
    if (document.getElementById('imrh')) return;
    var alvo = main.querySelector(':scope>.TestimonialSection');
    if (!alvo) return;
    // as mais recentes com texto que caiba bem no cartão
    var lista = dados.avaliacoes.filter(function (a) { return a.t.length >= 50; }).slice(0, NA_INICIAL);
    var sec = document.createElement('section');
    sec.id = 'imrh'; sec.className = 'imr'; sec.setAttribute('aria-label', 'Avaliações no Google');
    sec.innerHTML = '<div class="w"><div class="cab"><div><p class="rot">Avaliações no Google</p><h2>O que nossos clientes dizem</h2></div>' +
      '<div class="sel"><b>' + nota() + '</b><div><span class="est">★★★★★</span><small>' + (dados.total || '') + ' avaliações</small>' +
      '<div class="rosto" aria-hidden="true">' + dados.avaliacoes.filter(function (a) { return a.f; }).slice(NA_INICIAL, NA_INICIAL + 5).map(function (a) { return '<img src="' + esc(a.f) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">'; }).join('') + '</div></div></div></div>' +
      '<div class="trilho" tabindex="0">' + lista.map(cartaoTopo).join('') + '</div>' +
      '<div class="pe">' + botoesGoogle('<a class="bt p" href="/depoimentos">Ver todas as avaliações</a>') +
      '<div class="set"><button type="button" data-ir="-1" aria-label="Anteriores">‹</button><button type="button" data-ir="1" aria-label="Próximas">›</button></div></div></div>';
    main.insertBefore(sec, alvo);
    document.body.classList.add('imr-home');
    var tr = sec.querySelector('.trilho'), set = sec.querySelectorAll('.set button');
    function estado() { set[0].disabled = tr.scrollLeft < 8; set[1].disabled = tr.scrollLeft + tr.clientWidth > tr.scrollWidth - 8; }
    tr.addEventListener('scroll', estado, { passive: true });
    estado();
    sec.addEventListener('click', function (ev) {
      if (lerTudo(ev)) return;
      var b = ev.target.closest('[data-ir]');
      if (b) tr.scrollBy({ left: +b.getAttribute('data-ir') * tr.clientWidth * 0.9, behavior: 'smooth' });
    });
  }

  function pagina() { var p = location.pathname.replace(/\/$/, ''); return p === DEPO ? 'depo' : p === '' ? 'inicial' : ''; }
  function montar() {
    var qual = pagina(), b = document.body;
    if (qual !== 'depo') b.classList.remove('imr-on');
    if (qual !== 'inicial') b.classList.remove('imr-home');
    var main = document.querySelector('main');
    if (!qual || !main || !dados) return;
    if (qual === 'depo') montarDepoimentos(main); else montarInicial(main);
  }
  function carregar() {
    if (!pagina()) { montar(); return; }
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
    window.addEventListener('popstate', function () { setTimeout(carregar, 120); });
    // reserva: troca de página sem evento, ou o React refez a seção e a nossa sumiu
    var ult = location.pathname;
    setInterval(function () {
      if (location.pathname !== ult) { ult = location.pathname; carregar(); }
      else if (dados && pagina() && !document.getElementById(pagina() === 'depo' ? 'imr' : 'imrh')) montar();
    }, 1000);
  }
  // só depois do load: mexer no <main> antes da hidratação do Next.js faz o React refazer a página
  if (document.readyState === 'complete') iniciar(); else window.addEventListener('load', iniciar);
})();
