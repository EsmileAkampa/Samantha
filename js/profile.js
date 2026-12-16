Samantha.ready.then(()=>{
const $=s=>document.querySelector(s),S=Samantha,esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
if(!S.get('since',0))S.set('since',Date.now());
const TIERS=[[0,'Guest'],[1,'Jade Member'],[5,'Gold Member'],[10,'Champagne Circle']];
let deferred=null,acct=null,staff=false;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;render()});
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const visits=()=>S.get('bookings',[]).filter(b=>new Date(b.when).getTime()+((S.services.find(x=>x.id===b.serviceId)||{mins:60}).mins)*6e4<=Date.now()).length;
function render(){const name=S.get('fullname',S.get('name','')),phone=S.get('phone',''),email=S.get('email',''),pf=S.get('prefs',{pressure:'Medium',therapist:0,notes:''}),se=S.get('settings',{remind:true,offers:false}),photo=S.get('photo',''),n=visits();
  let ti=0;TIERS.forEach((t,i)=>{if(n>=t[0])ti=i});const nx=TIERS[ti+1],since=new Date(S.get('since',Date.now())),no='SAM-'+S.get('since',1).toString(36).toUpperCase().slice(-5);
  $('#pf').innerHTML=`<div class="hd"><small>PROFILE</small><button class="av2" id="av" aria-label="Change photo"><span>${photo?`<img src="${photo}" alt="">`:esc((name||'G')[0].toUpperCase())}</span><i>&#9679;</i></button><h1>${esc(name||'Welcome, guest')}</h1><p>${name?'Tap your photo to change it':'Add your details so booking is one tap'}</p></div>
  <div class="mc"><div><small>MASSAGE BY SONIA SPA</small><b class="tier">${TIERS[ti][1]}</b></div><div class="mr"><span><em>MEMBER NO.</em>${no}</span><span><em>SINCE</em>${since.toLocaleDateString([], {month:'short',year:'numeric'})}</span><span><em>VISITS</em>${n}</span></div></div>
  <p class="nx">${nx?`${nx[0]-n} more visit${nx[0]-n>1?'s':''} to ${nx[1]}`:'You are at our highest tier. Thank you.'}</p>
  <section><p class="grp-t">PERSONAL DETAILS</p><div class="grp"><button class="rw" id="edit"><div><small>NAME</small><b>${esc(name||'Add your name')}</b></div><i>Edit</i></button><button class="rw" data-e><div><small>PHONE OR WHATSAPP</small><b>${esc(phone||'Add a number')}</b></div><i>Edit</i></button><button class="rw" data-e><div><small>EMAIL</small><b>${esc(email||'Add an email')}</b></div><i>Edit</i></button></div></section>
  <section><p class="grp-t">YOUR PREFERENCES</p><div class="grp pad"><small class="grp-t" style="margin:0">PRESSURE</small><div class="chips2" id="pr">${['Light','Medium','Firm'].map(x=>`<button data-v="${x}" class="${pf.pressure===x?'on':''}">${x}</button>`).join('')}</div>
   <small class="grp-t" style="margin:0">PREFERRED THERAPIST</small><div class="chips2" id="th"><button data-v="0" class="${!pf.therapist?'on':''}">No preference</button>${S.therapists.map(t=>`<button data-v="${t.id}" class="${pf.therapist==t.id?'on':''}">${t.name}</button>`).join('')}</div>
   <small class="grp-t" style="margin:0">HEALTH NOTES AND ALLERGIES</small><textarea id="notes" rows="2" style="margin-top:.5rem" placeholder="Injuries, allergies, oils to avoid">${esc(pf.notes||'')}</textarea></div></section>
  <section><p class="grp-t">NOTIFICATIONS</p><div class="grp"><div class="rw"><div><b>Appointment reminders</b><small>A nudge before your visit</small></div><button class="sw ${se.remind?'on':''}" role="switch" aria-checked="${!!se.remind}" data-s="remind" aria-label="Reminders"></button></div><div class="rw"><div><b>Offers and news</b><small>Seasonal treats, now and then</small></div><button class="sw ${se.offers?'on':''}" role="switch" aria-checked="${!!se.offers}" data-s="offers" aria-label="Offers"></button></div></div></section>
  <section><p class="grp-t">MORE</p><div class="grp">${acct?`<div class="rw"><div><small>SIGNED IN AS</small><b>${esc(acct.email)}</b></div></div>`:'<a class="rw" href="login.html"><b>Sign in or create an account</b><i>&rarr;</i></a>'}${staff?'<a class="rw" href="../admin/dashboard.html"><b>Staff dashboard</b><i>&rarr;</i></a>':''}<a class="rw" href="my-bookings.html"><b>My bookings</b><i>&rarr;</i></a><a class="rw" target="_blank" rel="noopener" href="${S.wa('Hello Sonia, I have a question.')}"><b>Chat with us on WhatsApp</b><i>&rarr;</i></a><a class="rw" href="tel:${((S.biz&&S.biz.phone)||'+256789675476').replace(/\s/g,'')}"><b>Call us</b><i>&rarr;</i></a>
   ${standalone?'':`<button class="rw" id="inst"><b>Install the app</b><i>${deferred?'Install':'How'}</i></button>`}<button class="rw" id="share"><b>Share this app with a friend</b><i>&rarr;</i></button><a class="rw" href="../../index.html?replay=1"><b>Replay introduction</b><i>&rarr;</i></a>${acct?'<button class="rw" id="so"><b>Sign out</b><i></i></button>':''}<a class="rw" href="../../privacy-policy.html"><b>Privacy policy</b><i>&rarr;</i></a><a class="rw dng" href="../../delete-account.html"><b>Delete my account</b><i>&rarr;</i></a><button class="rw dng" id="clear"><b>Clear my data</b><i></i></button></div></section><p class="ft">Massage by Sonia Spa · prototype v0.1</p>`}
