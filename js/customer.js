Samantha.ready.then(()=>{
const $=s=>document.querySelector(s),svc=id=>Samantha.services.find(s=>s.id==id),th=id=>Samantha.therapists.find(t=>t.id==id);
const TONE={1:'#1c6b5c',2:'#1f4f66',3:'#6b4f2a',4:'#3b5a6b',5:'#5a4a3a'},OPEN=10,CLOSE=21,IMG='../../assets/images/';
const img=(f,alt)=>`<img src="${Samantha.img(f)}" alt="${alt}" loading="lazy" onerror="this.remove()">`;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
// hero photo: tries likely file names for "Samantha spa" (change HERO_FILE once you know the exact name)
const HERO_FILE=null;
(function(){const n=['samantha-spa','Samantha-spa','Samantha spa','samantha_spa','Samantha_spa','samantha spa','samanthaspa'],e=['jpg','jpeg','png','webp'],c=[];
 if(HERO_FILE)c.push(IMG+HERO_FILE);n.forEach(a=>e.forEach(b=>c.push(IMG+encodeURI(a)+'.'+b)));
 (function t(i){if(i>=c.length)return;const m=new Image();m.onload=()=>$('.hero').style.setProperty('--hero',`url("${c[i]}")`);m.onerror=()=>t(i+1);m.src=c[i]})(0)})();
const h=new Date().getHours(),nm=Samantha.get('name','');
$('#hello').textContent=(h<12?'Good morning':h<18?'Good afternoon':'Good evening')+(nm?', '+nm:'');
function when(iso){const d=new Date(iso),n=new Date(),days=Math.round((new Date(d).setHours(0,0,0,0)-new Date(n).setHours(0,0,0,0))/864e5);
  return (days===0?'Today':days===1?'Tomorrow':d.toLocaleDateString([], {weekday:'long',month:'short',day:'numeric'}))+', '+d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}
function renderNext(){
  const now=Date.now(),b=Samantha.get('bookings',[]).filter(b=>new Date(b.when)>now).sort((a,b)=>new Date(a.when)-new Date(b.when))[0],el=$('#next');
  if(!b){el.innerHTML='<div class="card empty"><h2>Nothing booked yet</h2><p>Your next quiet hour is a few taps away.</p><div class="row" style="justify-content:center"><a class="solid" href="booking.html">Book now</a></div></div>';return}
  const s=svc(b.serviceId)||{name:'Treatment',mins:60},t=th(b.therapistId)||{name:'our team'};
  el.innerHTML=`<div class="card"><small>YOUR NEXT APPOINTMENT</small><div class="when">${when(b.when)}</div><p>${s.name} with ${t.name}, ${s.mins} minutes</p>
  <div class="row"><a class="ghost" href="booking.html?reschedule=${b.id}">Reschedule</a><button class="ghost" id="cancelBtn">Cancel</button></div></div>`;
  $('#cancelBtn').onclick=()=>{$('#confirm').showModal();$('#cancelYes').onclick=async()=>{try{const x=await sb.rpc('cancel_booking',{p_id:b.id});if(x.error)throw x.error;await Samantha.syncBookings();$('#confirm').close();renderNext();toast('Booking cancelled')}catch(e){$('#confirm').close();toast('Could not cancel. Please message us on WhatsApp.')}}}}
$('#keep').onclick=()=>$('#confirm').close();renderNext();
$('#explore').onclick=e=>{e.preventDefault();$('#treatments').scrollIntoView({behavior:'smooth'})};
$('#services').innerHTML=Samantha.services.map(s=>`<button class="svc" style="--tone:${TONE[s.id]||'#1c6b5c'}" data-id="${s.id}">${img(s.img||'service'+s.id+'.jpg',s.name)}<div class="svc-b"><h3>${s.name}</h3><p>${s.tag}</p><b>${s.mins} min · UGX ${s.price.toLocaleString('en-US')}</b></div></button>`).join('');
$('#services').onclick=e=>{const b=e.target.closest('.svc');if(b){Samantha.set('selected',{serviceId:+b.dataset.id});location.href='booking.html'}};
const drawTh=()=>$('#therapists').innerHTML=Samantha.therapists.map(t=>`<button class="th" data-id="${t.id}"><div class="ph">${t.state?`<span class="badge ${t.free?'on':''}">${t.state}</span>`:''}${t.name[0]}${img(t.photo||'therapist'+t.id+'.jpg',t.name)}</div><div>${t.name}</div><small>${t.spec}</small></button>`).join('');
drawTh();Samantha.todayStates().then(m=>{if(!m)return;Samantha.therapists.forEach(t=>{t.state=m[t.id];t.free=m[t.id]==='Free today'});drawTh()});
$('#therapists').onclick=e=>{const b=e.target.closest('.th');if(b){Samantha.set('selected',{therapistId:+b.dataset.id});location.href='booking.html'}};
$('#code').onclick=()=>{(navigator.clipboard?navigator.clipboard.writeText('WELCOME15'):Promise.reject()).then(()=>toast('Code copied'),()=>toast('Code: WELCOME15'))};
$('#status').textContent=Samantha.statusText();
const bz=Samantha.biz||{},clean=t=>String(t||'').replace(/[<>&]/g,'');
$('#visit').innerHTML=clean(bz.address||'12 Rosewood Lane, Your City')+'<br>'+Samantha.hoursText();
document.querySelectorAll('a[href*="wa.me/"]').forEach(a=>a.href=a.href.replace(/wa\.me\/\d+/,'wa.me/'+Samantha.WA));
if(bz.phone)document.querySelectorAll('a[href^="tel:"]').forEach(a=>a.href='tel:'+bz.phone.replace(/\s/g,''));
document.querySelectorAll('a[href*="maps.google.com"]').forEach(a=>a.href=bz.maps||'https://maps.google.com/?q='+encodeURIComponent(bz.address||'Massage by Sonia Spa'));
// fade sections in on scroll
const rv=document.querySelectorAll('.rv');
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.12});rv.forEach(r=>io.observe(r))}else rv.forEach(r=>r.classList.add('in'));
// one minute of calm
let tm,left;const bd=$('#breathe');
function endB(){clearInterval(tm);bd.close()}
$('#breatheBtn').onclick=()=>{left=60;$('#btimer').textContent=left;bd.showModal();
  tm=setInterval(()=>{left--;$('#btimer').textContent=left;$('#bcue').textContent=Math.floor((60-left)/4)%2?'Breathe out':'Breathe in';if(left<=0){endB();toast('Welcome back')}},1000)};
$('#bclose').onclick=endB;bd.addEventListener('close',()=>clearInterval(tm));
});
