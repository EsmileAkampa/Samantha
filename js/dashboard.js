const $=s=>document.querySelector(s),{esc,money}=Admin;
const PAID=b=>['confirmed','completed'].includes(b.status),LIVE=b=>['pending','confirmed'].includes(b.status);
const same=(a,b)=>a.toDateString()===b.toDateString(),tm=d=>d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
const LABEL={pending:'Pending',confirmed:'Confirmed',completed:'Completed',cancelled:'Cancelled',no_show:'No-show'};
let B=[],cust=0;
async function load(){
  const now=new Date(),ms=new Date(now.getFullYear(),now.getMonth(),1),from=new Date(Math.min(ms.getTime(),now.getTime()-14*864e5)),to=new Date(now.getTime()+14*864e5);
  const [b,c]=await Promise.all([
    sb.from('bookings').select('*,services(name),therapists(name)').gte('starts_at',from.toISOString()).lte('starts_at',to.toISOString()).order('starts_at'),
    sb.from('profiles').select('id',{count:'exact',head:true}).eq('role','customer').not('email','is',null)]);
  if(b.error){Admin.toast('Could not load bookings');return}
  B=b.data||[];cust=c.count||0;render()}
function row(b){const s=new Date(b.starts_at),e=new Date(b.ends_at),min=Math.round((e-s)/6e4),st=b.status;
  const acts=st==='pending'?[['confirmed','Confirm'],['cancelled','Cancel']]:st==='confirmed'?[['completed','Complete'],['no_show','No-show'],['cancelled','Cancel']]:[];
  return `<div class="bk ${st==='cancelled'?'dim':''}"><div class="t"><b>${tm(s)}</b><small>${min} min</small></div>
   <div class="i"><b>${esc(b.customer_name)}</b><small>${esc(b.services?b.services.name:'Treatment')} · ${esc(b.therapists?b.therapists.name:'')}</small><small>${Admin.money(b.total_ugx)} · ${esc(b.ref)}</small></div>
   <span class="chip s-${st}">${LABEL[st]||st}</span>
   <div class="act">${acts.map(a=>`<button data-id="${b.id}" data-s="${a[0]}">${a[1]}</button>`).join('')}<a href="${Admin.wa(b.customer_phone,'Hello '+b.customer_name.split(' ')[0]+', this is Massage by Sonia Spa about your booking '+b.ref+'.')}" target="_blank" rel="noopener">WhatsApp</a></div></div>`}
function render(){
  const now=new Date(),ms=new Date(now.getFullYear(),now.getMonth(),1),today=B.filter(b=>same(new Date(b.starts_at),now));
  const month=B.filter(b=>new Date(b.starts_at)>=ms&&PAID(b)),soon=B.filter(b=>LIVE(b)&&new Date(b.starts_at)>now);
  const w7=soon.filter(b=>new Date(b.starts_at)<new Date(now.getTime()+7*864e5));
  $('#date').textContent=now.toLocaleDateString([], {weekday:'long',day:'numeric',month:'long'}).toUpperCase();
  const td=today.filter(b=>b.status!=='cancelled');
  $('#kpis').innerHTML=[['Today',td.length,`${td.filter(b=>b.status==='completed').length} done · ${td.filter(LIVE).length} to come`],['Revenue this month',money(month.reduce((n,b)=>n+b.total_ugx,0)),`${month.length} bookings`],['Next 7 days',w7.length,'upcoming bookings'],['Customers',cust,'registered accounts']]
    .map(k=>`<div class="kpi"><small>${k[0].toUpperCase()}</small><b>${k[1]}</b><span>${k[2]}</span></div>`).join('');
  $('#today').innerHTML=today.length?today.map(row).join(''):'<p class="muted">No bookings today.</p>';
  // 14-day revenue bars
  const days=[...Array(14)].map((_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-13+i);return d});
  const rev=days.map(d=>B.filter(b=>PAID(b)&&same(new Date(b.starts_at),d)).reduce((n,b)=>n+b.total_ugx,0)),mx=Math.max(...rev,1);
  $('#chart').innerHTML=`<div class="bars">${days.map((d,i)=>`<div title="${d.toLocaleDateString()}: ${money(rev[i])}"><i style="height:${Math.max(rev[i]/mx*100,rev[i]?4:1)}%"></i><small>${d.toLocaleDateString([], {weekday:'narrow'})}</small></div>`).join('')}</div><p class="muted">Total ${money(rev.reduce((a,b)=>a+b,0))}</p>`;
  $('#soon').innerHTML=soon.slice(0,6).map(b=>{const d=new Date(b.starts_at);return `<div class="li"><b>${d.toLocaleDateString([], {weekday:'short',day:'numeric',month:'short'})}, ${tm(d)}</b><small>${esc(b.customer_name)} · ${esc(b.services?b.services.name:'')}</small></div>`}).join('')||'<p class="muted">Nothing booked yet.</p>';
  const g={};month.forEach(b=>{const n=b.services?b.services.name:'Treatment';g[n]=g[n]||{c:0,r:0};g[n].c++;g[n].r+=b.total_ugx});
  const top=Object.entries(g).sort((a,b)=>b[1].c-a[1].c).slice(0,5),tmx=Math.max(...top.map(x=>x[1].c),1);
  $('#top').innerHTML=top.map(([n,v])=>`<div class="hb"><div><span>${esc(n)}</span><small>${v.c} · ${money(v.r)}</small></div><i style="width:${v.c/tmx*100}%"></i></div>`).join('')||'<p class="muted">No data yet this month.</p>';
  const s={};td.forEach(b=>{const n=b.therapists?b.therapists.name:'-';s[n]=s[n]||{c:0,m:0};s[n].c++;s[n].m+=(new Date(b.ends_at)-new Date(b.starts_at))/6e4});
  $('#staff').innerHTML=Object.entries(s).map(([n,v])=>`<div class="li"><b>${esc(n)}</b><small>${v.c} booking${v.c>1?'s':''} · ${(v.m/60).toFixed(1)} hours</small></div>`).join('')||'<p class="muted">No one booked today.</p>'}
async function setStatus(id,st){
  if((st==='cancelled'||st==='no_show')&&!confirm('Mark this booking as '+LABEL[st].toLowerCase()+'?'))return;
  const u={status:st};if(st==='cancelled')u.cancelled_at=new Date().toISOString();
  const r=await sb.from('bookings').update(u).eq('id',id);if(r.error)Admin.toast('Could not update the booking');else{Admin.toast('Booking '+LABEL[st].toLowerCase());load()}}
$('#today').onclick=e=>{const b=e.target.closest('button[data-id]');if(b)setStatus(b.dataset.id,b.dataset.s)};
Admin.guard().then(a=>{document.body.classList.remove('ad-hide');Admin.shell('dashboard',a.profile);
  const h=new Date().getHours();$('#hi').textContent=(h<12?'Good morning':h<18?'Good afternoon':'Good evening')+(a.profile.full_name?', '+a.profile.full_name.split(' ')[0]:'');
  load();setInterval(load,6e4);
  try{sb.channel('bk').on('postgres_changes',{event:'*',schema:'public',table:'bookings'},()=>load()).subscribe()}catch(e){}});
