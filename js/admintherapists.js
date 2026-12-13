const $=s=>document.querySelector(s),{esc}=Admin;
let T=[],SV=[],OFF=[],E=null;
const src=t=>t.photo_url?(t.photo_url.startsWith('http')?t.photo_url:'../../'+t.photo_url):'../../assets/images/therapist'+t.id+'.jpg';
const fmt=d=>new Date(d).toLocaleString([], {weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const dfmt=d=>new Date(d).toLocaleDateString([], {weekday:'short',day:'numeric',month:'short'});
async function load(){
  const [t,s,o]=await Promise.all([sb.from('therapists').select('*,therapist_services(service_id)').order('sort_order'),sb.from('services').select('id,name').order('sort_order'),
    sb.from('therapist_time_off').select('*').gt('ends_at',new Date().toISOString()).order('starts_at')]);
  if(t.error){Admin.toast('Could not load therapists');return}
  T=t.data||[];SV=s.data||[];OFF=o.data||[];draw();if(E&&E.id&&$('#dlg').open)offList()}
function draw(){const now=Date.now();$('#count').textContent=T.length+' therapist'+(T.length===1?'':'s');
  $('#list').innerHTML=T.map((t,i)=>{const off=OFF.some(o=>o.therapist_id===t.id&&new Date(o.starts_at)<=now&&new Date(o.ends_at)>now),n=(t.therapist_services||[]).length;
   return `<article class="tcard ${t.is_active?'':'off'}" data-id="${t.id}"><div class="tph ptph"><span class="ini">${esc(t.name[0]||'')}</span><img src="${esc(src(t))}" alt="" onerror="this.remove()"><span class="chip ${!t.is_active?'s-completed':off?'s-pending':'s-confirmed'}">${!t.is_active?'Hidden':off?'Off now':'Available'}</span></div>
   <div class="tb2"><h3>${esc(t.name)}</h3><p>${esc(t.specialty||'')}</p><p class="m">${n} treatment${n===1?'':'s'}</p>
   <div class="tact"><button data-a="edit">Edit</button><button data-a="tog">${t.is_active?'Hide':'Show'}</button><button data-a="up" ${i?'':'disabled'} aria-label="Move up">&uarr;</button><button data-a="down" ${i<T.length-1?'':'disabled'} aria-label="Move down">&darr;</button><button class="del" data-a="del">Delete</button></div></div></article>`}).join('')||'<p class="muted">No therapists yet.</p>'}
$('#list').onclick=async e=>{const b=e.target.closest('button[data-a]');if(!b)return;const id=+b.closest('.tcard').dataset.id,i=T.findIndex(x=>x.id===id),t=T[i],a=b.dataset.a;
  if(a==='edit')return edit(t);
  if(a==='tog'){const r=await sb.from('therapists').update({is_active:!t.is_active}).eq('id',id);return r.error?Admin.toast('Could not update'):(Admin.toast(t.is_active?'Hidden from customers':'Now visible'),load())}
  if(a==='up'||a==='down'){const o=T[i+(a==='up'?-1:1)];if(!o)return;const n=t.sort_order===o.sort_order?[t.sort_order+1,t.sort_order]:[o.sort_order,t.sort_order];
    await Promise.all([sb.from('therapists').update({sort_order:n[0]}).eq('id',t.id),sb.from('therapists').update({sort_order:n[1]}).eq('id',o.id)]);return load()}
  if(a==='del'){if(!confirm('Delete '+t.name+' for good?'))return;const r=await sb.from('therapists').delete().eq('id',id);
    if(r.error)return Admin.toast(r.error.code==='23503'?t.name+' has bookings, so cannot be deleted. Use Hide instead.':'Could not delete');
    const p=Admin.storagePath(t.photo_url);if(p)sb.storage.from('treatments').remove([p]);Admin.toast('Therapist deleted');load()}};
$('#add').onclick=()=>edit(null);
// ---- editor
function edit(t){E={id:t?t.id:null,photo:t?t.photo_url||'':'',orig:t?t.photo_url||'':'',sv:new Set(t?(t.therapist_services||[]).map(x=>x.service_id):SV.map(s=>s.id))};
  const v=t||{name:'',specialty:'',bio:'',is_active:true},d=new Date().toISOString().slice(0,10);
  $('#dlg').innerHTML=`<div class="dh2"><div><p class="ad-eyebrow">${t?'EDIT':'NEW'}</p><h2>${t?'Edit therapist':'New therapist'}</h2></div><button class="x" data-x>&times;</button></div>
  <div class="ad-f"><span>PHOTO</span><div id="ph"></div></div>
  <label class="ad-f"><span>NAME</span><input id="f-name" value="${esc(v.name)}"></label>
  <label class="ad-f"><span>SPECIALTY</span><input id="f-spec" value="${esc(v.specialty||'')}" placeholder="Deep tissue"></label>
  <label class="ad-f"><span>ABOUT</span><textarea class="fi" id="f-bio" rows="3">${esc(v.bio||'')}</textarea></label>
  <div class="ad-f"><span>TREATMENTS THEY PERFORM</span><div class="svl">${SV.map(s=>`<label class="chk"><input type="checkbox" data-sv="${s.id}" ${E.sv.has(s.id)?'checked':''}> ${esc(s.name)}</label>`).join('')}</div></div>
  <label class="chk"><input type="checkbox" id="f-act" ${v.is_active?'checked':''}> Visible to customers</label>
  <div class="ad-msg" id="dm"></div><div class="dact"><button class="ad-btn sm" id="save">Save therapist</button><button class="ad-out" data-x>Close</button></div>
  <div class="offbox"><h3>Days off and breaks</h3>${t?`<div id="offl"></div>
   <div class="offform"><div class="two"><label class="ad-f"><span>FROM</span><input type="date" id="o-s" value="${d}"></label><label class="ad-f"><span>TO</span><input type="date" id="o-e" value="${d}"></label></div>
   <label class="chk"><input type="checkbox" id="o-all" checked> All day</label><div class="two" id="o-t" hidden><label class="ad-f"><span>START TIME</span><input type="time" id="o-st" value="12:00"></label><label class="ad-f"><span>END TIME</span><input type="time" id="o-et" value="14:00"></label></div>
   <label class="ad-f"><span>REASON (OPTIONAL)</span><input id="o-r" placeholder="Holiday, sick, training"></label><button class="ad-out" id="o-add" type="button">Add time off</button></div>`:'<p class="muted">Save the therapist first, then you can add days off.</p>'}</div>`;
  photo();if(t)offList();$('#dlg').showModal()}
function photo(){const s=E.photo?esc(E.photo.startsWith('http')?E.photo:'../../'+E.photo):'';
  $('#ph').innerHTML=(s?`<img class="cvp pp" src="${s}" alt="">`:'<p class="muted">No photo yet. Customers see a gold initial.</p>')+`<div class="dact"><button type="button" class="ad-out sm2" data-a="photo">${s?'Replace':'Upload'} photo</button>${s?'<button type="button" class="ad-out sm2" data-a="rmphoto">Remove</button>':''}</div>`}
function offList(){const l=OFF.filter(o=>o.therapist_id===E.id);$('#offl').innerHTML=l.map(o=>{const s=new Date(o.starts_at),e=new Date(o.ends_at),allday=!s.getHours()&&!s.getMinutes()&&!e.getHours()&&!e.getMinutes(),last=new Date(e.getTime()-1);
  return `<div class="orow"><div><b>${allday?(s.toDateString()===last.toDateString()?dfmt(s):dfmt(s)+' to '+dfmt(last)):fmt(s)+' to '+fmt(e)}</b>${o.reason?'<small>'+esc(o.reason)+'</small>':''}</div><button class="x" data-a="rmoff" data-id="${o.id}" aria-label="Remove">&times;</button></div>`}).join('')||'<p class="muted">No upcoming days off.</p>'}
$('#dlg').addEventListener('change',e=>{if(e.target.dataset.sv){e.target.checked?E.sv.add(+e.target.dataset.sv):E.sv.delete(+e.target.dataset.sv)}if(e.target.id==='o-all')$('#o-t').hidden=e.target.checked});
$('#dlg').onclick=async e=>{if(e.target.closest('[data-x]')||e.target===$('#dlg'))return $('#dlg').close();const b=e.target.closest('[data-a]'),a=b&&b.dataset.a;
  if(a==='photo')return $('#file').click();if(a==='rmphoto'){E.photo='';return photo()}
  if(a==='rmoff'){const r=await sb.from('therapist_time_off').delete().eq('id',b.dataset.id);if(r.error)return Admin.toast('Could not remove');Admin.toast('Removed');return load()}
  if(e.target.id==='o-add')return addOff();if(e.target.id==='save')save()};
$('#file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const m=$('#dm');m.textContent='Uploading...';
  try{E.photo=await Admin.upload(f,'therapists',1000);photo();m.textContent=''}catch(err){m.textContent=/row-level|policy|bucket|not found/i.test(err.message||'')?'Photo storage is not set up. Run supabase/admin-treatments.sql in Supabase first.':'Could not upload the photo. Please try a smaller image.'}};
async function addOff(){const m=$('#dm'),all=$('#o-all').checked,sd=$('#o-s').value,ed=$('#o-e').value;if(!sd||!ed)return m.textContent='Choose the dates.';
  const s=new Date(sd+'T'+(all?'00:00':$('#o-st').value)),en=all?new Date(new Date(ed+'T00:00').getTime()+864e5):new Date(ed+'T'+$('#o-et').value);
  if(!(en>s))return m.textContent='The end must be after the start.';
  const c=await sb.from('bookings').select('id',{count:'exact',head:true}).eq('therapist_id',E.id).in('status',['pending','confirmed']).lt('starts_at',en.toISOString()).gt('ends_at',s.toISOString());
  if(c.count&&!confirm(c.count+' booking'+(c.count>1?'s fall':' falls')+' in this period. They will not be cancelled automatically. Add the time off anyway?'))return;
  const r=await sb.from('therapist_time_off').insert({therapist_id:E.id,starts_at:s.toISOString(),ends_at:en.toISOString(),reason:$('#o-r').value.trim()||null});
  if(r.error)return m.textContent='Could not add the time off.';m.textContent='';$('#o-r').value='';Admin.toast('Time off added');load()}
async function save(){const m=$('#dm'),name=$('#f-name').value.trim();if(!name)return m.textContent='Please enter a name.';
  const p={name,specialty:$('#f-spec').value.trim()||null,bio:$('#f-bio').value.trim()||null,photo_url:E.photo||null,is_active:$('#f-act').checked};
  $('#save').disabled=true;let id=E.id,r;
  if(id)r=await sb.from('therapists').update(p).eq('id',id);
  else{p.sort_order=Math.max(0,...T.map(x=>x.sort_order||0))+1;r=await sb.from('therapists').insert(p).select('id').single();id=r.data&&r.data.id}
  if(r.error){$('#save').disabled=false;return m.textContent='Could not save. Please try again.'}
  await sb.from('therapist_services').delete().eq('therapist_id',id);
  if(E.sv.size){const q=await sb.from('therapist_services').insert([...E.sv].map(s=>({therapist_id:id,service_id:s})));if(q.error){$('#save').disabled=false;return m.textContent='Saved, but the treatments list could not be saved.'}}
  if(E.orig&&E.orig!==E.photo){const o=Admin.storagePath(E.orig);if(o)sb.storage.from('treatments').remove([o])}
  $('#save').disabled=false;Admin.toast('Therapist saved');
  if(E.id){$('#dlg').close()}else{E.id=id;E.orig=E.photo;await load();const t=T.find(x=>x.id===id);if(t)edit(t);return}
  load()}
Admin.guard().then(a=>{document.body.classList.remove('ad-hide');Admin.shell('therapists',a.profile);load();setInterval(load,12e4)});
