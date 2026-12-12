Samantha.ready.then(()=>{
const $=s=>document.querySelector(s),S=Samantha,IMG='../../assets/images/',money=n=>'UGX '+Math.round(n).toLocaleString('en-US');
const TONE={1:'#1c6b5c',2:'#1f4f66',3:'#6b4f2a',4:'#3b5a6b',5:'#5a4a3a'};
const FAQ=[['What should I wear?','Whatever feels comfortable. You are draped with towels throughout and only the area being worked on is uncovered.'],['Can I choose the pressure?','Always. Tell your therapist at any moment, or note it when you book.'],['How early should I arrive?','About 10 minutes before, so you can settle in with a cup of tea.'],['Can I change my time?','Yes. Reschedule from My bookings, or message us on WhatsApp.']];
const im=(f,c)=>`<img src="${S.img(f)}" alt="" ${c?`class="${c}" `:''}loading="lazy" onerror="this.remove()">`;
let mood='All',opened=false;
$('#moods').innerHTML=['All',...new Set(S.services.map(s=>s.mood).filter(Boolean))].map(m=>`<button data-m="${m}" class="${m==='All'?'on':''}">${m}</button>`).join('');
$('#guide').href=S.wa("Hello Samantha, I'm not sure which treatment suits me. Could you recommend one?");
function list(){$('#list').innerHTML=S.services.filter(s=>mood==='All'||s.mood===mood).map(s=>`<a class="tc rv" href="#t${s.id}" style="--tone:${TONE[s.id]||'#1c6b5c'}">${im(s.img||'service'+s.id+'.jpg')}<span class="no">0${s.id}</span><div class="tb"><small>${s.mood.toUpperCase()}</small><h3>${s.name}</h3><p>${s.tag}</p><span class="meta">${s.mins} min · ${money(s.price)}</span></div></a>`).join('');reveal()}
function reveal(){const r=document.querySelectorAll('.rv:not(.in)');if(!('IntersectionObserver' in window))return r.forEach(x=>x.classList.add('in'));
  const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.1});r.forEach(x=>io.observe(x))}
$('#moods').onclick=e=>{const b=e.target.closest('button');if(!b)return;mood=b.dataset.m;document.querySelectorAll('.moods button').forEach(x=>x.classList.toggle('on',x===b));list()};
function open(id){const s=S.services.find(x=>x.id==id);if(!s)return close();const p=S.services.find(x=>x.id!==s.id&&x.mood!==s.mood)||S.services.find(x=>x.id!==s.id);
  const sh=$('#sheet');sh.innerHTML=`<div class="gal">${im(s.img||'service'+s.id+'.jpg')}${(s.imgs&&s.imgs.length?s.imgs:[1,2,3].map(n=>`service${s.id}details${n}.jpeg`)).map(u=>im(u)).join('')}</div><div class="dots"></div>
  <div class="sb"><p class="mood">${s.mood.toUpperCase()}</p><h2>${s.name}</h2><p>${s.tag}</p>
  <div class="stats"><div><b>${s.mins}</b><small>MINUTES</small></div><div><b>${(s.price/1000)}K</b><small>UGX</small></div><div><b>${s.mood}</b><small>YOU WILL FEEL</small></div></div>
  <p>${s.desc}</p><h3>What is included</h3><ul>${s.inc.map(x=>`<li>${x}</li>`).join('')}</ul>
  <h3>Best for</h3><div class="cw">${s.best.map(x=>`<span class="chip">${x}</span>`).join('')}</div>
  <h3>Your journey</h3><div class="tl">${s.flow.map(f=>`<div><small>${f[1]} MIN</small><br>${f[0]}</div>`).join('')}</div>
  <h3>Pairs beautifully with</h3><button class="pair" data-p="${p.id}">${im(p.img||'service'+p.id+'.jpg')}<span><small>${p.mood.toUpperCase()}</small><b>${p.name}</b></span></button>
  <h3>Good to know</h3>${FAQ.map(f=>`<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div>`;
  $('.x').style.display='';$('.sbar').innerHTML=`<div><small>${s.mins} min</small><b>${money(s.price)}</b></div><a class="wa2" target="_blank" rel="noopener" aria-label="Ask on WhatsApp" href="${S.wa('Hello Samantha, I would like to know more about '+s.name+'.')}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.2A9.5 9.5 0 1 0 12 2.5z"/></svg></a><button class="solid" id="bk">Book this</button>`;
  $('#bk').onclick=()=>{S.set('selected',{serviceId:s.id});location.href='booking.html'};
  sh.scrollTop=0;sh.classList.add('open');document.body.classList.add('lock');
  const g=sh.querySelector('.gal'),d=sh.querySelector('.dots'),upd=()=>{const n=g.querySelectorAll('img').length,i=Math.round(g.scrollLeft/g.clientWidth);d.innerHTML=n>1?Array.from({length:n},(_,k)=>`<i class="${k===i?'on':''}"></i>`).join(''):''};
  g.onscroll=upd;setTimeout(upd,700);sh.querySelector('.pair').onclick=()=>{location.hash='t'+p.id}}
function close(){$('#sheet').classList.remove('open');document.body.classList.remove('lock')}
function route(){const m=location.hash.match(/^#t(\d+)$/);m?open(m[1]):close()}
$('#sheet').insertAdjacentHTML('afterend','<button class="x" id="x" aria-label="Back">&#8592;</button><div class="sbar"></div>');
$('#x').onclick=()=>{if(history.length>1&&location.hash)history.back();else{history.replaceState(null,'',location.pathname);close()}};
addEventListener('hashchange',route);list();route();
});
