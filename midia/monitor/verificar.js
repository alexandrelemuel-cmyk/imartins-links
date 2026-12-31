/* iMartins · verificação de saúde do site. Só leitura: não muda nada no site.
   Como usar, numa página de https://imartins.imb.br aberta no navegador (javascript_tool):
     var s=document.createElement('script');s.src='https://link.imartins.imb.br/midia/monitor/verificar.js?t='+Date.now();document.head.appendChild(s);
   Espere uns 6 segundos e leia window.__imxResumo (resumo curto em JSON). O campo "diferencas" já vem comparado
   com a linha de base (midia/monitor/base.json): lista vazia quer dizer que esta página está como o esperado.
   O resultado completo fica em window.__imxSaude; leia por partes, por exemplo JSON.stringify(window.__imxSaude.imagens).
   Rodar em: página inicial, uma listagem (/comprar/casa/araguari-mg), um anúncio de venda, um de aluguel
   (o bloco 08 põe o cartão em todos desde 31/12/2026), /sobre, um post do blog e /creditoimartins, no celular e no computador.
   Regra que não pode quebrar: o Google Analytics só carrega depois do aceite no aviso de cookies (midia/js/cookies.js).
   Mudança intencional no site: atualizar midia/monitor/base.json no mesmo commit.
   O contexto e as medições por página ficam no repositório privado imartins-codigo, em site/diagnostico/. */
