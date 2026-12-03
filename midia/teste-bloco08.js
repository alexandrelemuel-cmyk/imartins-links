/* iMartins — bloco de simulação na página do imóvel.
   VENDA: aparece em todos os imóveis à venda até o limite VENDA_MAX.
   ALUGUEL: só nas referências da lista.
   Venda ou aluguel e o preço vêm dos dados do anúncio (estado da página); o texto da tela é só reserva. */
(function(){
  var ALUGUEL=['17374','17370','17369'];
  var VENDA_MAX=2250000;
  function brl(n){return n.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})}
  function bloco(tipo,preco){
    var t,d,l;
    if(tipo==='venda'){
      t='Quer financiar este imóvel?';
      d='Faça uma simulação gratuita'+(preco?' para este imóvel de '+brl(preco):'')+' e veja a parcela que cabe no seu bolso.';
      l=[['Simular financiamento','/creditoimartins',1],['Custos da compra','/custos-compra-imovel',0]];
    }else{
      t='Vai alugar este imóvel?';
      d='Veja qual garantia compensa para você e agende a visita.';
      l=[['Compare as garantias','/garantias-aluguel',1],['Agendar visita','/agendarvisita',0]];
    }
    var w=document.createElement('div');w.id='imx-links';
    w.setAttribute('style','margin:24px 0;padding:20px 22px;border-radius:14px;background:#1C1C1B;color:#F4F1EC;font-family:Poppins,Arial,sans-serif;border-left:5px solid #F17100');
    var h='<div style="font-size:17px;font-weight:600;color:#fff;margin:0 0 4px">'+t+'</div><div style="font-size:14px;color:#A9A39B;margin:0 0 14px">'+d+'</div><div style="display:flex;gap:10px;flex-wrap:wrap">';
    l.forEach(function(x){h+='<a href="'+x[1]+'" style="display:inline-block;padding:11px 18px;border-radius:999px;font-weight:600;font-size:14px;text-decoration:none;'+(x[2]?'background:#F17100;color:#fff':'border:1px solid rgba(255,255,255,.25);color:#fff')+'">'+x[0]+'</a>'});
    w.innerHTML=h+'</div>';return w;
  }
  function dados(ref){
    var d=null;
    try{var s=window.__NEXT_REDUX_STORE__;d=s&&s.getState().property&&s.getState().property.data}catch(e){d=null}
    if(!d||String(d.reference)!==ref){
      try{var n=window.__NEXT_DATA__;d=n&&n.props&&n.props.initialState&&n.props.initialState.property&&n.props.initialState.property.data}catch(e){d=null}
    }
    return d&&String(d.reference)===ref?d:null;
  }
  function numero(s){var m=String(s||'').replace(/\./g,'').match(/\d+/);return m?Number(m[0]):0}
  var last='',lastH1='';
  function run(){
    var p=location.pathname;
    var old=document.getElementById('imx-links');
    if(p===last&&old)return;
    var m=p.match(/^\/imovel\/[^\/]+\/(\d+)/);
    if(!m){if(old)old.remove();last=p;return}
    var h1=document.querySelector('h1'); if(!h1)return;
    if(p!==last&&last.indexOf('/imovel/')===0&&h1.textContent===lastH1)return;
    var tr='',preco=0,d=dados(m[1]);
    if(d){tr=String(d.transaction||'');preco=numero(d.price)}
    else{
      var hd=h1.parentElement&&h1.parentElement.parentElement; if(!hd)return;
      var tm=(hd.textContent||'').replace(/\s+/g,' ').match(/(R\$\s?([\d.]+)(,\d\d)?)?\s*\/\s*(VENDA|ALUGUEL|LOCA..O)/i);
      if(tm){tr=tm[4];if(tm[2])preco=Number(tm[2].replace(/\./g,''))}
    }
    var tipo=null;
    if(/VENDA/i.test(tr)){ if(!preco||preco<=VENDA_MAX) tipo='venda'; }
    else if(ALUGUEL.indexOf(m[1])>-1){ tipo='aluguel'; }
    if(!tipo){if(old)old.remove();last=p;lastH1=h1.textContent;return}
    var h2=[].slice.call(document.querySelectorAll('h2')).filter(function(e){return /Descri..o do im.vel/i.test(e.textContent)})[0];
    if(!h2)return;
    if(old)old.remove();
    var sec=h2.parentElement; sec.parentNode.insertBefore(bloco(tipo,preco),sec.nextSibling);
    last=p;lastH1=h1.textContent;
  }
  setInterval(run,700);
})();
