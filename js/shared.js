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
const mapT=t=>({id:t.id,name:t.name,spec:t.specialty||'',free:true,photo:t.photo_url||''});
// Bookings: Supabase is the source of truth. We copy the guest's own bookings into local storage so every page can read them quickly.
Samantha.syncBookings=async()=>{try{if(typeof sb==='undefined')return;await ensureSession();
  const {data,error}=await sb.from('bookings').select('*').in('status',['pending','confirmed','completed']).order('starts_at');if(error)throw error;
  Samantha.set('bookings',data.map(b=>({id:b.id,ref:b.ref,serviceId:b.service_id,therapistId:b.therapist_id,when:b.starts_at,name:b.customer_name,phone:b.customer_phone,pressure:b.pressure,notes:b.notes,promo:b.promo_code||'',total:b.total_ugx,status:b.status})))}catch(e){}};
Samantha.ready=(async()=>{
  const sp=Samantha.syncBookings();
  const fetchAll=(async()=>{if(typeof sb==='undefined')throw 0;
    const [sv,th]=await Promise.all([sb.from('services').select('*,service_images(url,sort_order)').eq('is_active',true).order('sort_order'),sb.from('therapists').select('*').eq('is_active',true).order('sort_order')]);
    if(sv.error||th.error||!sv.data.length)throw 0;const d={services:sv.data.map(mapS),therapists:th.data.map(mapT)};Samantha.set('cat',d);return d})();
  fetchAll.catch(()=>{});
  const c=Samantha.get('cat',null);let d=null;
  try{d=await Promise.race([fetchAll,new Promise((_,r)=>setTimeout(r,c?1200:4000))])}catch(e){d=c}
  if(d){Samantha.services=d.services;Samantha.therapists=d.therapists}
  await Promise.race([sp,new Promise(r=>setTimeout(r,3500))]);
})();
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/service-worker.js').catch(()=>{}));