window.__imxResumo = null;
(async () => {
  const B = 'https://link.imartins.imb.br/midia/';
  const HASHES = ['sc-1k6eayw-1', 'sc-1k6eayw-2', 'sc-1kmwokc-0', 'sc-1q2d7l8-2', 'sc-1vcncyg-0', 'sc-1vd7j9d-3',
    'sc-1vd7j9d-4', 'sc-oriifh-9', 'sc-ppo8lj-14', 'sc-stm0a7-0', 'sc-stm0a7-2', 'sc-uo4val-2', 'sc-uwm2m8-1',
    'sc-oriifh-1', 'sc-oriifh-10', 'sc-1oa9ufk-0', 'sc-1q2d7l8-1'];  /* -1: balão do Tecimob, escondido no anúncio (24/12) */
  /* aviso de cookies do Tecimob: só existe se ele for religado no painel */
  const HASHES_AVISO_TECIMOB = ['sc-gt9y76-0', 'sc-gt9y76-1', 'sc-gt9y76-2', 'sc-gt9y76-3'];
  const SEMANTICAS = ['HeaderFullscreenSection', 'HeaderFs9', 'HeaderFs1', 'Header3', 'HeaderTitle', 'HeaderSubtitle',
    'HeaderSearch', 'HeaderBar', 'HeaderSocial', 'HeaderMenu', 'FooterSection', 'Detail', 'Detail__aside',
    'Detail__body', 'CardContact', 'SuperHighlightSection', 'SliderSection'];
  const ARQUIVOS = ['css/topo-vidro.css', 'js/site-extras.js', 'js/seo-titulos.js', 'js/cookies.js', 'video-flutuante.js'];
  const n = s => document.querySelectorAll(s).length;
  const R = {};
  const nav = performance.getEntriesByType('navigation')[0] || {};
  let st = {};
  try { st = JSON.parse(document.getElementById('__NEXT_DATA__').textContent); } catch (e) {}
  const ini = (st.props && st.props.initialState) || {};
  let base = null;
  try { base = await (await fetch(B + 'monitor/base.json?t=' + Date.now(), { cache: 'no-store' })).json(); } catch (e) {}

  R.pagina = { caminho: location.pathname, largura: innerWidth, build: st.buildId || null,
    aparelho: (ini.config || {}).device || null, titulo: document.title.slice(0, 90), h1: n('h1') };
  R.tecimob = { respostaMs: Math.round(nav.responseStart || 0), htmlKB: Math.round((nav.decodedBodySize || 0) / 1024),
    elementos: document.getElementsByTagName('*').length, imagens: document.images.length,
    semSobDemanda: [...document.images].filter(i => i.loading !== 'lazy').length };

  /* blocos injetados */
  const blocos = ((ini.scripts || {}).scripts || []).map(x => [x.position, (x.script || x.code || x.content || '').length]);
  R.blocos = { total: blocos.length, lista: blocos, pendentesDeAceite: n('script[data-consent="pending"]'),
    avisoDeCookiesLigado: ((ini.config || {}).lgpd || {}).use_cookies_show };

  /* consentimento: o aviso é nosso (midia/js/cookies.js) e o Analytics só pode carregar depois do aceite */
  const ck = window.imxCookies;
  let escolha = null;
  try { escolha = ck ? ck.estado() : localStorage.getItem('cookies_consent'); } catch (e) {}
  const recursos = performance.getEntriesByType('resource').map(e => e.name);
  const ga = n('script[src*="googletagmanager.com/gtag/js"]') > 0 || recursos.some(u => /googletagmanager\.com\/gtag\/js|google-analytics\.com\/g\/collect|analytics\.google\.com\/g\/collect/.test(u));
  R.consentimento = { nossoAvisoCarregado: !!ck, escolha: escolha, avisoAberto: n('.imx-ck') > 0,
    linkCookiesNoRodape: n('[data-imx-cookies]') > 0, analyticsCarregado: ga, analyticsSemAceite: ga && escolha !== 'accepted' };

  /* nomes internos do Tecimob: quais existem nesta página (a união entre as páginas deve cobrir todos) */
  R.nomes = { hashPresentes: HASHES.filter(h => n('[class*="' + h + '"]')),
    avisoDoTecimobPresente: HASHES_AVISO_TECIMOB.some(h => n('[class*="' + h + '"]')),
    semanticasPresentes: SEMANTICAS.filter(c => n('.' + c)) };

  /* arquivos nossos */
  const arq = {};
  for (const f of ARQUIVOS) {
    try { const r = await fetch(B + f, { cache: 'no-store' }); const t = await r.text(); arq[f] = [r.status, t.length]; if (f === 'css/topo-vidro.css') arq.css = t; if (f === 'js/site-extras.js') arq.js = t; }
    catch (e) { arq[f] = ['erro', 0]; }
  }
  try { const r = await fetch(B + 'fala-previa.mp4', { method: 'HEAD', cache: 'no-store' }); arq['fala-previa.mp4'] = [r.status, Number(r.headers.get('content-length'))]; } catch (e) { arq['fala-previa.mp4'] = ['erro', 0]; }
  const notaCss = ((arq.css || '').match(/content:"([^"]*no Google[^"]*)"/) || [])[1] || '';
  const notaJs = ((arq.js || '').match(/nota:\s*'([^']+)'/) || [])[1] || '';
  R.arquivos = { cssCarregadoNaPagina: n('link[href*="topo-vidro.css"]'), notaNoCss: notaCss.slice(0, 12), notaNoJs: notaJs,
    notasBatem: !!notaJs && notaCss.indexOf(notaJs) === 0 };
  ARQUIVOS.concat('fala-previa.mp4').forEach(f => { R.arquivos[f] = arq[f]; });

  /* imagens grandes (capa e slides): tamanho real, tamanho exibido e peso */
  const grandes = [...document.images].filter(i => i.naturalWidth >= 1000 || /main-images|slides/.test(i.src));
  const vistos = {}; R.imagens = [];
  for (const im of grandes) {
    const u = im.currentSrc || im.src; if (vistos[u]) continue; vistos[u] = 1;
    let kb = null, tipo = '';
    try { const b = await (await fetch(u, { mode: 'cors', cache: 'force-cache' })).blob(); kb = Math.round(b.size / 1024); tipo = b.type; } catch (e) {}
    R.imagens.push([u.split('/').slice(-2).join('/').slice(0, 40), im.naturalWidth + 'x' + im.naturalHeight, im.clientWidth + 'x' + im.clientHeight, kb, tipo]);
  }

  /* visual: aviso de cookies (só aparece para quem ainda não escolheu), selo sem script, faixa do rodapé */
  const aviso = document.querySelector('.imx-ck') || [...document.querySelectorAll('div')].find(d => getComputedStyle(d).position === 'fixed' && /cookies/i.test(d.textContent || '') && d.querySelectorAll('button').length === 2);
  const sub = document.querySelector('.HeaderFs1 .HeaderSubtitle'), topo9 = document.querySelector('.HeaderFs9');
  const buscas = document.querySelector('nav[aria-label="Buscas populares"]');
  R.visual = { avisoAltura: aviso ? Math.round(aviso.getBoundingClientRect().height) : null,
    avisoEmVidro: aviso ? /rgba\(24, 19, 16/.test(getComputedStyle(aviso).backgroundColor) : null,
    seloSemScript: sub ? getComputedStyle(sub, '::after').content.slice(0, 16) : (topo9 ? getComputedStyle(topo9, '::after').content.slice(0, 16) : null),
    buscasPopulares: !!buscas, sombraDoRodape: buscas ? getComputedStyle(buscas).boxShadow !== 'none' : null,
    fonte500IgualA400: (() => { const c = document.createElement('canvas').getContext('2d'); c.font = '400 40px Poppins'; const a = c.measureText('Encontre seu imovel').width; c.font = '500 40px Poppins'; return a === c.measureText('Encontre seu imovel').width; })() };

  /* anúncio: dados que o bloco 08 e o seo-titulos usam */
  try { const d = window.__NEXT_REDUX_STORE__.getState().property.data; if (d && d.reference) R.anuncio = { ref: d.reference, transacao: d.transaction, preco: d.price, blocoFinanciamento: !!document.getElementById('imx-links') }; } catch (e) {}

  /* comparação com a linha de base */
  const dif = [];
  if (!base) dif.push('a linha de base não carregou (midia/monitor/base.json)');
  else {
    const chave = l => l.map(x => x.join(':')).sort().join(' ');
    if (chave(blocos) !== chave(base.blocos)) dif.push('blocos injetados mudaram: agora ' + chave(blocos) + ' | base ' + chave(base.blocos));
    if (!!R.blocos.avisoDeCookiesLigado !== !!base.avisoDeCookiesDoTecimobLigado) dif.push('aviso de cookies do Tecimob ' + (R.blocos.avisoDeCookiesLigado ? 'ligado' : 'desligado') + ' (base: ' + (base.avisoDeCookiesDoTecimobLigado ? 'ligado' : 'desligado') + ')');
    if (R.blocos.pendentesDeAceite !== base.scriptsPendentes) dif.push(R.blocos.pendentesDeAceite + ' script(s) esperando aceite (base: ' + base.scriptsPendentes + ')');
    for (const f in base.arquivos) {
      const a = R.arquivos[f];
      if (!a || a[0] !== 200) dif.push(f + ' não respondeu 200');
      else if (a[1] !== base.arquivos[f]) dif.push(f + ' com ' + a[1] + ' (base ' + base.arquivos[f] + ')');
    }
    if (!R.arquivos.notasBatem) dif.push('nota do Google diferente entre o CSS e o site-extras.js');
    if (R.consentimento.analyticsSemAceite) dif.push('GRAVE: Google Analytics carregado sem aceite');
    if (!R.consentimento.nossoAvisoCarregado) dif.push('aviso de cookies próprio não carregou (window.imxCookies)');
    if (buscas && !R.consentimento.linkCookiesNoRodape) dif.push('link "Cookies" sumiu do rodapé (bloco 03)');
    R.imagens.forEach(i => { if ((i[3] || 0) > base.imagemMaxKB || parseInt(i[1], 10) > base.imagemMaxLargura) dif.push('imagem pesada: ' + i[0] + ' ' + i[1] + ' ' + i[3] + ' KB'); });
    if (st.buildId && base.build && st.buildId !== base.build) dif.push('o Tecimob publicou versão nova (build ' + st.buildId + '; base ' + base.build + '): conferir os nomes internos');
    if (/^\/(comprar|alugar)\//.test(location.pathname) && n('h1') < 1) dif.push('listagem sem H1');
  }
  R.diferencas = dif;

  window.__imxSaude = R;
  window.__imxResumo = JSON.stringify({ pagina: R.pagina.caminho, build: R.pagina.build, aparelho: R.pagina.aparelho,
    diferencas: dif, blocos: R.blocos.total, pendentes: R.blocos.pendentesDeAceite,
    consentimento: [R.consentimento.escolha, R.consentimento.avisoAberto ? 'aviso aberto' : 'aviso fechado', R.consentimento.analyticsCarregado ? 'GA carregado' : 'GA fora'].join(', '),
    hash: R.nomes.hashPresentes.length + '/' + HASHES.length,
    arquivosOk: ARQUIVOS.concat('fala-previa.mp4').filter(f => R.arquivos[f] && R.arquivos[f][0] === 200).length + '/' + (ARQUIVOS.length + 1),
    notasBatem: R.arquivos.notasBatem, imagensGrandes: R.imagens.map(i => i[1] + ' ' + i[3] + 'KB'), visual: R.visual,
    tecimob: R.tecimob, anuncio: R.anuncio || null });
})().catch(e => { window.__imxResumo = 'erro: ' + String(e).slice(0, 200); });
