const $=s=>document.querySelector(s),S=Samantha,qs=new URLSearchParams(location.search);
let mode=qs.get('tab')||(S.get('hasacct',0)?'in':'up');
const COPY={in:['Welcome back','Sign in to see your bookings.','Sign in'],up:['Create your account','Keep your bookings and details safe.','Create account'],forgot:['Reset password','We will email you a link.','Send reset link'],reset:['New password','Choose a new password.','Save password']};
const F={email:['EMAIL','email','email','you@example.com'],password:['PASSWORD','password','current-password',''],name:['FULL NAME','text','name',''],phone:['PHONE OR WHATSAPP','tel','tel','+256 ...'],npw:['NEW PASSWORD','password','new-password','']};
const SETS={in:['email','password'],up:['name','phone','email','password'],forgot:['email'],reset:['npw']};
const msg=(t,ok)=>{const m=$('#msg');m.textContent=t||'';m.className='au-msg'+(ok?' ok':'')};
function view(m){mode=m;msg('');const c=COPY[m];$('#h').textContent=c[0];$('#sub').textContent=c[1];$('#go').textContent=c[2];
  $('#tabs').classList.toggle('off',m==='forgot'||m==='reset');document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===m));
  $('#forgot').style.display=m==='in'?'':'none';
  $('#fields').innerHTML=SETS[m].map(k=>{const f=F[k],pw=f[1]==='password';return `<label class="fl"><span>${f[0]}</span>${pw?'<div class="pw">':''}<input id="i-${k}" type="${f[1]}" autocomplete="${f[2]}" placeholder="${f[3]}">${pw?'<button type="button" class="tg">Show</button></div>':''}</label>`}).join('')}
$('#fields').onclick=e=>{if(e.target.classList.contains('tg')){const i=e.target.previousElementSibling;i.type=i.type==='password'?'text':'password';e.target.textContent=i.type==='password'?'Show':'Hide'}};
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b)view(b.dataset.t)};
$('#forgot').onclick=()=>view('forgot');
const v=k=>($('#i-'+k)||{value:''}).value.trim();
const nice=m=>/invalid login/i.test(m)?'Email or password is incorrect.':/already|registered|exists/i.test(m)?'EXISTS':/at least|weak/i.test(m)?'Please use a password of at least 6 characters.':/rate|too many/i.test(m)?'Too many attempts. Please wait a moment.':/network|fetch/i.test(m)?'No connection. Please try again.':m;
async function afterAuth(){try{const u=(await sb.auth.getUser()).data.user,{data:p}=await sb.from('profiles').select('*').eq('id',u.id).single();
  if(p){S.set('fullname',p.full_name||'');S.set('name',(p.full_name||'').split(' ')[0]);S.set('phone',p.phone||'');S.set('email',u.email||'');
    S.set('prefs',{pressure:p.pressure_pref||'Medium',therapist:p.preferred_therapist_id||0,notes:p.health_notes||''});S.set('settings',{remind:p.notify_reminders,offers:p.notify_offers})}}catch(e){}
  await S.syncBookings();S.set('hasacct',1);location.replace('home.html')}
$('#f').onsubmit=async e=>{e.preventDefault();msg('');const go=$('#go'),label=go.textContent;
  const email=v('email'),pw=v('password');
  if(mode==='in'&&(!email||!pw))return msg('Enter your email and password.');
  if(mode==='forgot'&&!email)return msg('Enter your email.');
  if(mode==='up'){if(v('name').length<2)return msg('Please enter your name.');if(v('phone').replace(/\D/g,'').length<7)return msg('Please enter a valid phone number.');if(!/^\S+@\S+\.\S+$/.test(email))return msg('Please enter a valid email.');if(pw.length<6)return msg('Password must be at least 6 characters.')}
  if(mode==='reset'&&v('npw').length<6)return msg('Password must be at least 6 characters.');
  go.disabled=true;go.textContent='Please wait...';
  try{
    if(mode==='in'){const r=await sb.auth.signInWithPassword({email,password:pw});if(r.error)throw r.error;return afterAuth()}
    if(mode==='forgot'){const r=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(r.error)throw r.error;msg('Check your email for the reset link.',1);go.textContent=label;return}
    if(mode==='reset'){const r=await sb.auth.updateUser({password:v('npw')});if(r.error)throw r.error;return afterAuth()}
    // sign up: upgrade the guest session so earlier bookings stay with the new account
    const name=v('name'),phone=v('phone');let u=(await sb.auth.getSession()).data.session;u=u?u.user:await ensureSession();
    if(u.is_anonymous){let r=await sb.auth.updateUser({email,data:{full_name:name,phone}});if(r.error)throw r.error;
      if((await sb.auth.getUser()).data.user.is_anonymous){msg('We sent a link to '+email+'. Open it to finish creating your account.',1);go.textContent=label;go.disabled=false;return}
      r=await sb.auth.updateUser({password:pw});if(r.error)throw r.error}
    else{const r=await sb.auth.signUp({email,password:pw,options:{data:{full_name:name,phone}}});if(r.error)throw r.error}
    const id=(await sb.auth.getUser()).data.user.id;await sb.from('profiles').update({full_name:name,phone,email}).eq('id',id);afterAuth()
  }catch(err){const t=nice(err.message||'');if(t==='EXISTS'){msg('That email already has an account. Please sign in.');setTimeout(()=>view('in'),900)}else msg(t||'Something went wrong. Please try again.');go.textContent=label}
  go.disabled=false};
$('#guest').onclick=async()=>{$('#guest').disabled=true;try{await ensureSession()}catch(e){}location.replace('home.html')};
(async()=>{view(mode);
  try{sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY')view('reset')});
    const s=(await sb.auth.getSession()).data.session;
    if(s&&!s.user.is_anonymous&&!/type=recovery/.test(location.hash))location.replace('home.html')}catch(e){}})();
