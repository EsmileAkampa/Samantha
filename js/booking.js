Samantha.ready.then(()=>{
const $=s=>document.querySelector(s),S=Samantha,OPEN=10,CLOSE=21,STEP=30,IMG='../../assets/images/';
const p2=n=>String(n).padStart(2,'0'),key=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const fmt=m=>{const h=Math.floor(m/60);return (h%12||12)+':'+p2(m%60)+' '+(h>=12?'PM':'AM')};
const hs=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)};
const money=n=>'UGX '+Math.round(n).toLocaleString('en-US'),pic=(f,a)=>`<img src="${S.img(f)}" alt="${a}" onerror="this.remove()">`;
const q=new URLSearchParams(location.search),rid=+q.get('reschedule')||0;
const sel=S.get('selected',{}),old=S.get('bookings',[]).find(b=>b.id===rid);
const st={svc:old?old.serviceId:sel.serviceId||0,th:old?old.therapistId:(sel.therapistId??null),day:null,time:null,pr:S.get('prefs',{}).pressure||'Medium',promo:'',name:S.get('name',''),phone:S.get('phone',''),notes:S.get('prefs',{}).notes||'',step:0};
st.step=old?2:!st.svc?0:st.th===null?1:2;
const svcO=()=>S.services.find(s=>s.id===st.svc),thO=id=>S.therapists.find(t=>t.id===id);
const dur=()=>svcO()?svcO().mins:60,disc=()=>st.promo.trim().toUpperCase()==='WELCOME15'?.15:0,total=()=>svcO()?svcO().price*(1-disc()):0;
const dlabel=k=>new Date(k+'T00:00').toLocaleDateString([], {weekday:'long',day:'numeric',month:'long'});
function free(t,k,m){const own=S.get('bookings',[]).some(b=>{if(b.id===rid)return false;const d=new Date(b.when);if(key(d)!==k)return false;
  const s=d.getHours()*60+d.getMinutes(),e=s+(S.services.find(x=>x.id===b.serviceId)||{mins:60}).mins;return m<e&&m+dur()>s});return !own&&hs(k+m+t)%4!==0}
function ok(k,m){const n=new Date();if(k===key(n)&&m<n.getHours()*60+n.getMinutes()+60)return false;
  return st.th>0?free(st.th,k,m):S.therapists.some(t=>free(t.id,k,m))}
const slotsOf=k=>{const a=[];for(let m=OPEN*60;m+dur()<=CLOSE*60;m+=STEP)a.push([m,ok(k,m)]);return a};
const valid=()=>[!!st.svc,st.th!==null,!!st.day&&st.time!==null,st.name.trim().length>1&&st.phone.replace(/\D/g,'').length>=7][st.step];
const ctx=()=>{const s=svcO(),t=thO(st.th);let m='Hello Samantha, ';if(!s)return m+'I would like to make an enquiry.';m+="I'd like to book "+s.name;
  if(t)m+=' with '+t.name;if(st.day&&st.time!==null)m+=' on '+dlabel(st.day)+' at '+fmt(st.time);return m+'. Could you help me?'};
const TT=['Choose a treatment','Choose your therapist','Pick a day and time','Your details'];
function chrome(){$('#stp').textContent='STEP '+(st.step+1)+' OF 4';$('#ttl').textContent=old?'Reschedule':'Book your visit';
  document.querySelectorAll('.prog i').forEach((i,n)=>i.classList.toggle('on',n<=st.step));
  $('#go').textContent=st.step===3?(old?'Confirm change':'Confirm booking'):'Continue';$('#go').disabled=!valid();
  $('#bs').textContent=svcO()?svcO().name+' · '+dur()+' min':'Nothing selected yet';$('#bt').textContent=svcO()?money(total()):'';$('#wa').href=S.wa(ctx())}
function sum(){const s=svcO();if(!s||!$('#sum'))return;$('#sum').innerHTML=`<div><span>${s.name}</span><span>${money(s.price)}</span></div><div><span>${dlabel(st.day)}, ${fmt(st.time)}</span><span>${s.mins} min</span></div>`+
  (disc()?`<div><span>Welcome offer</span><span>-${money(s.price*disc())}</span></div>`:'')+`<div class="tot"><span>Total</span><span>${money(total())}</span></div>`}
