const $=s=>document.querySelector(s),svc=id=>Samantha.services.find(s=>s.id==id),th=id=>Samantha.therapists.find(t=>t.id==id);
const TONE={1:'#5a3a46',2:'#4a3a2a',3:'#43362e'},BLURB={1:'Warm oils and slow, flowing strokes.',2:'Firm, focused work on deep tension.',3:'Heated basalt to melt the day away.'};
const SPEC={1:'Aromatherapy',2:'Deep tissue',3:'Hot stone'},AVAIL={1:true,2:false,3:true};
const OPEN=10,CLOSE=21;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
// demo data: open home.html?demo=1
if(new URLSearchParams(location.search).has('demo')){const d=new Date();d.setDate(d.getDate()+1);d.setHours(16,0,0,0);
  Samantha.set('bookings',[{id:1,serviceId:2,therapistId:1,when:d.toISOString()}]);Samantha.set('name','Guest')}
// greeting
const h=new Date().getHours();
$('#hello').textContent=h<12?'Good morning':h<18?'Good afternoon':'Good evening';
$('#name').textContent=Samantha.get('name','Welcome');
// next appointment
function when(iso){const d=new Date(iso),n=new Date(),days=Math.round((new Date(d).setHours(0,0,0,0)-new Date(n).setHours(0,0,0,0))/864e5);
  const day=days===0?'Today':days===1?'Tomorrow':d.toLocaleDateString([], {weekday:'long',month:'short',day:'numeric'});
  return day+', '+d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}
function renderNext(){
  const now=Date.now(),list=Samantha.get('bookings',[]).filter(b=>new Date(b.when)>now).sort((a,b)=>new Date(a.when)-new Date(b.when)),b=list[0],el=$('#next');
  if(!b){el.innerHTML='<div class="card empty"><h2>Nothing booked yet</h2><p>Your next quiet hour is a few taps away.</p><div class="row" style="justify-content:center"><a class="solid" href="booking.html">Book a ritual</a></div></div>';return}
  const s=svc(b.serviceId),t=th(b.therapistId);
  el.innerHTML=`<div class="card"><small>YOUR NEXT RITUAL</small><div class="when">${when(b.when)}</div><p>${s.name} with ${t.name}, ${s.mins} minutes</p>
  <div class="row"><a class="ghost" href="booking.html?reschedule=${b.id}">Reschedule</a><button class="ghost" id="cancelBtn">Cancel</button></div></div>`;
  $('#cancelBtn').onclick=()=>{$('#confirm').showModal();$('#cancelYes').onclick=()=>{Samantha.set('bookings',Samantha.get('bookings',[]).filter(x=>x.id!==b.id));$('#confirm').close();renderNext();toast('Booking cancelled')}}}
$('#keep').onclick=()=>$('#confirm').close();
renderNext();
// rituals
$('#services').innerHTML=Samantha.services.map(s=>`<button class="svc" style="--tone:${TONE[s.id]}" data-id="${s.id}"><h3>${s.name}</h3><p>${BLURB[s.id]}</p><b>${s.mins} min · $${s.price}</b></button>`).join('');
$('#services').onclick=e=>{const b=e.target.closest('.svc');if(b){Samantha.set('selected',{serviceId:+b.dataset.id});location.href='booking.html'}};
// therapists
$('#therapists').innerHTML=Samantha.therapists.map(t=>`<button class="th" data-id="${t.id}"><div class="av ${AVAIL[t.id]?'on':''}">${t.name[0]}</div><div>${t.name}</div><small>${SPEC[t.id]}</small><small>${AVAIL[t.id]?'Free today':'Booked today'}</small></button>`).join('');
$('#therapists').onclick=e=>{const b=e.target.closest('.th');if(b){Samantha.set('selected',{therapistId:+b.dataset.id});location.href='booking.html'}};
// offer code copy
$('#code').onclick=()=>{(navigator.clipboard?navigator.clipboard.writeText('WELCOME15'):Promise.reject()).then(()=>toast('Code copied'),()=>toast('Code: WELCOME15'))};
// open now
const st=$('#status'),ho=new Date().getHours();st.textContent=ho>=OPEN&&ho<CLOSE?'Open now':'Closed, opens 10:00 AM';
// one minute of calm
let tm,left;const bd=$('#breathe');
function endB(){clearInterval(tm);bd.close()}
$('#breatheBtn').onclick=()=>{left=60;$('#btimer').textContent=left;bd.showModal();
  tm=setInterval(()=>{left--;$('#btimer').textContent=left;$('#bcue').textContent=Math.floor((60-left)/4)%2?'Breathe out':'Breathe in';if(left<=0){endB();toast('Welcome back')}},1000)};
$('#bclose').onclick=endB;bd.addEventListener('close',()=>clearInterval(tm));
