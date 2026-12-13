const $=s=>document.querySelector(s),{esc,money}=Admin,PER=40;
const LABEL={pending:'Pending',confirmed:'Confirmed',completed:'Completed',cancelled:'Cancelled',no_show:'No-show'};
const RANGES=[['upcoming','Upcoming'],['today','Today'],['tomorrow','Tomorrow'],['week','This week'],['month','This month'],['past','Past'],['all','All']];
const tm=d=>d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}),ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),hm=d=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
let F={range:'upcoming',day:'',status:'',th:'',sv:'',q:''},page=1,rows=[],total=0,svs=[],ths=[],cur=null;
function span(){const n=new Date(),sod=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x},add=(d,k)=>new Date(d.getTime()+k*864e5);
  if(F.day){const a=new Date(F.day+'T00:00');return[a,add(a,1)]}
  if(F.range==='today')return[sod(n),add(sod(n),1)];if(F.range==='tomorrow')return[add(sod(n),1),add(sod(n),2)];
  if(F.range==='week'){const s=sod(n);s.setDate(s.getDate()-((s.getDay()+6)%7));return[s,add(s,7)]}
  if(F.range==='month')return[new Date(n.getFullYear(),n.getMonth(),1),new Date(n.getFullYear(),n.getMonth()+1,1)];
  if(F.range==='upcoming')return[n,null];if(F.range==='past')return[null,n];return[null,null]}
async function load(){
  const [a,b]=span();let q=sb.from('bookings').select('*,services(name,duration_mins),therapists(name)',{count:'exact'});
  if(a)q=q.gte('starts_at',a.toISOString());if(b)q=q.lt('starts_at',b.toISOString());
  if(F.status)q=q.eq('status',F.status);if(F.th)q=q.eq('therapist_id',F.th);if(F.sv)q=q.eq('service_id',F.sv);
  const t=F.q.replace(/[,()%*]/g,' ').trim();if(t)q=q.or(`customer_name.ilike.%${t}%,customer_phone.ilike.%${t}%,ref.ilike.%${t}%`);
  const desc=!F.day&&(F.range==='past'||F.range==='all');
  const r=await q.order('starts_at',{ascending:!desc}).range(0,page*PER-1);
  if(r.error){Admin.toast('Could not load bookings');return}
  rows=r.data||[];total=r.count||0;draw()}
function dayLabel(d){const n=new Date(),t=x=>x.toDateString();if(t(d)===t(n))return 'Today';const y=new Date(n.getTime()+864e5);if(t(d)===t(y))return 'Tomorrow';return d.toLocaleDateString([], {weekday:'long',day:'numeric',month:'long',year:d.getFullYear()!==n.getFullYear()?'numeric':undefined})}
function draw(){
  $('#count').textContent=total+' booking'+(total===1?'':'s')+(rows.length<total?' (showing '+rows.length+')':'');
  let last='';$('#list').innerHTML=rows.map(b=>{const s=new Date(b.starts_at),k=s.toDateString();let h='';if(k!==last){last=k;h=`<h3 class="dh">${dayLabel(s)}</h3>`}
    return h+`<button class="br ${b.status==='cancelled'?'dim':''}" data-id="${b.id}"><span class="t"><b>${tm(s)}</b><small>${Math.round((new Date(b.ends_at)-s)/6e4)} min</small></span><span class="i"><b>${esc(b.customer_name)}</b><small>${esc(b.services?b.services.name:'')} · ${esc(b.therapists?b.therapists.name:'')}</small></span><span class="r"><span class="chip s-${b.status}">${LABEL[b.status]}</span><small>${money(b.total_ugx)}</small></span></button>`}).join('')||'<p class="muted pad">No bookings match these filters.</p>';
  $('#more').hidden=rows.length>=total}
function chips(){$('#range').innerHTML=RANGES.map(r=>`<button data-r="${r[0]}" class="${!F.day&&F.range===r[0]?'on':''}">${r[1]}</button>`).join('');
  $('#stat').innerHTML=[['','All statuses'],...Object.entries(LABEL)].map(s=>`<button data-s="${s[0]}" class="${F.status===s[0]?'on':''}">${s[1]}</button>`).join('')}
