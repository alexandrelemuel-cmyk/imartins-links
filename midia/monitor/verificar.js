/* iMartins · verificação de saúde do site. Só leitura: não muda nada no site.
   Como usar, numa página de https://imartins.imb.br aberta no navegador (javascript_tool):
     var s=document.createElement('script');s.src='https://link.imartins.imb.br/midia/monitor/verificar.js?t='+Date.now();document.head.appendChild(s);
   Espere uns 5 segundos e leia window.__imxResumo (resumo curto em JSON). O resultado completo fica em
   window.__imxSaude; leia por partes, por exemplo JSON.stringify(window.__imxSaude.imagens).
   Rodar em: página inicial, uma listagem (/comprar/casa/araguari-mg), um anúncio de venda, um de aluguel da
   lista do bloco 08, /sobre, um post do blog e /creditoimartins, no celular e no computador.
   A linha de base fica no repositório privado imartins-codigo, em site/diagnostico/. */
window.__imxResumo = null;
(async () => {
  const B = 'https://link.imartins.imb.br/midia/';
  const HASHES = ['sc-1k6eayw-1', 'sc-1k6eayw-2', 'sc-1kmwokc-0', 'sc-1q2d7l8-2', 'sc-1vcncyg-0', 'sc-1vd7j9d-3',
    'sc-1vd7j9d-4', 'sc-oriifh-9', 'sc-ppo8lj-14', 'sc-stm0a7-0', 'sc-stm0a7-2', 'sc-uo4val-2', 'sc-uwm2m8-1',
    'sc-oriifh-1', 'sc-oriifh-10', 'sc-gt9y76-0', 'sc-gt9y76-1', 'sc-gt9y76-2', 'sc-gt9y76-3', 'sc-1oa9ufk-0'];
  const SEMANTICAS = ['HeaderFullscreenSection', 'HeaderFs9', 'HeaderFs1', 'Header3', 'HeaderTitle', 'HeaderSubtitle',
    'HeaderSearch', 'HeaderBar', 'HeaderSocial', 'HeaderMenu', 'FooterSection', 'Detail', 'Detail__aside',
    'Detail__body', 'CardContact', 'SuperHighlightSection', 'SliderSection'];
  const n = s => document.querySelectorAll(s).length;
  const R = {};
  const nav = performance.getEntriesByType('navigation')[0] || {};
  let st = {};
  try { st = JSON.parse(document.getElementById('__NEXT_DATA__').textContent); } catch (e) {}
  const ini = (st.props && st.props.initialState) || {};

  R.pagina = { caminho: location.pathname, largura: innerWidth, build: st.buildId || null,
    aparelho: (ini.config || {}).device || null, titulo: document.title.slice(0, 90), h1: n('h1') };
  R.tecimob = { respostaMs: Math.round(nav.responseStart || 0), htmlKB: Math.round((nav.decodedBodySize || 0) / 1024),
    elementos: document.getElementsByTagName('*').length, imagens: document.images.length,
    semSobDemanda: [...document.images].filter(i => i.loading !== 'lazy').length };

  /* blocos injetados e bloqueio por consentimento */
  const blocos = ((ini.scripts || {}).scripts || []).map(x => [x.position, (x.script || x.code || x.content || '').length]);
  R.blocos = { total: blocos.length, lista: blocos, pendentesDeAceite: n('script[data-consent="pending"]'),
    avisoDeCookiesLigado: ((ini.config || {}).lgpd || {}).use_cookies_show };

  /* nomes internos do Tecimob: quais existem nesta página (a união entre as páginas deve cobrir todos) */
  R.nomes = { hashPresentes: HASHES.filter(h => n('[class*="' + h + '"]')),
    semanticasPresentes: SEMANTICAS.filter(c => n('.' + c)) };

  /* arquivos nossos */
  const arq = {};
  for (const f of ['css/topo-vidro.css', 'js/site-extras.js', 'js/seo-titulos.js', 'video-flutuante.js']) {
    try { const r = await fetch(B + f, { cache: 'no-store' }); const t = await r.text(); arq[f] = [r.status, t.length]; if (f === 'css/topo-vidro.css') arq.css = t; if (f === 'js/site-extras.js') arq.js = t; }
    catch (e) { arq[f] = ['erro', 0]; }
  }
  try { const r = await fetch(B + 'fala-previa.mp4', { method: 'HEAD', cache: 'no-store' }); arq['fala-previa.mp4'] = [r.status, Number(r.headers.get('content-length'))]; } catch (e) { arq['fala-previa.mp4'] = ['erro', 0]; }
  const notaCss = ((arq.css || '').match(/content:"([^"]*no Google[^"]*)"/) || [])[1] || '';
  const notaJs = ((arq.js || '').match(/nota:\s*'([^']+)'/) || [])[1] || '';
  R.arquivos = { 'css/topo-vidro.css': arq['css/topo-vidro.css'], 'js/site-extras.js': arq['js/site-extras.js'],
    'js/seo-titulos.js': arq['js/seo-titulos.js'], 'video-flutuante.js': arq['video-flutuante.js'],
    'fala-previa.mp4': arq['fala-previa.mp4'], cssCarregadoNaPagina: n('link[href*="topo-vidro.css"]'),
    notaNoCss: notaCss.slice(0, 12), notaNoJs: notaJs, notasBatem: !!notaJs && notaCss.indexOf(notaJs) === 0 };

  /* imagens grandes (capa e slides): tamanho real, tamanho exibido e peso */
  const grandes = [...document.images].filter(i => i.naturalWidth >= 1000 || /main-images|slides/.test(i.src));
  const vistos = {}; R.imagens = [];
  for (const im of grandes) {
    const u = im.currentSrc || im.src; if (vistos[u]) continue; vistos[u] = 1;
    let kb = null, tipo = '';
    try { const b = await (await fetch(u, { mode: 'cors', cache: 'force-cache' })).blob(); kb = Math.round(b.size / 1024); tipo = b.type; } catch (e) {}
    R.imagens.push([u.split('/').slice(-2).join('/').slice(0, 40), im.naturalWidth + 'x' + im.naturalHeight, im.clientWidth + 'x' + im.clientHeight, kb, tipo]);
  }

  /* visual: aviso de cookies, selo sem script, faixa do rodapé */
  const aviso = [...document.querySelectorAll('div')].find(d => getComputedStyle(d).position === 'fixed' && /cookies/i.test(d.textContent || '') && d.querySelectorAll('button').length === 2);
  const sub = document.querySelector('.HeaderFs1 .HeaderSubtitle'), topo9 = document.querySelector('.HeaderFs9');
  const buscas = document.querySelector('nav[aria-label="Buscas populares"]');
  R.visual = { avisoAltura: aviso ? Math.round(aviso.getBoundingClientRect().height) : null,
    avisoEmVidro: aviso ? /rgba\(24, 19, 16/.test(getComputedStyle(aviso).backgroundColor) : null,
    seloSemScript: sub ? getComputedStyle(sub, '::after').content.slice(0, 16) : (topo9 ? getComputedStyle(topo9, '::after').content.slice(0, 16) : null),
    buscasPopulares: !!buscas, sombraDoRodape: buscas ? getComputedStyle(buscas).boxShadow !== 'none' : null,
    fonte500IgualA400: (() => { const c = document.createElement('canvas').getContext('2d'); c.font = '400 40px Poppins'; const a = c.measureText('Encontre seu imovel').width; c.font = '500 40px Poppins'; return a === c.measureText('Encontre seu imovel').width; })() };

  /* anúncio: dados que o bloco 08 e o seo-titulos usam */
  try { const d = window.__NEXT_REDUX_STORE__.getState().property.data; if (d && d.reference) R.anuncio = { ref: d.reference, transacao: d.transaction, preco: d.price, blocoFinanciamento: !!document.getElementById('imx-links') }; } catch (e) {}

  window.__imxSaude = R;
  window.__imxResumo = JSON.stringify({ pagina: R.pagina.caminho, build: R.pagina.build, aparelho: R.pagina.aparelho, blocos: R.blocos.total,
    pendentes: R.blocos.pendentesDeAceite, hash: R.nomes.hashPresentes.length + '/' + HASHES.length,
    arquivosOk: Object.values(R.arquivos).filter(v => Array.isArray(v) && v[0] === 200).length + '/5',
    notasBatem: R.arquivos.notasBatem, imagensGrandes: R.imagens.map(i => i[1] + ' ' + i[3] + 'KB'), visual: R.visual,
    tecimob: R.tecimob, anuncio: R.anuncio || null });
})().catch(e => { window.__imxResumo = 'erro: ' + String(e).slice(0, 200); });
