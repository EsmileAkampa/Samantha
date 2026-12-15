// On-screen diagnostics. Does nothing unless the address ends with ?debug (safe to leave in the pages).
(function(){
  if(!/[?&]debug/.test(location.search))return;
  const t0=performance.now(),L=[],box=document.createElement('pre');
  box.style.cssText='position:fixed;z-index:99999;left:6px;right:6px;top:70px;max-height:55vh;overflow:auto;margin:0;padding:8px 10px;background:#000d;color:#9f9;font:11px/1.4 monospace;border-radius:8px;white-space:pre-wrap;word-break:break-word;pointer-events:none';
  const log=m=>{L.push(((performance.now()-t0)/1000).toFixed(1)+'s '+m);box.textContent=L.join('\n')};
  const add=()=>document.body&&document.body.appendChild(box);document.body?add():addEventListener('DOMContentLoaded',add);
  addEventListener('error',e=>{if(e.target&&e.target.tagName==='SCRIPT')log('FAILED TO LOAD: '+e.target.src);else log('ERROR: '+e.message+' ('+(e.filename||'').split('/').pop()+':'+e.lineno+')')},true);
  addEventListener('unhandledrejection',e=>log('REJECTION: '+(e.reason&&e.reason.message||e.reason)));
  log('debug on | '+innerWidth+'x'+innerHeight);
  const check=()=>{let s='check:';s+=' supabase-lib='+(typeof window.supabase);try{s+=' sb='+(typeof sb)}catch(e){s+=' sb=BROKEN('+e.message+')'}
    try{s+=' Samantha='+(typeof Samantha);if(typeof Samantha!=='undefined'&&Samantha.ready&&!check.hooked){check.hooked=1;Samantha.ready.then(()=>log('Samantha.ready resolved'),e=>log('Samantha.ready REJECTED: '+(e&&e.message||e)))}}catch(e){s+=' Samantha=missing'}
    const v=document.getElementById('view')||document.getElementById('list');s+=' | page content length='+(v?v.innerHTML.length:'n/a');log(s)};
  [1000,4000,9000,14000].forEach(ms=>setTimeout(check,ms));
})();