function refresh(){page=1;chips();load()}
$('#range').onclick=e=>{const b=e.target.closest('button');if(b){F.range=b.dataset.r;F.day='';$('#day').value='';refresh()}};
$('#stat').onclick=e=>{const b=e.target.closest('button');if(b){F.status=b.dataset.s;refresh()}};
$('#day').onchange=e=>{F.day=e.target.value;refresh()};$('#th').onchange=e=>{F.th=e.target.value;refresh()};$('#sv').onchange=e=>{F.sv=e.target.value;refresh()};
let tq;$('#q').oninput=e=>{clearTimeout(tq);tq=setTimeout(()=>{F.q=e.target.value;refresh()},350)};
$('#more').onclick=()=>{page++;load()};
$('#csv').onclick=()=>{const c=v=>'"'+String(v??'').replace(/"/g,'""')+'"',h=['Code','Date','Time','Customer','Phone','Treatment','Therapist','Status','Total UGX'];
  const l=rows.map(b=>{const s=new Date(b.starts_at);return[b.ref,ymd(s),hm(s),b.customer_name,b.customer_phone,b.services?b.services.name:'',b.therapists?b.therapists.name:'',LABEL[b.status],b.total_ugx].map(c).join(',')});
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[h.map(c).join(','),...l].join('\n')],{type:'text/csv'}));a.download='bookings.csv';a.click()};
// ---- detail / edit
const opt=(a,sel,f)=>a.map(x=>`<option value="${x.id}" ${x.id==sel?'selected':''}>${esc(f(x))}</option>`).join('');
$('#list').onclick=e=>{const b=e.target.closest('.br');if(!b)return;cur=rows.find(r=>r.id===b.dataset.id);if(cur)detail()};
function detail(){const b=cur,s=new Date(b.starts_at);
  $('#dlg').innerHTML=`<div class="dh2"><div><p class="ad-eyebrow">${esc(b.ref)}</p><h2>${esc(b.customer_name)}</h2></div><button class="x" data-x>&times;</button></div>
  <p class="muted">${esc(b.services?b.services.name:'')} · ${money(b.total_ugx)}${b.promo_code?' · code '+esc(b.promo_code):''}</p>
  <div class="sg">${Object.entries(LABEL).map(([k,v])=>`<button data-st="${k}" class="${b.status===k?'on s-'+k:''}">${v}</button>`).join('')}</div>
  <div class="two"><label class="ad-f"><span>DATE</span><input type="date" id="e-d" value="${ymd(s)}"></label><label class="ad-f"><span>TIME</span><input type="time" id="e-t" value="${hm(s)}"></label></div>
  <label class="ad-f"><span>THERAPIST</span><select class="fi" id="e-th">${opt(ths,b.therapist_id,x=>x.name)}</select></label>
  <p class="info">Phone: <b>${esc(b.customer_phone||'none')}</b><br>Pressure: ${esc(b.pressure||'Medium')}${b.notes?'<br>Notes: '+esc(b.notes):''}<br>Booked: ${new Date(b.created_at).toLocaleString([], {dateStyle:'medium',timeStyle:'short'})}</p>
  <div class="ad-msg" id="dm"></div>
  <div class="dact"><button class="ad-btn sm" id="save">Save changes</button><a class="ad-out" target="_blank" rel="noopener" href="${Admin.wa(b.customer_phone,'Hello '+b.customer_name.split(' ')[0]+', this is Massage by Sonia Spa about your booking '+b.ref+'.')}">WhatsApp</a>${b.customer_phone?`<a class="ad-out" href="tel:${esc(b.customer_phone)}">Call</a>`:''}<button class="ad-out" data-x>Close</button></div>`;
  $('#dlg').showModal()}
$('#dlg').onclick=async e=>{
  if(e.target.closest('[data-x]')||e.target===$('#dlg'))return $('#dlg').close();
  const st=e.target.closest('[data-st]');if(st&&cur){const v=st.dataset.st;if((v==='cancelled'||v==='no_show')&&!confirm('Mark this booking as '+LABEL[v].toLowerCase()+'?'))return;
    const u={status:v,cancelled_at:v==='cancelled'?new Date().toISOString():null},r=await sb.from('bookings').update(u).eq('id',cur.id);
    if(r.error)return $('#dm').textContent='Could not update the status.';Admin.toast('Marked '+LABEL[v].toLowerCase());$('#dlg').close();return load()}
  if(e.target.id==='save'&&cur){const d=$('#e-d').value,t=$('#e-t').value;if(!d||!t)return $('#dm').textContent='Choose a date and time.';
    const s=new Date(d+'T'+t),dur=new Date(cur.ends_at)-new Date(cur.starts_at);
    const r=await sb.from('bookings').update({starts_at:s.toISOString(),ends_at:new Date(s.getTime()+dur).toISOString(),therapist_id:+$('#e-th').value}).eq('id',cur.id);
    if(r.error)return $('#dm').textContent=r.error.code==='23P01'?'That therapist already has a booking at that time.':'Could not save the changes.';
    Admin.toast('Booking updated');$('#dlg').close();load()}};