const save=(k,f)=>{const v=S.get(k,k==='prefs'?{pressure:'Medium',therapist:0,notes:''}:{remind:true,offers:false});f(v);S.set(k,v);pushProfile()};
function pushProfile(){if(!acct)return;const pf=S.get('prefs',{}),se=S.get('settings',{});sb.from('profiles').update({full_name:S.get('fullname',''),phone:S.get('phone',''),email:acct.email,pressure_pref:pf.pressure||'Medium',preferred_therapist_id:pf.therapist||null,health_notes:pf.notes||'',notify_reminders:se.remind!==false,notify_offers:!!se.offers}).eq('id',acct.id).then(()=>{},()=>{})}
function openEdit(){$('#e-name').value=S.get('fullname',S.get('name',''));$('#e-phone').value=S.get('phone','');$('#e-email').value=S.get('email','');$('#ed').showModal()}
$('#pf').onclick=e=>{const t=e.target.closest('button,a');if(!t)return;
  if(t.id==='edit'||t.hasAttribute('data-e'))openEdit();if(t.id==='av')$('#file').click();
  if(t.parentElement.id==='pr'){save('prefs',p=>p.pressure=t.dataset.v);render();toast('Preference saved')}
  if(t.parentElement.id==='th'){save('prefs',p=>p.therapist=+t.dataset.v);render();toast('Preference saved')}
  if(t.dataset.s){const k=t.dataset.s;save('settings',s=>{s[k]=!s[k];if(k==='remind'&&s[k]&&'Notification' in window&&Notification.permission==='default')Notification.requestPermission()});render()}
  if(t.id==='inst'){if(deferred){deferred.prompt();deferred=null}else toast('Tap your browser menu, then Add to Home screen')}
  if(t.id==='share'){const d={title:'Massage by Sonia Spa',text:'A quieter hour, just for you.',url:location.origin};navigator.share?navigator.share(d).catch(()=>{}):navigator.clipboard&&navigator.clipboard.writeText(d.url).then(()=>toast('Link copied'))}
  if(t.id==='so'){sb.auth.signOut().then(()=>{['bookings','fullname','name','phone','email','prefs','settings','photo','hasacct','role'].forEach(k=>S.set(k,k==='bookings'?[]:''));location.href='login.html'})}
  if(t.id==='clear')$('#clr').showModal()};
$('#pf').oninput=e=>{if(e.target.id==='notes')save('prefs',p=>p.notes=e.target.value)};
$('#e-cancel').onclick=()=>$('#ed').close();
$('#e-save').onclick=()=>{const n=$('#e-name').value.trim();S.set('fullname',n);S.set('name',n.split(' ')[0]||'');S.set('phone',$('#e-phone').value.trim());S.set('email',$('#e-email').value.trim());$('#ed').close();pushProfile();render();toast('Details saved')};
$('#file').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas'),z=240,m=Math.min(i.width,i.height);c.width=c.height=z;c.getContext('2d').drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,z,z);S.set('photo',c.toDataURL('image/jpeg',.82));render();toast('Photo updated')};i.src=r.result};r.readAsDataURL(f)};
$('#c-no').onclick=()=>$('#clr').close();
$('#c-yes').onclick=()=>{try{Object.keys(localStorage).filter(k=>k.startsWith('sam_')).forEach(k=>localStorage.removeItem(k));sessionStorage.clear()}catch(x){}$('#clr').close();S.set('since',Date.now());render();toast('Data cleared')};
render();
// Staff and admins see a link to the dashboard. The role is read fresh from the database, never from saved data.
try{sb.auth.getSession().then(async r=>{const u=r.data.session&&r.data.session.user;acct=u&&!u.is_anonymous?u:null;
  if(acct){try{const {data:p}=await sb.from('profiles').select('role').eq('id',acct.id).single();staff=!!p&&['admin','staff'].includes(p.role)}catch(e){}render()}})}catch(e){}
});
     
