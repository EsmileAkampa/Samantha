// Mock data for prototyping. Replace with a backend later. Prices are in UGX.
// Images: assets/images/service<id>.jpg, service<id>details1-3.jpeg, therapist<id>.jpg. Rename services below to match your photos.
const Samantha={
  services:[
    {id:1,name:'Signature Aromatherapy',mins:60,price:150000,mood:'Unwind',tag:'Warm oils, slow strokes',
     desc:'Our namesake treatment. Hand-blended essential oils and long, flowing strokes dissolve the day from your shoulders down.',
     inc:['Oil blend chosen for your mood','Full-body massage','Warm herbal tea on arrival','Hot towel finish'],best:['Stress','Poor sleep','First visit'],
     flow:[['Arrival tea and oil selection',10],['Full-body aromatherapy massage',45],['Scalp and neck finish',5]]},
    {id:2,name:'Deep Tissue Restore',mins:90,price:220000,mood:'Release',tag:'Release stubborn tension',
     desc:'Slow, focused pressure reaches the knots that lighter massage cannot. Ideal after long desks, long drives and hard training.',
     inc:['Pre-treatment consultation','Targeted deep tissue work','Gentle stretching','Heat pack on tight areas'],best:['Tight shoulders','Athletes','Desk workers'],
     flow:[['Consultation and warm-up',10],['Targeted deep tissue work',65],['Stretch and cool down',15]]},
    {id:3,name:'Hot Stone Therapy',mins:75,price:200000,mood:'Release',tag:'Heated basalt, deep calm',
     desc:'Smooth heated basalt stones melt tension and let the therapist work deeper with less pressure. Pure, grounding warmth.',
     inc:['Heated basalt stones','Full-body massage','Warm oil','Rest with tea'],best:['Cold muscles','Anxiety','Winter recovery'],
     flow:[['Welcome and stone warming',10],['Heated basalt massage',55],['Rest and tea',10]]},
    {id:4,name:'Swedish Relaxation',mins:60,price:130000,mood:'Unwind',tag:'Gentle, flowing, serene',
     desc:'The classic. Light to medium pressure with rhythmic, gliding movements that quiet the mind as much as the body.',
     inc:['Full-body Swedish massage','Soft music and low light','Hot towel finish'],best:['First visit','Light pressure','Gift for someone'],
     flow:[['Settle in',5],['Classic Swedish massage',50],['Quiet moment',5]]},
    {id:5,name:'Body Scrub & Glow',mins:75,price:180000,mood:'Renew',tag:'Polish, hydrate, renew',
     desc:'A full-body exfoliation followed by a hydrating wrap and massage. Skin feels smoother, brighter and deeply nourished.',
     inc:['Dry brushing','Exfoliating scrub','Hydrating wrap','Moisturising massage'],best:['Dull skin','Before an event','Treat yourself'],
     flow:[['Dry brush and cleanse',10],['Exfoliating scrub',25],['Rinse and hydrating wrap',20],['Moisturising massage',20]]}],
  therapists:[{id:1,name:'Elena',spec:'Aromatherapy',free:true},{id:2,name:'Mira',spec:'Deep tissue',free:false},{id:3,name:'Sofia',spec:'Hot stone',free:true}],
  WA:'256789675476',wa(t){return 'https://wa.me/'+this.WA+'?text='+encodeURIComponent(t)},
  get:(k,d)=>{try{return JSON.parse(localStorage.getItem('sam_'+k))??d}catch(e){return d}},
  set:(k,v)=>{try{localStorage.setItem('sam_'+k,JSON.stringify(v))}catch(e){}}
};
// Image helper: accepts a bare filename, an "assets/..." path or a full URL.
Samantha.img=f=>/^(https?:|\/)/.test(f)?f:(f.startsWith('assets/')?'../../'+f:'../../assets/images/'+f);
// Catalogue (treatments + therapists) comes from Supabase. Falls back to the last saved copy, then the built-in seed above.
const mapS=s=>({id:s.id,name:s.name,mins:s.duration_mins,price:s.price_ugx,mood:s.mood||'',tag:s.tag||'',desc:s.description||'',inc:s.includes||[],best:s.best_for||[],
  flow:(s.journey||[]).map(j=>[j.step,j.mins]),img:s.image_url||'',imgs:(s.service_images||[]).sort((a,b)=>a.sort_order-b.sort_order).map(x=>x.url)});
const mapT=t=>({id:t.id,name:t.name,spec:t.specialty||'',free:true,photo:t.photo_url||'',sv:(t.therapist_services||[]).map(x=>x.service_id)});
// Bookings: Supabase is the source of truth. We copy the guest's own bookings into local storage so every page can read them quickly.
Samantha.syncBookings=async()=>{try{if(typeof sb==='undefined')return;await ensureSession();
  const {data,error}=await sb.from('bookings').select('*').in('status',['pending','confirmed','completed']).order('starts_at');if(error)throw error;
  Samantha.set('bookings',data.map(b=>({id:b.id,ref:b.ref,serviceId:b.service_id,therapistId:b.therapist_id,when:b.starts_at,name:b.customer_name,phone:b.customer_phone,pressure:b.pressure,notes:b.notes,promo:b.promo_code||'',total:b.total_ugx,status:b.status})))}catch(e){}};