// ---- new booking (phone or walk-in)
$('#add').onclick=()=>{const d=new Date();
  $('#dlg').innerHTML=`<div class="dh2"><div><p class="ad-eyebrow">PHONE OR WALK-IN</p><h2>New booking</h2></div><button class="x" data-x>&times;</button></div>
  <label class="ad-f"><span>CUSTOMER NAME</span><input id="n-n"></label><label class="ad-f"><span>PHONE OR WHATSAPP</span><input id="n-p" type="tel"></label>
  <label class="ad-f"><span>TREATMENT</span><select class="fi" id="n-s">${opt(svs,'',x=>x.name+' ('+x.duration_mins+' min)')}</select></label>
  <label class="ad-f"><span>THERAPIST</span><select class="fi" id="n-th">${opt(ths,'',x=>x.name)}</select></label>
  <div class="two"><label class="ad-f"><span>DATE</span><input type="date" id="n-d" value="${ymd(d)}"></label><label class="ad-f"><span>TIME</span><input type="time" id="n-t" step="900" value="10:00"></label></div>
  <label class="ad-f"><span>PRICE (UGX)</span><input id="n-pr" type="number" min="0"></label><label class="ad-f"><span>NOTES</span><input id="n-no"></label>
  <div class="ad-msg" id="dm"></div><div class="dact"><button class="ad-btn sm" id="create">Create booking</button><button class="ad-out" data-x>Cancel</button></div>`;
  const price=()=>{const s=svs.find(x=>x.id==$('#n-s').value);$('#n-pr').value=s?s.price_ugx:''};price();$('#n-s').onchange=price;
  $('#create').onclick=async()=>{const s=svs.find(x=>x.id==$('#n-s').value),n=$('#n-n').value.trim(),dd=$('#n-d').value,tt=$('#n-t').value,m=$('#dm');
    if(!n)return m.textContent='Enter the customer name.';if(!dd||!tt)return m.textContent='Choose a date and time.';
    const st=new Date(dd+'T'+tt),en=new Date(st.getTime()+s.duration_mins*6e4);$('#create').disabled=true;
    const r=await sb.from('bookings').insert({ref:'SON-'+Math.random().toString(36).slice(2,7).toUpperCase(),customer_id:null,service_id:s.id,therapist_id:+$('#n-th').value,starts_at:st.toISOString(),ends_at:en.toISOString(),status:'confirmed',customer_name:n,customer_phone:$('#n-p').value.trim(),notes:$('#n-no').value.trim()||null,total_ugx:+$('#n-pr').value||0});
    $('#create').disabled=false;
    if(r.error)return m.textContent=r.error.code==='23P01'?'That therapist already has a booking at that time.':r.error.code==='42501'?'Permission missing. Run supabase/admin-bookings.sql in Supabase first.':'Could not create the booking.';
    Admin.toast('Booking created');$('#dlg').close();refresh()};
  $('#dlg').showModal()};
Admin.guard().then(async a=>{document.body.classList.remove('ad-hide');Admin.shell('bookings',a.profile);
  const [s,t]=await Promise.all([sb.from('services').select('id,name,duration_mins,price_ugx').order('sort_order'),sb.from('therapists').select('id,name').order('sort_order')]);
  svs=s.data||[];ths=t.data||[];
  $('#th').innerHTML='<option value="">All therapists</option>'+opt(ths,'',x=>x.name);$('#sv').innerHTML='<option value="">All treatments</option>'+opt(svs,'',x=>x.name);
  refresh();setInterval(load,6e4);
  try{sb.channel('bk2').on('postgres_changes',{event:'*',schema:'public',table:'bookings'},()=>load()).subscribe()}catch(e){}});
