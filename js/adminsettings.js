const $=s=>document.querySelector(s),{esc}=Admin;
const DAYS=[[1,'Monday'],[2,'Tuesday'],[3,'Wednesday'],[4,'Thursday'],[5,'Friday'],[6,'Saturday'],[0,'Sunday']];
let H={},P=[],biz={},editing=null;
const t5=t=>(t||'').slice(0,5);
async function load(){
  const [h,b,p]=await Promise.all([sb.from('business_hours').select('*'),sb.from('settings').select('value').eq('key','business').maybeSingle(),sb.from('promo_codes').select('*').order('code')]);
  loadReq();H={};(h.data||[]).forEach(r=>H[r.day_of_week]=r);P=p.data||[];biz=(b.data&&b.data.value)||{};fill()}
function fill(){
  $('#b-name').value=biz.name||'';$('#b-phone').value=biz.phone||'';$('#b-wa').value=biz.whatsapp||'';$('#b-addr').value=biz.address||'';$('#b-maps').value=biz.maps||'';
  $('#hrs').innerHTML=DAYS.map(([d,n])=>{const r=H[d]||{open_time:'10:00',close_time:'21:00',is_closed:false};
    return `<div class="hr" data-d="${d}"><label class="chk"><input type="checkbox" class="op" ${r.is_closed?'':'checked'}> <b>${n}</b></label><div class="tt"><input type="time" class="fi o" value="${t5(r.open_time)}"><span>to</span><input type="time" class="fi c" value="${t5(r.close_time)}"></div></div>`}).join('');
  drawPromos()}
function drawPromos(){const now=Date.now();
  $('#promos').innerHTML=P.map(p=>{const exp=p.valid_until&&new Date(p.valid_until)<now,full=p.max_uses!=null&&p.uses>=p.max_uses;
    return `<div class="orow pr2" data-c="${esc(p.code)}"><div><b>${esc(p.code)}</b> · ${p.percent_off}% off<small>${p.uses} used${p.max_uses!=null?' of '+p.max_uses:''}${p.valid_until?' · until '+new Date(p.valid_until).toLocaleDateString([], {day:'numeric',month:'short',year:'numeric'}):''}</small></div>
    <span class="chip ${p.is_active&&!exp&&!full?'s-confirmed':'s-completed'}">${!p.is_active?'Off':exp?'Expired':full?'Used up':'Active'}</span><div class="tact"><button data-a="edit">Edit</button><button data-a="tog">${p.is_active?'Turn off':'Turn on'}</button><button class="del" data-a="del">Delete</button></div></div>`}).join('')||'<p class="muted">No offer codes yet.</p>'}
// ---- business details
$('#s-b').onclick=async()=>{const m=$('#m-b'),wa=$('#b-wa').value.replace(/\D/g,'');if(!$('#b-name').value.trim())return m.textContent='Enter the business name.';if(wa&&wa.length<9)return m.textContent='The WhatsApp number needs the country code, for example 256789675476.';
  const v={...biz,name:$('#b-name').value.trim(),phone:$('#b-phone').value.trim(),whatsapp:wa,address:$('#b-addr').value.trim(),maps:$('#b-maps').value.trim(),timezone:biz.timezone||'Africa/Kampala'};
  const r=await sb.from('settings').upsert({key:'business',value:v});m.className='ad-msg'+(r.error?'':' ok');m.textContent=r.error?'Could not save. Please try again.':'Saved.';if(!r.error){biz=v;Admin.toast('Details saved')}};
// ---- hours
$('#hrs').onchange=e=>{if(e.target.classList.contains('op'))e.target.closest('.hr').classList.toggle('shut',!e.target.checked)};
$('#copy').onclick=()=>{const m=document.querySelector('[data-d="1"]'),o=m.querySelector('.o').value,c=m.querySelector('.c').value,on=m.querySelector('.op').checked;document.querySelectorAll('.hr').forEach(r=>{r.querySelector('.o').value=o;r.querySelector('.c').value=c;r.querySelector('.op').checked=on})};
$('#s-h').onclick=async()=>{const m=$('#m-h'),rows=[];
  for(const r of document.querySelectorAll('.hr')){const open=r.querySelector('.op').checked,o=r.querySelector('.o').value,c=r.querySelector('.c').value;
    if(open&&(!o||!c||c<=o))return m.textContent='Closing time must be after opening time ('+r.querySelector('b').textContent+').';
    rows.push({day_of_week:+r.dataset.d,open_time:o||'10:00',close_time:c||'21:00',is_closed:!open})}
  const x=await sb.from('business_hours').upsert(rows);m.className='ad-msg'+(x.error?'':' ok');m.textContent=x.error?'Could not save the hours.':'Saved. Customers see the new hours straight away.';if(!x.error)Admin.toast('Hours saved')};
