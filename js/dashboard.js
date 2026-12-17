const $=s=>document.querySelector(s),{esc,money}=Admin;
const PAID=b=>['confirmed','completed'].includes(b.status),LIVE=b=>['pending','confirmed'].includes(b.status);
const same=(a,b)=>a.toDateString()===b.toDateString(),tm=d=>d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
const dstr=d=>d.toLocaleDateString([], {weekday:'short',day:'numeric',month:'short'});
const LABEL={pending:'Pending',confirmed:'Confirmed',completed:'Completed',cancelled:'Cancelled',no_show:'No-show'};
const sum=a=>a.reduce((n,b)=>n+b.total_ugx,0);
let B=[],cust=0,newCust=null,dreq=0,CH=null,sel=13,timer;
// "▲ 12% vs last month": a is this period, b the one before
const delta=(a,b,txt)=>{if(!a&&!b)return '';if(!b)return `<em class="dl up">New</em> <span class="muted">${txt}</span>`;
  const p=Math.round((a-b)/b*100),c=p>0?'up':p<0?'dn':'eq';return `<em class="dl ${c}">${p>0?'▲':p<0?'▼':'•'} ${p===0?'No change':Math.abs(p)+'%'}</em> <span class="muted">${txt}</span>`};
const wa=b=>Admin.wa(b.customer_phone,'Hello '+b.customer_name.split(' ')[0]+', this is Massage by Sonia Spa about your booking '+b.ref+'.');
async function load(){
  const now=new Date(),pm=new Date(now.getFullYear(),now.getMonth()-1,1),from=new Date(Math.min(pm.getTime(),now.getTime()-28*864e5)),to=new Date(now.getTime()+14*864e5),wk=new Date(now.getTime()-7*864e5).toISOString();
  const cu=()=>sb.from('profiles').select('id',{count:'exact',head:true}).eq('role','customer').not('email','is',null);
  const [b,c,n,d]=await Promise.all([
    sb.from('bookings').select('*,services(name),therapists(name)').gte('starts_at',from.toISOString()).lte('starts_at',to.toISOString()).order('starts_at'),
    cu(),cu().gte('created_at',wk),
    sb.from('deletion_requests').select('id',{count:'exact',head:true}).eq('status','pending')]);
  if(b.error){Admin.toast('Could not load bookings');if(!B.length)$('#today').innerHTML='<div class="empty2"><b>Could not load</b>Check your connection.<br><button class="ad-out" id="retry">Try again</button></div>';return}
  B=b.data||[];cust=c.count||0;newCust=n.error?null:n.count;dreq=d.error?0:(d.count||0);render()}
function item(b,now){const s=new Date(b.starts_at),e=new Date(b.ends_at),min=Math.round((e-s)/6e4),st=b.status,cur=LIVE(b)&&s<=now&&now<e;
  const acts=st==='pending'?[['confirmed','Confirm'],['cancelled','Cancel']]:st==='confirmed'?[['completed','Complete'],['no_show','No-show'],['cancelled','Cancel']]:[];
  return `<div class="tr"><div class="tt2"><b>${tm(s)}</b><small>${min} min</small></div><div class="tc ${cur?'now':''}" data-st="${st}">
   <div class="tc-top"><div><b>${esc(b.customer_name)}</b><small>${esc(b.services?b.services.name:'Treatment')} · ${esc(b.therapists?b.therapists.name:'')}</small></div><span class="chip s-${st}">${cur?'In progress':LABEL[st]||st}</span></div>
   <small>${money(b.total_ugx)} · ${esc(b.ref)}</small>
   <div class="act">${acts.map(a=>`<button data-id="${b.id}" data-s="${a[0]}">${a[1]}</button>`).join('')}<a href="${wa(b)}" target="_blank" rel="noopener">WhatsApp</a></div></div></div>`}
function drawChart(){if(!CH)return;const {days,rev,mx,tot,prev}=CH;
  $('#chart').innerHTML=`<div class="axis">${money(mx)}</div><div class="bars">${days.map((d,i)=>`<div data-i="${i}" class="${i===13?'today':''} ${i===sel?'sel':''}" role="button" tabindex="0" aria-label="${d.toLocaleDateString()}: ${money(rev[i])}"><i style="height:${Math.max(rev[i]/mx*100,rev[i]?4:1)}%"></i><small>${d.toLocaleDateString([], {weekday:'narrow'})}</small></div>`).join('')}</div>
   <p class="cap"><b>${dstr(days[sel])}</b>: ${money(rev[sel])}</p><p class="muted">Total ${money(tot)} ${delta(tot,prev,'vs the 14 days before')}</p>`}
