const $=s=>document.querySelector(s),{esc,money}=Admin,PER=50;
const PAID=b=>['confirmed','completed'].includes(b.status),LIVE=b=>['pending','confirmed'].includes(b.status);
const LABEL={pending:'Pending',confirmed:'Confirmed',completed:'Completed',cancelled:'Cancelled',no_show:'No-show'};
const TYPES=[['all','Everyone'],['Account','Accounts'],['Guest','Guests'],['Walk-in','Walk-ins'],['regular','Regulars (3+ visits)']];
const key=p=>{const d=(p||'').replace(/\D/g,'');return d.length>=7?d.slice(-9):''};
const d0=d=>new Date(d).toLocaleDateString([], {day:'numeric',month:'short',year:'numeric'});
let C=[],ths={},F={q:'',type:'all',sort:'recent'},shown=PER,list=[];
async function all(build){let out=[],from=0;for(;;){const r=await build().range(from,from+999);if(r.error)throw r.error;out=out.concat(r.data);if(r.data.length<1000)return out;from+=1000}}
async function load(){
  try{
    const [pr,bk,th]=await Promise.all([
      all(()=>sb.from('profiles').select('id,full_name,phone,email,created_at,pressure_pref,health_notes,preferred_therapist_id').eq('role','customer').order('created_at',{ascending:false})),
      all(()=>sb.from('bookings').select('id,ref,customer_id,customer_name,customer_phone,status,starts_at,total_ugx,services(name),therapists(name)').order('starts_at',{ascending:false})),
      sb.from('therapists').select('id,name')]);
    (th.data||[]).forEach(t=>ths[t.id]=t.name);build(pr,bk);draw()
  }catch(e){Admin.toast('Could not load customers')}}
function build(pr,bk){C=[];const byId=new Map(),byPhone=new Map(),byName=new Map();
  pr.filter(p=>p.email).forEach(p=>{const c={type:'Account',name:p.full_name||p.email,email:p.email,phone:p.phone||'',since:p.created_at,pressure:p.pressure_pref,notes:p.health_notes,ther:p.preferred_therapist_id,bk:[]};C.push(c);byId.set(p.id,c);const k=key(p.phone);if(k)byPhone.set(k,c)});
  bk.forEach(b=>{const k=key(b.customer_phone),nk=(b.customer_name||'').trim().toLowerCase();let c=(b.customer_id&&byId.get(b.customer_id))||(k&&byPhone.get(k))||(!k&&byName.get(nk));
    if(!c){c={type:b.customer_id?'Guest':'Walk-in',name:b.customer_name||'Unknown',email:'',phone:b.customer_phone||'',bk:[]};C.push(c);if(k)byPhone.set(k,c);else byName.set(nk,c)}
    if(!c.phone&&b.customer_phone)c.phone=b.customer_phone;c.bk.push(b)});
  const now=Date.now();C.forEach(c=>{const past=c.bk.filter(b=>PAID(b)&&new Date(b.starts_at)<=now);
    c.visits=past.length;c.spent=past.reduce((n,b)=>n+b.total_ugx,0);c.upcoming=c.bk.filter(b=>LIVE(b)&&new Date(b.starts_at)>now).length;c.noshow=c.bk.filter(b=>b.status==='no_show').length;
    c.last=past.length?past[0].starts_at:(c.bk[0]?c.bk[0].starts_at:'');if(!c.since&&c.bk.length)c.since=c.bk[c.bk.length-1].starts_at})}
function filtered(){const q=F.q.trim().toLowerCase(),qd=q.replace(/\D/g,'');
  let l=C.filter(c=>(F.type==='all'||(F.type==='regular'?c.visits>=3:c.type===F.type))&&(!q||c.name.toLowerCase().includes(q)||(c.email||'').toLowerCase().includes(q)||(qd.length>=3&&(c.phone||'').replace(/\D/g,'').includes(qd))));
  const s={recent:(a,b)=>(b.last||'').localeCompare(a.last||''),spent:(a,b)=>b.spent-a.spent,visits:(a,b)=>b.visits-a.visits,name:(a,b)=>a.name.localeCompare(b.name)}[F.sort];return l.sort(s)}
