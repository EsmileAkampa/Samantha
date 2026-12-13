const $=s=>document.querySelector(s),{esc,money}=Admin,BUCKET='treatments';
let T=[],E=null,pick=null;
const urlPath=u=>{const i=(u||'').indexOf('/object/public/'+BUCKET+'/');return i<0?null:decodeURIComponent(u.slice(i+('/object/public/'+BUCKET+'/').length))};
function shrink(f,max=1600){return new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(new Error('resize')),'image/jpeg',.82)};i.onerror=()=>no(new Error('read'));i.src=u})}
async function upload(f){const b=await shrink(f),p=Date.now()+'-'+Math.random().toString(36).slice(2,7)+'.jpg',r=await sb.storage.from(BUCKET).upload(p,b,{contentType:'image/jpeg',cacheControl:'31536000'});if(r.error)throw r.error;return sb.storage.from(BUCKET).getPublicUrl(p).data.publicUrl}
async function load(){const r=await sb.from('services').select('*,service_images(id,url,sort_order)').order('sort_order');if(r.error){Admin.toast('Could not load treatments');return}T=r.data||[];draw()}
function draw(){$('#count').textContent=T.length+' treatment'+(T.length===1?'':'s');
  $('#list').innerHTML=T.map((s,i)=>`<article class="tcard ${s.is_active?'':'off'}" data-id="${s.id}"><div class="tph">${s.image_url?`<img src="${esc(s.image_url.startsWith('http')?s.image_url:'../../'+s.image_url)}" alt="" onerror="this.remove()">`:''}<span class="chip ${s.is_active?'s-confirmed':'s-completed'}">${s.is_active?'Visible':'Hidden'}</span></div>
   <div class="tb2"><h3>${esc(s.name)}</h3><p>${esc(s.tag||'')}</p><p class="m">${s.duration_mins} min · <b>${money(s.price_ugx)}</b>${s.mood?' · '+esc(s.mood):''}</p>
   <div class="tact"><button data-a="edit">Edit</button><button data-a="tog">${s.is_active?'Hide':'Show'}</button><button data-a="up" ${i?'':'disabled'} aria-label="Move up">&uarr;</button><button data-a="down" ${i<T.length-1?'':'disabled'} aria-label="Move down">&darr;</button><button class="del" data-a="del">Delete</button></div></div></article>`).join('')||'<p class="muted">No treatments yet. Add your first one.</p>'}
$('#list').onclick=async e=>{const b=e.target.closest('button[data-a]');if(!b)return;const id=+b.closest('.tcard').dataset.id,i=T.findIndex(s=>s.id===id),s=T[i],a=b.dataset.a;
  if(a==='edit')return edit(s);
  if(a==='tog'){const r=await sb.from('services').update({is_active:!s.is_active}).eq('id',id);return r.error?Admin.toast('Could not update'):(Admin.toast(s.is_active?'Hidden from customers':'Now visible'),load())}
  if(a==='up'||a==='down'){const o=T[i+(a==='up'?-1:1)];if(!o)return;const [x,y]=[s.sort_order,o.sort_order],n=x===y?[x+1,x]:[y,x];
    await Promise.all([sb.from('services').update({sort_order:n[0]}).eq('id',s.id),sb.from('services').update({sort_order:n[1]}).eq('id',o.id)]);return load()}
  if(a==='del'){if(!confirm('Delete "'+s.name+'" for good? Its photos will be removed too.'))return;
    const r=await sb.from('services').delete().eq('id',id);
    if(r.error)return Admin.toast(r.error.code==='23503'?'This treatment has bookings, so it cannot be deleted. Use Hide instead.':'Could not delete');
    const ps=[s.image_url,...(s.service_images||[]).map(x=>x.url)].map(urlPath).filter(Boolean);if(ps.length)sb.storage.from(BUCKET).remove(ps);Admin.toast('Treatment deleted');load()}};