function render(){
  const now=new Date(),ms=new Date(now.getFullYear(),now.getMonth(),1),pm=new Date(now.getFullYear(),now.getMonth()-1,1),pmEnd=new Date(pm.getTime()+(now-ms)),day0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const today=B.filter(b=>same(new Date(b.starts_at),now)),td=today.filter(b=>b.status!=='cancelled');
  const month=B.filter(b=>new Date(b.starts_at)>=ms&&PAID(b)),soon=B.filter(b=>LIVE(b)&&new Date(b.starts_at)>now);
  const w7=soon.filter(b=>new Date(b.starts_at)<new Date(now.getTime()+7*864e5));
  const toDate=sum(month.filter(b=>new Date(b.starts_at)<=now)),lastTo=sum(B.filter(b=>PAID(b)&&new Date(b.starts_at)>=pm&&new Date(b.starts_at)<=pmEnd));
  const prev7=B.filter(b=>b.status!=='cancelled'&&new Date(b.starts_at)>=new Date(now.getTime()-7*864e5)&&new Date(b.starts_at)<now).length;
  $('#date').textContent=now.toLocaleDateString([], {weekday:'long',day:'numeric',month:'long'}).toUpperCase();
  // needs attention
  const pend=B.filter(b=>b.status==='pending'&&new Date(b.ends_at)>=day0),chips=[];
  if(pend.length)chips.push(`<span>${pend.length} to confirm</span>`);if(dreq)chips.push(`<a href="settings.html">${dreq} deletion request${dreq>1?'s':''}</a>`);
  $('#attn').innerHTML=chips.length?`<div class="attn-card"><div class="attn-top"><h2>Needs your attention</h2><div class="attn-chips">${chips.join('')}</div></div>
    ${pend.slice(0,5).map(b=>{const d=new Date(b.starts_at);return `<div class="pend"><div><b>${esc(b.customer_name)}</b><small>${dstr(d)}, ${tm(d)} · ${esc(b.services?b.services.name:'')} · ${esc(b.therapists?b.therapists.name:'')}</small></div>
      <div class="act"><button class="go" data-id="${b.id}" data-s="confirmed">Confirm</button><button data-id="${b.id}" data-s="cancelled">Decline</button><a href="${wa(b)}" target="_blank" rel="noopener">WhatsApp</a></div></div>`}).join('')}
    ${pend.length>5?`<a class="attn-more" href="bookings.html">+ ${pend.length-5} more waiting</a>`:''}</div>`
    :'<div class="attn-ok"><span aria-hidden="true">✓</span><div><b>All caught up</b><div class="muted">Nothing is waiting for you.</div></div></div>';
  // KPIs
  const doneN=td.filter(b=>b.status==='completed').length;
  $('#kpis').innerHTML=[['Today',td.length,`${doneN} done · ${td.filter(LIVE).length} to come`,''],
    ['Revenue this month',money(sum(month)),`${month.length} bookings`,delta(toDate,lastTo,'vs same days last month')],
    ['Next 7 days',w7.length,'upcoming bookings',delta(w7.length,prev7,'vs last 7 days')],
    ['Customers',cust,newCust!==null?`${newCust} new this week`:'registered accounts','']]
    .map(k=>`<div class="kpi"><small>${k[0].toUpperCase()}</small><b>${k[1]}</b><span>${k[2]}</span>${k[3]?`<span class="dn2">${k[3]}</span>`:''}</div>`).join('');
  // today's timeline with a "now" line
  $('#tsum').textContent=td.length?`${td.length} booking${td.length>1?'s':''} · ${money(sum(td.filter(PAID)))}`:'';
  const nl=`<div class="nl">NOW · ${tm(now)}</div>`;let html='',placed=false;
  today.forEach(b=>{if(!placed&&new Date(b.starts_at)>now){html+=nl;placed=true}html+=item(b,now)});if(today.length&&!placed)html+=nl;
  const nx=soon[0];
  $('#today').innerHTML=today.length?html:`<div class="empty2"><b>A quiet day</b>No bookings today.${nx?`<br>Next up: ${dstr(new Date(nx.starts_at))}, ${tm(new Date(nx.starts_at))}, ${esc(nx.customer_name)}.`:''}</div>`;
  // revenue chart: today highlighted, tap a bar for its amount
  const days=[...Array(14)].map((_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-13+i);return d});
  const on=d=>sum(B.filter(b=>PAID(b)&&same(new Date(b.starts_at),d))),rev=days.map(on);
  const prev=[...Array(14)].map((_,i)=>{const d=new Date(days[0]);d.setDate(d.getDate()-14+i);return on(d)}).reduce((a,b)=>a+b,0);
  CH={days,rev,mx:Math.max(...rev,1),tot:rev.reduce((a,b)=>a+b,0),prev};drawChart();
  $('#soon').innerHTML=soon.slice(0,6).map(b=>{const d=new Date(b.starts_at);return `<div class="li"><b>${dstr(d)}, ${tm(d)}</b><small>${esc(b.customer_name)} · ${esc(b.services?b.services.name:'')}</small></div>`}).join('')||'<div class="empty2"><b>Nothing booked yet</b>New bookings appear here.</div>';
  const g={};month.forEach(b=>{const n=b.services?b.services.name:'Treatment';g[n]=g[n]||{c:0,r:0};g[n].c++;g[n].r+=b.total_ugx});
  const top=Object.entries(g).sort((a,b)=>b[1].c-a[1].c).slice(0,5),tmx=Math.max(...top.map(x=>x[1].c),1);
  $('#top').innerHTML=top.map(([n,v])=>`<div class="hb"><div><span>${esc(n)}</span><small>${v.c} · ${money(v.r)}</small></div><i style="width:${v.c/tmx*100}%"></i></div>`).join('')||'<div class="empty2"><b>No data yet</b>Popular treatments show up as bookings come in.</div>';
  const s={};td.forEach(b=>{const n=b.therapists?b.therapists.name:'-';s[n]=s[n]||{c:0,m:0};s[n].c++;s[n].m+=(new Date(b.ends_at)-new Date(b.starts_at))/6e4});
  const smx=Math.max(...Object.values(s).map(v=>v.m),1);
  $('#staff').innerHTML=Object.entries(s).map(([n,v])=>`<div class="hb"><div><span>${esc(n)}</span><small>${v.c} booking${v.c>1?'s':''} · ${(v.m/60).toFixed(1)} h</small></div><i style="width:${v.m/smx*100}%"></i></div>`).join('')||'<div class="empty2"><b>No one booked today</b></div>'}
