Samantha.ready.then(()=>{
const $=s=>document.querySelector(s),S=Samantha,money=n=>'UGX '+Math.round(n).toLocaleString('en-US'),esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const can=(t,id)=>!t.sv||t.sv.includes(id),TH=S.therapists.filter(t=>!t.sv||t.sv.length);
let busy=[],bio={},A={},filt=0;
const photo=t=>{const f=t.photo||'therapist'+t.id+'.jpg';return `<img src="${S.img(f)}" alt="${esc(t.name)}" loading="lazy" onerror="this.remove()">`};
async function loadBusy(){try{const a=new Date();a.setHours(0,0,0,0);const r=await Promise.race([sb.rpc('get_busy_slots',{p_from:a.toISOString(),p_to:new Date(a.getTime()+9*864e5).toISOString()}),new Promise((_,j)=>setTimeout(j,6000))]);if(r.error)throw r.error;
  busy=r.data.map(x=>({t:x.therapist_id,s:+new Date(x.starts_at),e:+new Date(x.ends_at)}))}catch(e){busy=null}}
async function loadBio(){try{const r=await Promise.race([sb.from('therapists').select('id,bio'),new Promise((_,j)=>setTimeout(j,6000))]);(r.data||[]).forEach(x=>bio[x.id]=x.bio||'')}catch(e){}}
const svOf=t=>S.services.filter(s=>can(t,s.id));
function nextFree(t){if(busy===null)return null;const md=Math.min(60,...svOf(t).map(s=>s.mins)),now=new Date();
  for(let i=0;i<8;i++){const d=new Date(now);d.setDate(d.getDate()+i);d.setHours(0,0,0,0);const H=(S.hours||[])[d.getDay()];if(!H||H.closed)continue;
    const cur=i===0?now.getHours()*60+now.getMinutes()+60:0;
    for(let m=Math.max(H.o,Math.ceil(cur/30)*30);m+md<=H.c;m+=30){const s=d.getTime()+m*6e4,e=s+md*6e4;if(!busy.some(x=>x.t===t.id&&x.s<e&&x.e>s))return{i,m,d}}}return null}
const dayName=a=>a.i===0?'Today':a.i===1?'Tomorrow':a.d.toLocaleDateString([], {weekday:'long'});
function calc(){A={};TH.forEach(t=>{A[t.id]=nextFree(t)})}
function badge(t){if(busy===null)return '';const H=(S.hours||[])[new Date().getDay()];if(H&&H.closed)return '<span class="bd">Closed today</span>';const a=A[t.id];return a&&a.i===0?'<span class="bd on">Free today</span>':'<span class="bd">Booked today</span>'}
function draw(){
  $('#filters').innerHTML=[[0,'Everyone'],...S.services.map(s=>[s.id,s.name])].map(f=>`<button data-f="${f[0]}" class="${filt===f[0]?'on':''}">${esc(f[1])}</button>`).join('');
  const l=TH.filter(t=>!filt||can(t,filt));
  $('#list').innerHTML=l.map(t=>{const a=A[t.id],n=svOf(t).length;return `<a class="tc" href="#p${t.id}"><span class="ini2">${esc(t.name[0])}</span>${photo(t)}${badge(t)}<div class="tb"><small>${esc((t.spec||'Therapist').toUpperCase())}</small><h3>${esc(t.name)}</h3><p>${busy===null?'&nbsp;':a?'Next opening: '+dayName(a)+' at '+S.fmtMin(a.m):'No openings this week'}</p><span class="meta">${n} treatment${n===1?'':'s'}</span></div></a>`}).join('')||'<p class="muted" style="padding:2rem 0;color:var(--gold-dim)">No therapist offers this treatment yet.</p>'}
$('#filters').onclick=e=>{const b=e.target.closest('button');if(b){filt=+b.dataset.f;draw()}};
$('#any').onclick=()=>{S.set('selected',{therapistId:0})};
function open(id){const t=TH.find(x=>x.id==id);if(!t)return close();const a=A[t.id],sv=svOf(t),min=Math.min(...sv.map(s=>s.price),Infinity);
  const text=bio[t.id]||`${t.name} specialises in ${t.spec||'massage and restoration'}. Ask for ${t.name} when you book and we will do our best to match your time.`;
  const sh=$('#sheet');sh.innerHTML=`<div class="gal">${photo(t)}</div>
  <div class="sb"><p class="mood">${esc((t.spec||'Therapist').toUpperCase())}</p><h2>${esc(t.name)}</h2>
  <div class="stats"><div><b>${sv.length}</b><small>TREATMENTS</small></div><div><b>${busy===null?'-':a?dayName(a):'None'}</b><small>NEXT OPENING</small></div><div><b>${isFinite(min)?Math.round(min/1000)+'K':'-'}</b><small>FROM (UGX)</small></div></div>
  ${busy===null?'':`<div class="avl">${a?`Next opening: <b>${dayName(a)} at ${S.fmtMin(a.m)}</b>`:'No openings in the next week. Message us and we will find you a time.'}</div>`}
  <p>${esc(text)}</p><h3>Treatments with ${esc(t.name)}</h3>
  ${sv.map(s=>`<div class="trow"><img src="${S.img(s.img||'service'+s.id+'.jpg')}" alt="" onerror="this.remove()"><div><b>${esc(s.name)}</b><small>${s.mins} min · ${money(s.price)}</small></div><button data-s="${s.id}">Book</button></div>`).join('')||'<p>No treatments listed yet.</p>'}</div>`;
  $('.sbar').innerHTML=`<div class="nx"><small>${a?'Next opening':'Book with'}</small><b>${a?dayName(a)+', '+S.fmtMin(a.m):esc(t.name)}</b></div><a class="wa2" target="_blank" rel="noopener" aria-label="Ask on WhatsApp" href="${S.wa('Hello Sonia, I would like to book a session with '+t.name+'.')}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.2A9.5 9.5 0 1 0 12 2.5z"/></svg></a><button class="solid" id="bk">Book ${esc(t.name)}</button>`;
  $('#bk').onclick=()=>{S.set('selected',{therapistId:t.id});location.href='booking.html'};
  sh.onclick=e=>{const b=e.target.closest('button[data-s]');if(b){S.set('selected',{serviceId:+b.dataset.s,therapistId:t.id});location.href='booking.html'}};
  sh.scrollTop=0;sh.classList.add('open');document.body.classList.add('lock')}
function close(){$('#sheet').classList.remove('open');document.body.classList.remove('lock')}
function route(){const m=location.hash.match(/^#p(\d+)$/);m?open(m[1]):close()}
$('#sheet').insertAdjacentHTML('afterend','<button class="x" id="x" aria-label="Back">&#8592;</button><div class="sbar"></div>');
$('#x').onclick=()=>{if(history.length>1&&location.hash)history.back();else{history.replaceState(null,'',location.pathname);close()}};
addEventListener('hashchange',route);
draw();route();
Promise.all([loadBusy(),loadBio()]).then(()=>{calc();draw();route()});
});
// end of therapists.js