function draw(){list=filtered();
  $('#types').innerHTML=TYPES.map(t=>`<button data-t="${t[0]}" class="${F.type===t[0]?'on':''}">${t[1]}</button>`).join('');
  $('#count').textContent=list.length+' customer'+(list.length===1?'':'s')+' · '+money(list.reduce((n,c)=>n+c.spent,0))+' total spent';
  $('#list').innerHTML=list.slice(0,shown).map((c,i)=>`<button class="br cu" data-i="${i}"><span class="av3">${esc((c.name[0]||'?').toUpperCase())}</span><span class="i"><b>${esc(c.name)}</b><small>${esc(c.phone||c.email||'No contact')} · <span class="tp">${c.type}</span></small></span><span class="r"><b>${money(c.spent)}</b><small>${c.visits} visit${c.visits===1?'':'s'}${c.last?' · '+d0(c.last):''}</small></span></button>`).join('')||'<p class="muted pad">No customers match.</p>';
  $('#more').hidden=list.length<=shown}
$('#types').onclick=e=>{const b=e.target.closest('button');if(b){F.type=b.dataset.t;shown=PER;draw()}};
$('#sort').onchange=e=>{F.sort=e.target.value;draw()};
let tq;$('#q').oninput=e=>{clearTimeout(tq);tq=setTimeout(()=>{F.q=e.target.value;shown=PER;draw()},250)};
$('#more').onclick=()=>{shown+=PER;draw()};
$('#csv').onclick=()=>{const c=v=>'"'+String(v??'').replace(/"/g,'""')+'"',h=['Name','Type','Phone','Email','Visits','Total spent UGX','Last visit','Upcoming'];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[h.map(c).join(','),...list.map(x=>[x.name,x.type,x.phone,x.email,x.visits,x.spent,x.last?x.last.slice(0,10):'',x.upcoming].map(c).join(','))].join('\n')],{type:'text/csv'}));a.download='customers.csv';a.click()};
$('#list').onclick=e=>{const b=e.target.closest('.cu');if(b)detail(list[+b.dataset.i])};
function detail(c){
  $('#dlg').innerHTML=`<div class="dh2"><div><p class="ad-eyebrow">${c.type.toUpperCase()}</p><h2>${esc(c.name)}</h2></div><button class="x" data-x>&times;</button></div>
  <p class="info">${c.phone?'Phone: <b>'+esc(c.phone)+'</b><br>':''}${c.email?'Email: <b>'+esc(c.email)+'</b><br>':''}${c.since?'Customer since: '+d0(c.since):''}</p>
  <div class="stats3"><div><b>${c.visits}</b><small>VISITS</small></div><div><b>${money(c.spent)}</b><small>TOTAL SPENT</small></div><div><b>${c.upcoming}</b><small>UPCOMING</small></div></div>
  ${c.type==='Account'?`<p class="info">Pressure: <b>${esc(c.pressure||'Medium')}</b>${c.ther&&ths[c.ther]?'<br>Preferred therapist: <b>'+esc(ths[c.ther])+'</b>':''}</p>`:''}
  ${c.notes?`<div class="note"><small>HEALTH NOTES AND ALLERGIES</small>${esc(c.notes)}</div>`:''}
  ${c.noshow?`<p class="info">No-shows: <b>${c.noshow}</b></p>`:''}
  <div class="dact">${c.phone?`<a class="ad-out" target="_blank" rel="noopener" href="${Admin.wa(c.phone,'Hello '+c.name.split(' ')[0]+', this is Massage by Sonia Spa.')}">WhatsApp</a><a class="ad-out" href="tel:${esc(c.phone)}">Call</a>`:''}${c.email?`<a class="ad-out" href="mailto:${esc(c.email)}">Email</a>`:''}</div>
  <h3 class="dh">Booking history</h3>${c.bk.map(b=>`<div class="li hist"><div><b>${d0(b.starts_at)}, ${new Date(b.starts_at).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}</b><small>${esc(b.services?b.services.name:'')} · ${esc(b.therapists?b.therapists.name:'')} · ${esc(b.ref)}</small></div><div class="hr2"><span class="chip s-${b.status}">${LABEL[b.status]}</span><small>${money(b.total_ugx)}</small></div></div>`).join('')||'<p class="muted">No bookings yet.</p>'}
  <div class="dact"><button class="ad-out" data-x>Close</button></div>`;
  $('#dlg').showModal();$('#dlg').scrollTop=0}
$('#dlg').onclick=e=>{if(e.target.closest('[data-x]')||e.target===$('#dlg'))$('#dlg').close()};
Admin.guard().then(a=>{document.body.classList.remove('ad-hide');Admin.shell('customers',a.profile);load();setInterval(load,12e4)});