async function setStatus(id,st,btn){
  if((st==='cancelled'||st==='no_show')&&!confirm('Mark this booking as '+LABEL[st].toLowerCase()+'?'))return;
  if(btn)btn.disabled=true;
  const u={status:st};if(st==='cancelled')u.cancelled_at=new Date().toISOString();
  const r=await sb.from('bookings').update(u).eq('id',id);if(r.error){if(btn)btn.disabled=false;Admin.toast('Could not update the booking')}else{Admin.toast('Booking '+LABEL[st].toLowerCase());load()}}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-id]');if(b)return setStatus(b.dataset.id,b.dataset.s,b);
  if(e.target.id==='retry')return load();
  const c=e.target.closest('#chart [data-i]');if(c){sel=+c.dataset.i;drawChart()}});
document.addEventListener('keydown',e=>{const c=e.target.closest&&e.target.closest('#chart [data-i]');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();sel=+c.dataset.i;drawChart()}});
const reload=()=>{clearTimeout(timer);timer=setTimeout(load,400)};
Admin.guard().then(a=>{document.body.classList.remove('ad-hide');Admin.shell('dashboard',a.profile);
  const h=new Date().getHours();$('#hi').textContent=(h<12?'Good morning':h<18?'Good afternoon':'Good evening')+(a.profile.full_name?', '+a.profile.full_name.split(' ')[0]:'');
  load();setInterval(()=>{if(!document.hidden)load()},6e4);
  try{sb.channel('bk').on('postgres_changes',{event:'*',schema:'public',table:'bookings'},p=>{if(p.eventType==='INSERT')Admin.toast('New booking received');reload()}).subscribe(s=>$('#live').classList.toggle('on',s==='SUBSCRIBED'))}catch(e){}});
  
