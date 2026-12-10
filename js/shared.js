// Mock data for prototyping. Replace with a backend later.
// Prices are in UGX. Images: assets/images/service<id>.jpg and therapist<id>.jpg. Rename services below to match your photos.
const Samantha={
  services:[
    {id:1,name:'Signature Aromatherapy',mins:60,price:150000,tag:'Warm oils, slow strokes'},
    {id:2,name:'Deep Tissue Restore',mins:90,price:220000,tag:'Release stubborn tension'},
    {id:3,name:'Hot Stone Therapy',mins:75,price:200000,tag:'Heated basalt, deep calm'},
    {id:4,name:'Swedish Relaxation',mins:60,price:130000,tag:'Gentle, flowing, serene'},
    {id:5,name:'Body Scrub & Glow',mins:75,price:180000,tag:'Polish, hydrate, renew'}],
  therapists:[{id:1,name:'Elena',spec:'Aromatherapy',free:true},{id:2,name:'Mira',spec:'Deep tissue',free:false},{id:3,name:'Sofia',spec:'Hot stone',free:true}],
  WA:'256789675476',wa(t){return 'https://wa.me/'+this.WA+'?text='+encodeURIComponent(t)},
  get:(k,d)=>{try{return JSON.parse(localStorage.getItem('sam_'+k))??d}catch(e){return d}},
  set:(k,v)=>{try{localStorage.setItem('sam_'+k,JSON.stringify(v))}catch(e){}}
};
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/service-worker.js').catch(()=>{}));