$('#add').onclick=()=>edit(null);
// ---- editor
const lines=a=>(a||[]).join('\n');
function edit(s){const g=(s&&s.service_images||[]).slice().sort((a,b)=>a.sort_order-b.sort_order).map(x=>x.url);
  E={id:s?s.id:null,cover:s?s.image_url||'':'',gallery:g,orig:[s?s.image_url:'',...g].filter(Boolean),journey:(s&&s.journey)||[]};
  const v=s||{name:'',tag:'',description:'',mood:'Unwind',duration_mins:60,price_ugx:0,includes:[],best_for:[],is_active:true};
  $('#dlg').innerHTML=`<div class="dh2"><div><p class="ad-eyebrow">${s?'EDIT':'NEW'}</p><h2>${s?'Edit treatment':'New treatment'}</h2></div><button class="x" data-x>&times;</button></div>
  <label class="ad-f"><span>NAME</span><input id="f-name" value="${esc(v.name)}"></label>
  <label class="ad-f"><span>SHORT TAGLINE</span><input id="f-tag" value="${esc(v.tag||'')}" placeholder="Warm oils, slow strokes"></label>
  <label class="ad-f"><span>DESCRIPTION</span><textarea class="fi" id="f-desc" rows="3">${esc(v.description||'')}</textarea></label>
  <div class="three"><label class="ad-f"><span>MINUTES</span><input id="f-min" type="number" min="5" step="5" value="${v.duration_mins}"></label><label class="ad-f"><span>PRICE (UGX)</span><input id="f-price" type="number" min="0" step="1000" value="${v.price_ugx}"></label>
   <label class="ad-f"><span>MOOD</span><select class="fi" id="f-mood">${['','Unwind','Release','Renew'].map(m=>`<option value="${m}" ${m===(v.mood||'')?'selected':''}>${m||'None'}</option>`).join('')}</select></label></div>
  <label class="ad-f"><span>WHAT IS INCLUDED (one per line)</span><textarea class="fi" id="f-inc" rows="3">${esc(lines(v.includes))}</textarea></label>
  <label class="ad-f"><span>BEST FOR (one per line)</span><textarea class="fi" id="f-best" rows="2">${esc(lines(v.best_for))}</textarea></label>
  <div class="ad-f"><span>SESSION JOURNEY</span><div id="jr"></div><button class="ad-out sm2" data-a="addstep" type="button">+ Add step</button></div>
  <div class="ad-f"><span>COVER PHOTO</span><div id="cv"></div></div>
  <div class="ad-f"><span>GALLERY PHOTOS</span><div id="gl"></div></div>
  <label class="chk"><input type="checkbox" id="f-act" ${v.is_active?'checked':''}> Visible to customers</label>
  <div class="ad-msg" id="dm"></div><div class="dact"><button class="ad-btn sm" id="save">Save treatment</button><button class="ad-out" data-x>Cancel</button></div>`;
  jr();imgs();$('#dlg').showModal()}
function jr(){$('#jr').innerHTML=E.journey.map((j,i)=>`<div class="jrow"><input class="fi" data-j="step" data-i="${i}" value="${esc(j.step)}" placeholder="Step"><input class="fi" data-j="mins" data-i="${i}" type="number" min="1" value="${j.mins}"><button type="button" class="x" data-a="rmstep" data-i="${i}">&times;</button></div>`).join('')}
function imgs(){const th=u=>esc(u.startsWith('http')?u:'../../'+u);
  $('#cv').innerHTML=(E.cover?`<img class="cvp" src="${th(E.cover)}" alt="">`:'<p class="muted">No cover photo yet.</p>')+`<div class="dact"><button type="button" class="ad-out sm2" data-a="cover">${E.cover?'Replace':'Upload'} cover</button>${E.cover?'<button type="button" class="ad-out sm2" data-a="rmcover">Remove</button>':''}</div>`;
  $('#gl').innerHTML=`<div class="gth">${E.gallery.map((u,i)=>`<div><img src="${th(u)}" alt=""><span><button type="button" data-a="gl" data-d="-1" data-i="${i}" ${i?'':'disabled'}>&larr;</button><button type="button" data-a="gr" data-i="${i}" data-d="1" ${i<E.gallery.length-1?'':'disabled'}>&rarr;</button><button type="button" data-a="rmg" data-i="${i}">&times;</button></span></div>`).join('')}</div><button type="button" class="ad-out sm2" data-a="gadd">+ Add photos</button>`}
