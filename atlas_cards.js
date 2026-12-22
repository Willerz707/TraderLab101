/* Atlas add-on for TraderLab 101. Loaded by my.html on top of Sean's app. His file is not changed.
   Adds: R FACTOR (PLAN), AVG MAE / MFE and ERROR COST cards, the same numbers on each trade, and our own IB. */
(function(){
  var has=function(v){return typeof v==='number'&&isFinite(v);};
  var avg=function(a){return a.reduce(function(s,x){return s+x;},0)/a.length;};
  function card(id,val,lbl,sub,color){
    return '<div class="tl-stat" data-atlas="'+id+'" style="cursor:default"><div class="tl-stat-val" style="color:'+color+'">'+val+'</div><div class="tl-stat-lbl">'+lbl+'</div><div class="tl-stat-sub">'+sub+'</div></div>';
  }
  function addCards(){
    var el=document.getElementById('tlStats'); if(!el) return;
    el.querySelectorAll('[data-atlas]').forEach(function(x){x.remove();});
    var t=getTLFilteredTrades(); if(!t.length) return;
    var r=t.map(function(x){return x.rFactorPlan;}).filter(has);
    var m=t.filter(function(x){return has(x.maePts)&&has(x.mfePts);});
    var h='';
    h+=r.length?card('rf',avg(r).toFixed(2),'R Factor (plan)','goal 1.5 with a runner, 2.0 with one target · '+r.length+' of '+t.length+' trades',avg(r)>=1.5?'var(--green)':'var(--gold)')
               :card('rf','—','R Factor (plan)','none recorded','var(--t2)');
    if(m.length){
      var a=avg(m.map(function(x){return x.maePts;})),f=avg(m.map(function(x){return x.mfePts;}));
      h+=card('mm',a.toFixed(1)+' / '+f.toFixed(1),'Avg MAE / MFE','points against / points for · '+m.length+' trades','var(--t2)');
    } else h+=card('mm','—','Avg MAE / MFE','none recorded','var(--t2)');
    var c=t.filter(function(x){return x.errorCode;});
    if(c.length){
      var bad=c.filter(function(x){return x.errorCode!=='OK';}),by={},sum=0;
      bad.forEach(function(x){sum+=x.errorCost; by[x.errorName]=(by[x.errorName]||0)+x.errorCost;});
      var top=Object.keys(by).sort(function(a,b){return by[b]-by[a];})[0];
      var $=function(v){return '$'+Math.round(v).toLocaleString('en-US');};
      h+=card('ec',$(sum),'Error Cost',bad.length+' of '+c.length+' trades had an error'+(sum>0?' · biggest: '+top.toLowerCase()+' '+$(by[top]):''),sum>0?'var(--red)':'var(--green)');
    } else h+=card('ec','—','Error Cost','no trades coded','var(--t2)');
    el.insertAdjacentHTML('beforeend',h);
  }
  function addChips(){
    document.querySelectorAll('.tl-entry').forEach(function(e){
      if(e.querySelector('[data-atlas-chip]')) return;
      var b=e.querySelector('[onclick*="editTradeEntry("]'); if(!b) return;
      var id=(b.getAttribute('onclick').match(/editTradeEntry\((\d+)\)/)||[])[1];
      var t=tradeLog.filter(function(x){return String(x.id)===id;})[0]; if(!t||!has(t.maePts)) return;
      var s=document.createElement('div'); s.setAttribute('data-atlas-chip','');
      s.style.cssText='flex-basis:100%;font:600 11px var(--mono);color:var(--t2);margin-top:2px';
      s.textContent='R factor '+(has(t.rFactorPlan)?t.rFactorPlan.toFixed(2):'not recorded')+'  ·  MAE '+t.maePts.toFixed(2)+'  ·  MFE '+(has(t.mfePts)?t.mfePts.toFixed(2):'—')+(t.errorCode?'  ·  '+(t.errorCode==='OK'?'No error':'Error: '+t.errorName+(t.errorCost>0?' $'+t.errorCost.toFixed(2):' (free)')):'');
      (e.querySelector('.tl-entry-hdr')||e).appendChild(s);
    });
  }
  function wrap(name,after){
    var f=window[name]; if(typeof f!=='function'||f.__atlas) return;
    var g=function(){var out=f.apply(this,arguments); try{after();}catch(e){console.error('atlas '+name,e);} return out;};
    g.__atlas=true; window[name]=g;
  }
  function ourIB(){
    var pm=window.__atlasPM; if(!pm||!pm.customLevels) return;
    var g=function(n){return (pm.customLevels.filter(function(c){return c.name.indexOf(n)===0;})[0]||{}).price;};
    var hi=g('IB High'),lo=g('IB Low'),H=document.getElementById('IBH'),L=document.getElementById('IBL');
    if(!has(hi)||!has(lo)||!H||!L) return;
    H.value=hi.toFixed(2); L.value=lo.toFixed(2); ibManualOverride=true; updateIBLevels();
  }
  function go(){
    wrap('renderTLStats',addCards); wrap('renderTradeLog',addChips);
    try{addCards();addChips();ourIB();}catch(e){console.error('atlas',e);}
  }
  if(document.readyState==='complete') go(); else window.addEventListener('load',go);
})();