function render(){const v=$('#view');let h=`<h2 class="view-h">${TT[st.step]}</h2>`;
  if(st.step===0)h+='<p class="sub">Each one is a quiet hour well spent.</p>'+S.services.map(s=>`<button class="opt ${st.svc===s.id?'on':''}" data-a="svc" data-v="${s.id}"><span class="th2">${pic(s.img||'service'+s.id+'.jpg',s.name)}</span><span class="ot"><b>${s.name}</b><small>${s.tag}</small></span><span class="pr">${money(s.price)}<small>${s.mins} min</small></span></button>`).join('');
  if(st.step===1)h+='<p class="sub">Choose someone, or let us match you.</p><button class="opt '+(st.th===0?'on':'')+'" data-a="th" data-v="0"><span class="th2 round any">&#10022;</span><span class="ot"><b>First available</b><small>More times to choose from</small></span></button>'+
    S.therapists.map(t=>`<button class="opt ${st.th===t.id?'on':''}" data-a="th" data-v="${t.id}"><span class="th2 round">${t.name[0]}${pic(t.photo||'therapist'+t.id+'.jpg',t.name)}</span><span class="ot"><b>${t.name}</b><small>${t.spec}</small></span></button>`).join('');
  if(st.step===2){if(!st.day){for(let i=0;i<14&&!st.day;i++){const d=new Date();d.setDate(d.getDate()+i);if(slotsOf(key(d)).some(x=>x[1]))st.day=key(d)}}
    let ds='';for(let i=0;i<14;i++){const d=new Date();d.setDate(d.getDate()+i);const k=key(d);ds+=`<button class="day ${st.day===k?'on':''}" data-a="day" data-v="${k}">${d.toLocaleDateString([], {weekday:'short'})}<b>${d.getDate()}</b>${d.toLocaleDateString([], {month:'short'})}</button>`}
    const sl=st.day?slotsOf(st.day):[];h+=`<div class="days">${ds}</div>`+(sl.some(x=>x[1])?'<div class="slots">'+sl.map(([m,a])=>`<button class="slot ${st.time===m?'on':''} ${a?'':'off'}" ${a?'':'disabled'} data-a="time" data-v="${m}">${fmt(m)}</button>`).join('')+'</div>':'<p class="none">Fully booked this day. Try another, or <a href="'+S.wa('Hello Samantha, are there any cancellations for '+(svcO()?svcO().name:'a treatment')+'?')+'" style="color:var(--jade)">ask us on WhatsApp</a>.</p>')}
  if(st.step===3)h+=`<p class="sub">${dlabel(st.day)} at ${fmt(st.time)}</p><label class="f"><span>NAME</span><input id="name" autocomplete="name" value="${st.name}"></label><label class="f"><span>WHATSAPP OR PHONE</span><input id="phone" type="tel" autocomplete="tel" placeholder="+256 ..." value="${st.phone}"></label>
    <div class="f"><span>PRESSURE</span></div><div class="chips2">${['Light','Medium','Firm'].map(x=>`<button data-a="pr" data-v="${x}" class="${st.pr===x?'on':''}">${x}</button>`).join('')}</div>
    <label class="f"><span>ANYTHING WE SHOULD KNOW?</span><textarea id="notes" rows="2" placeholder="Injuries, allergies, preferences">${st.notes}</textarea></label>
    <label class="f"><span>OFFER CODE</span><input id="promo" placeholder="WELCOME15" value="${st.promo}"></label><div class="sum" id="sum"></div>`;
  v.innerHTML=h;sum();chrome();const on=v.querySelector('.day.on');if(on)on.scrollIntoView({inline:'center',block:'nearest'})}
$('#view').onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const a=b.dataset.a,x=b.dataset.v;
  if(a==='svc'){st.svc=+x;st.time=null}if(a==='th'){st.th=+x;st.time=null}if(a==='day'){st.day=x;st.time=null}if(a==='time')st.time=+x;if(a==='pr')st.pr=x;
  if(a==='svc'||a==='th'){render();setTimeout(()=>{if(valid()){st.step++;render()}},350)}else render()};
$('#view').oninput=e=>{const m={name:'name',phone:'phone',notes:'notes',promo:'promo'}[e.target.id];if(m){st[m]=e.target.value;sum();chrome()}};
$('#back').onclick=()=>st.step?(st.step--,render()):history.length>1?history.back():location.href='home.html';
$('#go').onclick=()=>{if(!valid())return;if(st.step<3){st.step++;render();scrollTo(0,0);return}confirm2()};
function confirm2(){const k=st.day,m=st.time,d=new Date(+k.slice(0,4),+k.slice(5,7)-1,+k.slice(8),Math.floor(m/60),m%60);
  const tid=st.th>0?st.th:(S.therapists.find(t=>free(t.id,k,m))||S.therapists[0]).id,id=old?old.id:Date.now(),ref='SAM-'+id.toString(36).toUpperCase().slice(-5);
  const b={id,ref,serviceId:st.svc,therapistId:tid,when:d.toISOString(),name:st.name,phone:st.phone,pressure:st.pr,notes:st.notes,promo:disc()?'WELCOME15':'',total:total()};
  S.set('bookings',S.get('bookings',[]).filter(x=>x.id!==id).concat(b));S.set('name',st.name.trim().split(' ')[0]);S.set('phone',st.phone);S.set('selected',{});done(b,d)}
function done(b,d){const s=svcO(),t=thO(b.therapistId),e=new Date(d.getTime()+s.mins*6e4),f=x=>x.getFullYear()+p2(x.getMonth()+1)+p2(x.getDate())+'T'+p2(x.getHours())+p2(x.getMinutes())+'00';
  const msg=`Hello Samantha, my booking ${b.ref} is set: ${s.name} with ${t.name}, ${dlabel(key(d))} at ${fmt(d.getHours()*60+d.getMinutes())}. Name: ${b.name}.`;
  ['#bar','#prog','.bk-top','#wa'].forEach(x=>$(x).style.display='none');
  $('#view').innerHTML=`<div class="done"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="48"/><path d="M38 61l15 15 29-31"/></svg><h2>${old?'Rescheduled.':"You're booked."}</h2><p>${s.name} with ${t.name}<br>${dlabel(key(d))}, ${fmt(d.getHours()*60+d.getMinutes())}</p><p class="ref">${b.ref}</p>
  <div class="row"><a class="solid" target="_blank" rel="noopener" href="${S.wa(msg)}">Confirm on WhatsApp</a><button class="ghost" id="ics">Add to calendar</button><a class="ghost" href="home.html">Back to home</a></div></div>`;scrollTo(0,0);
  $('#ics').onclick=()=>{const c=`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nUID:${b.ref}@samantha\r\nDTSTART:${f(d)}\r\nDTEND:${f(e)}\r\nSUMMARY:${s.name} at Samantha Spa\r\nLOCATION:12 Rosewood Lane\r\nEND:VEVENT\r\nEND:VCALENDAR`;
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([c],{type:'text/calendar'}));a.download='samantha-booking.ics';a.click()}}
render();
});