// ---- deletion requests
let R=[];
async function loadReq(){const r=await sb.from('deletion_requests').select('*').order('created_at',{ascending:false}).limit(50);R=r.data||[];drawReq()}
function drawReq(){$('#reqs').innerHTML=R.map(q=>`<div class="orow pr2" data-id="${q.id}"><div><b>${esc(q.name||'No name')}</b><small>${esc(q.email||'')}${q.email&&q.phone?' · ':''}${esc(q.phone||'')}</small><small>${new Date(q.created_at).toLocaleDateString([], {day:'numeric',month:'short',year:'numeric'})}${q.note?' · '+esc(q.note):''}</small></div>
  <span class="chip ${q.status==='pending'?'s-pending':q.status==='done'?'s-confirmed':'s-completed'}">${q.status==='pending'?'Waiting':q.status==='done'?'Done':'Rejected'}</span>
  ${q.status==='pending'?'<div class="tact"><button data-q="erase">Delete data</button><button data-q="done">Mark done</button><button data-q="rej">Reject</button></div>':''}</div>`).join('')||'<p class="muted">No requests.</p>'}
$('#reqs').onclick=async e=>{const b=e.target.closest('button[data-q]');if(!b)return;const q=R.find(x=>x.id==b.closest('.pr2').dataset.id),a=b.dataset.q;
  if(a==='erase'){if(!confirm('Delete the data for '+(q.name||q.email||q.phone)+'? This cannot be undone.'))return;
    const r=await sb.rpc('admin_erase_by_contact',{p_email:q.email||'',p_phone:q.phone||''});if(r.error)return Admin.toast('Could not delete. Is account-deletion.sql installed?');Admin.toast('Data deleted')}
  await sb.from('deletion_requests').update({status:a==='rej'?'rejected':'done',handled_at:new Date().toISOString()}).eq('id',q.id);loadReq()};
// ---- offer codes
const promoForm=p=>{editing=p;$('#dlg').innerHTML=`<div class="dh2"><div><p class="ad-eyebrow">${p?'EDIT':'NEW'}</p><h2>${p?'Edit offer code':'New offer code'}</h2></div><button class="x" data-x>&times;</button></div>
  <label class="ad-f"><span>CODE</span><input id="p-code" value="${p?esc(p.code):''}" ${p?'disabled':''} placeholder="WELCOME15" style="text-transform:uppercase"></label>
  <div class="two"><label class="ad-f"><span>PERCENT OFF</span><input id="p-pct" type="number" min="1" max="100" value="${p?p.percent_off:10}"></label><label class="ad-f"><span>MAX USES (OPTIONAL)</span><input id="p-max" type="number" min="1" value="${p&&p.max_uses!=null?p.max_uses:''}"></label></div>
  <label class="ad-f"><span>LAST DAY (OPTIONAL)</span><input id="p-until" type="date" value="${p&&p.valid_until?new Date(p.valid_until).toISOString().slice(0,10):''}"></label>
  <label class="chk"><input type="checkbox" id="p-act" ${!p||p.is_active?'checked':''}> Active</label>
  <div class="ad-msg" id="dm"></div><div class="dact"><button class="ad-btn sm" id="p-save">Save code</button><button class="ad-out" data-x>Cancel</button></div>`;$('#dlg').showModal()};
$('#p-add').onclick=()=>promoForm(null);
$('#promos').onclick=async e=>{const b=e.target.closest('button[data-a]');if(!b)return;const c=b.closest('.pr2').dataset.c,p=P.find(x=>x.code===c);
  if(b.dataset.a==='edit')return promoForm(p);
  if(b.dataset.a==='tog'){const r=await sb.from('promo_codes').update({is_active:!p.is_active}).eq('code',c);return r.error?Admin.toast('Could not update'):load()}
  if(b.dataset.a==='del'){if(!confirm('Delete the code '+c+'?'))return;const r=await sb.from('promo_codes').delete().eq('code',c);
    return r.error?Admin.toast(r.error.code==='23503'?'This code was used in bookings, so turn it off instead.':'Could not delete'):(Admin.toast('Code deleted'),load())}};
$('#dlg').onclick=async e=>{if(e.target.closest('[data-x]')||e.target===$('#dlg'))return $('#dlg').close();if(e.target.id!=='p-save')return;
  const m=$('#dm'),code=(editing?editing.code:$('#p-code').value.trim().toUpperCase()),pct=+$('#p-pct').value;
  if(!/^[A-Z0-9_-]{3,20}$/.test(code))return m.textContent='Use 3 to 20 letters or numbers for the code.';if(!(pct>=1&&pct<=100))return m.textContent='Percent must be between 1 and 100.';
  if(!editing&&P.some(x=>x.code===code))return m.textContent='That code already exists.';
  const u=$('#p-until').value,v={code,percent_off:Math.round(pct),max_uses:$('#p-max').value?+$('#p-max').value:null,valid_until:u?new Date(u+'T23:59:59').toISOString():null,is_active:$('#p-act').checked};
  const r=editing?await sb.from('promo_codes').update(v).eq('code',code):await sb.from('promo_codes').insert(v);
  if(r.error)return m.textContent='Could not save the code.';$('#dlg').close();Admin.toast('Code saved');load()};
Admin.guard().then(a=>{document.body.classList.remove('ad-hide');Admin.shell('settings',a.profile);load()});