$('#dlg').addEventListener('input',e=>{const t=e.target;if(t.dataset.j)E.journey[+t.dataset.i][t.dataset.j]=t.dataset.j==='mins'?+t.value:t.value});
$('#dlg').onclick=async e=>{if(e.target.closest('[data-x]')||e.target===$('#dlg'))return $('#dlg').close();
  const b=e.target.closest('[data-a]'),a=b&&b.dataset.a;if(a==='addstep'){E.journey.push({step:'',mins:10});return jr()}
  if(a==='rmstep'){E.journey.splice(+b.dataset.i,1);return jr()}
  if(a==='cover'){pick='cover';return $('#file').click()}if(a==='gadd'){pick='gallery';$('#file').multiple=true;return $('#file').click()}
  if(a==='rmcover'){E.cover='';return imgs()}if(a==='rmg'){E.gallery.splice(+b.dataset.i,1);return imgs()}
  if(a==='gl'||a==='gr'){const i=+b.dataset.i,j=i+(+b.dataset.d),g=E.gallery;[g[i],g[j]]=[g[j],g[i]];return imgs()}
  if(e.target.id==='save')save()};
$('#file').onchange=async e=>{const fs=[...e.target.files];e.target.value='';if(!fs.length)return;const m=$('#dm');m.textContent='Uploading...';
  try{for(const f of pick==='cover'?[fs[0]]:fs){const u=await upload(f);if(pick==='cover')E.cover=u;else E.gallery.push(u);imgs()}m.textContent=''}
  catch(err){m.textContent=err&&/row-level|policy|not found|bucket/i.test(err.message||'')?'Photo storage is not set up. Run supabase/admin-treatments.sql in Supabase first.':'Could not upload the photo. Please try a smaller image.'}
  $('#file').multiple=false};
async function save(){const m=$('#dm'),name=$('#f-name').value.trim(),mins=+$('#f-min').value,price=+$('#f-price').value;
  if(!name)return m.textContent='Please enter a name.';if(!(mins>0))return m.textContent='Minutes must be more than 0.';if(!(price>=0))return m.textContent='Enter a valid price.';
  const ln=id=>$(id).value.split('\n').map(x=>x.trim()).filter(Boolean);
  const p={name,tag:$('#f-tag').value.trim()||null,description:$('#f-desc').value.trim()||null,mood:$('#f-mood').value||null,duration_mins:mins,price_ugx:Math.round(price),includes:ln('#f-inc'),best_for:ln('#f-best'),
    journey:E.journey.filter(j=>j.step&&j.step.trim()).map(j=>({step:j.step.trim(),mins:+j.mins||0})),image_url:E.cover||null,is_active:$('#f-act').checked};
  $('#save').disabled=true;let id=E.id,r;
  if(id)r=await sb.from('services').update(p).eq('id',id);
  else{p.sort_order=Math.max(0,...T.map(s=>s.sort_order||0))+1;r=await sb.from('services').insert(p).select('id').single();id=r.data&&r.data.id}
  if(r.error){$('#save').disabled=false;return m.textContent='Could not save. Please check the details and try again.'}
  await sb.from('service_images').delete().eq('service_id',id);
  if(E.gallery.length){const q=await sb.from('service_images').insert(E.gallery.map((url,i)=>({service_id:id,url,sort_order:i+1})));if(q.error){$('#save').disabled=false;return m.textContent='Saved, but the gallery photos could not be saved.'}}
  const keep=new Set([E.cover,...E.gallery]),gone=E.orig.filter(u=>!keep.has(u)).map(urlPath).filter(Boolean);if(gone.length)sb.storage.from(BUCKET).remove(gone);
  $('#save').disabled=false;$('#dlg').close();Admin.toast('Treatment saved');load()}
Admin.guard().then(a=>{document.body.classList.remove('ad-hide');Admin.shell('services',a.profile);load()});
