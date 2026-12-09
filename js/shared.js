// Mock data for prototyping. Replace with a backend later.
const Samantha={
  services:[
    {id:1,name:'Signature Aromatherapy',mins:60,price:120},
    {id:2,name:'Deep Tissue Restore',mins:90,price:160},
    {id:3,name:'Hot Stone Ritual',mins:75,price:150}],
  therapists:[{id:1,name:'Elena'},{id:2,name:'Mira'},{id:3,name:'Sofia'}],
  get:(k,d)=>{try{return JSON.parse(localStorage.getItem('sam_'+k))??d}catch(e){return d}},
  set:(k,v)=>{try{localStorage.setItem('sam_'+k,JSON.stringify(v))}catch(e){}}
};
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/service-worker.js').catch(()=>{}));
