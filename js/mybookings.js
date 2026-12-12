Samantha.ready.then(()=>{
const $=s=>document.querySelector(s),S=Samantha,IMG='../../assets/images/',p2=n=>String(n).padStart(2,'0');
const money=n=>'UGX '+Math.round(n).toLocaleString('en-US'),fmt=d=>d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}),dl=d=>d.toLocaleDateString([], {weekday:'long',day:'numeric',month:'long'});
const pic=(f)=>`<img src="${S.img(f)}" alt="" loading="lazy" onerror="this.remove()">`;
let tab='up',cur=null;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
if(new URLSearchParams(location.search).has('demo')){const d=(n,h)=>{const x=new Date();x.setDate(x.getDate()+n);x.setHours(h,0,0,0);return x.toISOString()};
  S.set('bookings',[{id:1,ref:'SAM-4F7K2',serviceId:2,therapistId:1,when:d(1,16),pressure:'Firm',notes:'Tight left shoulder',total:220000},{id:2,ref:'SAM-9QL3A',serviceId:1,therapistId:3,when:d(-6,11),total:150000},{id:3,ref:'SAM-2MZ8C',serviceId:3,therapistId:1,when:d(-21,15),total:200000}])}
const all=()=>S.get('bookings',[]).map(b=>{const s=S.services.find(x=>x.id===b.serviceId)||{name:'Treatment',mins:60,price:0},d=new Date(b.when);
  return {...b,s,t:S.therapists.find(x=>x.id===b.therapistId)||{name:'Our team'},d,e:new Date(d.getTime()+s.mins*6e4),ref:b.ref||'SAM-'+b.id.toString(36).toUpperCase().slice(-5)}});
const count=b=>{const ms=b.d-Date.now();if(ms<=0)return 'In progress';const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);return d?`In ${d}d ${h}h`:h?`In ${h}h ${m}m`:`In ${m} min`};
function render(){const now=Date.now(),a=all(),up=a.filter(b=>b.e>now).sort((x,y)=>x.d-y.d),past=a.filter(b=>b.e<=now).sort((x,y)=>y.d-x.d);
  document.querySelectorAll('#seg button').forEach(x=>x.classList.toggle('on',x.dataset.t===tab));
  $('#stats').className=past.length?'stats':'';$('#stats').innerHTML=past.length?`<div><b>${past.length}</b><small>VISITS</small></div><div><b>${Math.round(past.reduce((n,b)=>n+b.s.mins,0)/60*10)/10}</b><small>HOURS OF CALM</small></div><div><b>${(Object.entries(past.reduce((o,b)=>(o[b.s.name]=(o[b.s.name]||0)+1,o),{})).sort((x,y)=>y[1]-x[1])[0]||['-'])[0].split(' ')[0]}</b><small>FAVOURITE</small></div>`:'';
  const L=$('#list');
  if(tab==='up')L.innerHTML=up.length?up.map(b=>`<article class="tk"><div class="tk-img">${pic(b.s.img||'service'+b.serviceId+'.jpg')}<span class="cd">${count(b)}</span><div class="dt"><b>${b.d.getDate()}</b><span>${b.d.toLocaleDateString([], {month:'short'}).toUpperCase()} · ${fmt(b.d)}</span></div></div>
   <div class="tk-b"><h3>${b.s.name}</h3><p>${dl(b.d)}<br>with ${b.t.name} · ${b.s.mins} min</p><span class="ref">${b.ref}</span>
   <div class="tk-a"><a class="ghost" href="booking.html?reschedule=${b.id}">Reschedule</a><button class="danger" data-a="cancel" data-id="${b.id}">Cancel</button><button class="ic" data-a="ics" data-id="${b.id}" aria-label="Add to calendar">+Cal</button><a class="ic w" target="_blank" rel="noopener" aria-label="WhatsApp" href="${S.wa(`Hello Samantha, regarding my booking ${b.ref} (${b.s.name}, ${dl(b.d)} at ${fmt(b.d)}).`)}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.2A9.5 9.5 0 1 0 12 2.5z"/></svg></a></div>
   <details><summary>Booking details</summary><p>Pressure: ${b.pressure||'Medium'}${b.notes?'<br>Notes: '+b.notes:''}<br>Total: ${money(b.total||b.s.price)}</p></details></div></article>`).join(''):'<div class="empty2"><h2>Nothing booked yet</h2><p>Your next quiet hour is a few taps away.</p><a class="solid" href="booking.html">Book now</a></div>';
  else L.innerHTML=past.length?past.map(b=>`<div class="pc"><span class="th">${pic(b.s.img||'service'+b.serviceId+'.jpg')}</span><div><b>${b.s.name}</b><small>${b.d.toLocaleDateString([], {day:'numeric',month:'short',year:'numeric'})} · ${b.t.name}</small></div><button class="ghost" data-a="again" data-id="${b.id}">Book again</button></div>`).join(''):'<div class="empty2"><h2>No visits yet</h2><p>Your history will gather here.</p></div>';
  const n=past.length,k=n%5;$('#loy').innerHTML=`<div class="loy"><h2>Loyalty</h2><div class="pips">${[1,2,3,4,5].map(i=>`<i class="${n&&(k===0||i<=k)?'on':''}"></i>`).join('')}</div><p>${n&&k===0?'Your complimentary 30-minute scalp and foot add-on is waiting. Ask us on WhatsApp.':`${5-k} more visit${5-k>1?'s':''} to a complimentary 30-minute scalp and foot add-on.`}</p></div>`}
$('#seg').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;render()}};
$('#list').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const x=all().find(y=>y.id==b.dataset.id);if(!x)return;
  if(b.dataset.a==='again'){S.set('selected',{serviceId:x.serviceId,therapistId:x.therapistId});location.href='booking.html'}
  if(b.dataset.a==='cancel'){cur=x;const soon=x.d-Date.now()<864e5;$('#cn').innerHTML=soon?'This is within 24 hours of your visit. Please also let us know on <a style="color:var(--jade)" target="_blank" rel="noopener" href="'+S.wa('Hello Samantha, I need to cancel booking '+x.ref+'.')+'">WhatsApp</a>.':'Your time will be released for other guests.';$('#cd').showModal()}
  if(b.dataset.a==='ics'){const f=d=>d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate())+'T'+p2(d.getHours())+p2(d.getMinutes())+'00';
    const c=`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nUID:${x.ref}@samantha\r\nDTSTART:${f(x.d)}\r\nDTEND:${f(x.e)}\r\nSUMMARY:${x.s.name} at Samantha Spa\r\nLOCATION:12 Rosewood Lane\r\nEND:VEVENT\r\nEND:VCALENDAR`;
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([c],{type:'text/calendar'}));a.download='samantha-booking.ics';a.click()}};
$('#keep').onclick=()=>$('#cd').close();
$('#yes').onclick=()=>{S.set('bookings',S.get('bookings',[]).filter(b=>b.id!==cur.id));$('#cd').close();render();toast('Booking cancelled')};
render();setInterval(render,6e4);
});