// Opening hours (minutes since midnight, indexed by weekday 0=Sunday) and business details, editable in the admin Settings page.
const toMin=t=>{const p=(t||'0:0').split(':');return +p[0]*60+ +p[1]},mm=m=>{const h=Math.floor(m/60),x=m%60;return (h%12||12)+(x?':'+String(x).padStart(2,'0'):'')+(h>=12?' PM':' AM')};
Samantha.mkHours=rows=>{const h=Array.from({length:7},()=>({o:600,c:1260,closed:false}));(rows||[]).forEach(r=>{h[r.day_of_week]={o:toMin(r.open_time),c:toMin(r.close_time),closed:!!r.is_closed}});return h};
Samantha.hours=Samantha.mkHours();Samantha.biz={};Samantha.fmtMin=mm;
Samantha.statusText=()=>{const n=new Date(),H=Samantha.hours,t=H[n.getDay()],m=n.getHours()*60+n.getMinutes();if(!t.closed&&m>=t.o&&m<t.c)return 'Open now until '+mm(t.c);
  for(let i=0;i<8;i++){const d=new Date(n.getTime()+i*864e5),x=H[d.getDay()];if(x.closed||(i===0&&m>=x.c))continue;return 'Closed, opens '+(i===0?'':i===1?'tomorrow ':d.toLocaleDateString([], {weekday:'short'})+' ')+mm(x.o)}return 'Closed'};
Samantha.hoursText=()=>{const H=Samantha.hours,N=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],O=[1,2,3,4,5,6,0],k=d=>H[d].closed?'Closed':mm(H[d].o)+' to '+mm(H[d].c),out=[];let i=0;
  while(i<7){let j=i;while(j+1<7&&k(O[j+1])===k(O[i]))j++;out.push((i===j?N[O[i]]:N[O[i]]+' to '+N[O[j]])+': '+k(O[i]));i=j+1}return out.length===1?'Daily, '+k(1):out.join('<br>')};
// Today's availability per therapist (from real bookings and days off): { therapistId: 'Free today' | 'Booked today' | 'Closed today' } or null if unknown.
Samantha.todayStates=async()=>{try{const n=new Date(),a=new Date(n);a.setHours(0,0,0,0);
  const r=await sb.rpc('get_busy_slots',{p_from:a.toISOString(),p_to:new Date(a.getTime()+864e5).toISOString()});if(r.error)throw r.error;
  const busy=r.data.map(x=>({t:x.therapist_id,s:+new Date(x.starts_at),e:+new Date(x.ends_at)})),H=Samantha.hours[n.getDay()],cur=n.getHours()*60+n.getMinutes(),md=Math.min(60,...Samantha.services.map(s=>s.mins)),out={};
  Samantha.therapists.forEach(t=>{if(H.closed||cur>=H.c){out[t.id]='Closed today';return}
    let free=false;for(let m=Math.max(H.o,Math.ceil((cur+30)/30)*30);m+md<=H.c&&!free;m+=30){const s=a.getTime()+m*6e4,e=s+md*6e4;if(!busy.some(x=>x.t===t.id&&x.s<e&&x.e>s))free=true}
    out[t.id]=free?'Free today':'Booked today'});return out}catch(e){return null}};
Samantha.ready=(async()=>{
  const sp=Samantha.syncBookings();
  const fetchAll=(async()=>{if(typeof sb==='undefined')throw 0;
    const [sv,th,hr,bz]=await Promise.all([sb.from('services').select('*,service_images(url,sort_order)').eq('is_active',true).order('sort_order'),sb.from('therapists').select('*,therapist_services(service_id)').eq('is_active',true).order('sort_order'),sb.from('business_hours').select('*'),sb.from('settings').select('value').eq('key','business').maybeSingle()]);
    if(sv.error||th.error||!sv.data.length)throw 0;const d={services:sv.data.map(mapS),therapists:th.data.map(mapT),hours:hr.error?null:hr.data,biz:bz.error||!bz.data?null:bz.data.value};Samantha.set('cat',d);return d})();
  fetchAll.catch(()=>{});
  const c=Samantha.get('cat',null);let d=null;
  try{d=await Promise.race([fetchAll,new Promise((_,r)=>setTimeout(r,c?1200:4000))])}catch(e){d=c}
  if(d){Samantha.services=d.services;Samantha.therapists=d.therapists;Samantha.hours=Samantha.mkHours(d.hours);Samantha.biz=d.biz||{};if(Samantha.biz.whatsapp)Samantha.WA=String(Samantha.biz.whatsapp).replace(/\D/g,'')}
  await Promise.race([sp,new Promise(r=>setTimeout(r,3500))]);
})();
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/service-worker.js').catch(()=>{}));
// Bottom tab bar: slides away while scrolling down, returns on scroll up
(()=>{const run=()=>{const bar=document.querySelector('.tabs');if(!bar)return;
  const st=document.createElement('style');
  st.textContent='.tabs{transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .35s}.tabs.away{transform:translateX(-50%) translateY(calc(100% + 2rem + env(safe-area-inset-bottom)));opacity:0;pointer-events:none}';
  document.head.appendChild(st);
  const last=new WeakMap();let tick=false,tgt=null;
  const set=h=>bar.classList.toggle('away',h);
  const update=()=>{tick=false;
    const el=tgt===document||tgt===document.documentElement||tgt===document.body?document.scrollingElement:tgt;if(!el)return;
    const y=el.scrollTop,p=last.has(el)?last.get(el):y,d=y-p;
    if(y<80||el.scrollHeight-y-el.clientHeight<60)set(false);   // top or bottom of the page: always show
    else if(d>8)set(true);else if(d<-8)set(false);
    if(Math.abs(d)>8||y<80||!last.has(el))last.set(el,y)};
  addEventListener('scroll',e=>{tgt=e.target;if(!tick){tick=true;requestAnimationFrame(update)}},{passive:true,capture:true});
  bar.addEventListener('focusin',()=>set(false));
};
document.readyState==='loading'?addEventListener('DOMContentLoaded',run):run()})();
