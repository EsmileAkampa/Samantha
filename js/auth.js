const $=s=>document.querySelector(s),S=Samantha,qs=new URLSearchParams(location.search),root=document.documentElement;
let mode=qs.get('tab')||(S.get('hasacct',0)?'in':'up'),busy=false;
// Mood picked on the intro screen, saved for the booking page (read it with Samantha.get('pickmood','')).
const pick=qs.get('mood');if(/^(unwind|release|renew)$/i.test(pick||''))S.set('pickmood',pick[0].toUpperCase()+pick.slice(1).toLowerCase());
const COPY={in:['Welcome back','Sign in to see your bookings.','Sign in'],up:['Create your account','Keep your bookings and details safe.','Create account'],forgot:['Reset password','We will email you a link.','Send reset link'],reset:['New password','Choose a new password.','Save password']};
// l label, t input type, m inputmode, c autocapitalize, a autocomplete, p placeholder
const F={email:{l:'EMAIL',t:'email',m:'email',p:'you@example.com'},password:{l:'PASSWORD',t:'password'},name:{l:'FULL NAME',t:'text',m:'text',c:'words',a:'name'},phone:{l:'PHONE OR WHATSAPP',t:'tel',m:'tel',a:'tel',p:'+256 ...'},npw:{l:'NEW PASSWORD',t:'password',a:'new-password'}};
const SETS={in:['email','password'],up:['name','phone','email','password'],forgot:['email'],reset:['npw']};
// Password managers need "username" on the sign-in email and "new-password" when creating or resetting.
const auto=(k,m)=>k==='email'?(m==='in'?'username':'email'):k==='password'?(m==='up'?'new-password':'current-password'):F[k].a;
const msg=(t,ok)=>{const m=$('#msg');m.textContent=t||'';m.className='au-msg'+(ok?' ok':'')};
const fe=(k,t)=>{const e=$('#e-'+k),i=$('#i-'+k);if(e)e.textContent=t||'';if(i)i.setAttribute('aria-invalid',t?'true':'false')};
function view(m){mode=m;msg('');const c=COPY[m];$('#h').textContent=c[0];$('#sub').textContent=c[1];$('#go').textContent=c[2];
  $('#tabs').classList.toggle('off',m==='forgot'||m==='reset');document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===m));
  $('#forgot').style.display=m==='in'?'':'none';document.querySelector('.au-alt').hidden=!(m==='in'||m==='up');
  $('#fields').innerHTML=SETS[m].map((k,n,a)=>{const f=F[k],pw=f.t==='password';
    return `<label class="fl"><span>${f.l}</span>${pw?'<div class="pw">':''}<input id="i-${k}" name="${k==='npw'?'password':k}" type="${f.t}" autocomplete="${auto(k,m)}"${f.m?` inputmode="${f.m}"`:''} autocapitalize="${f.c||'none'}" spellcheck="false" enterkeyhint="${n<a.length-1?'next':'go'}" placeholder="${f.p||''}" aria-describedby="e-${k}">${pw?'<button type="button" class="tg" aria-label="Show password">Show</button></div>':''}<small class="fe" id="e-${k}"></small></label>`}).join('')}
$('#fields').onclick=e=>{if(e.target.classList.contains('tg')){const i=e.target.previousElementSibling,hide=i.type==='password';i.type=hide?'text':'password';e.target.textContent=hide?'Hide':'Show';e.target.setAttribute('aria-label',hide?'Hide password':'Show password')}};
$('#fields').addEventListener('input',e=>{if(e.target.id){fe(e.target.id.slice(2),'');msg('')}});
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b&&!busy)view(b.dataset.t)};
$('#forgot').onclick=()=>{if(!busy)view('forgot')};
const v=k=>($('#i-'+k)||{value:''}).value.trim();
// Returns a specific message for one field, or '' when it is fine.
const check=k=>{const x=v(k);
  if(k==='name')return x.length<2?'Enter your full name.':'';
  if(k==='phone')return x.replace(/\D/g,'').length<7?'Enter a phone number with at least 7 digits.':'';
  if(k==='email')return !x?'Enter your email.':/^\S+@\S+\.\S+$/.test(x)?'':'That email doesn’t look right. Check for typos.';
  if(k==='password'&&mode==='in')return x?'':'Enter your password.';
  return x.length<6?(x?'Use at least 6 characters.':'Enter a password.'):''};
const nice=m=>/invalid login/i.test(m)?'Email or password is incorrect.':/already|registered|exists/i.test(m)?'EXISTS':/not confirmed/i.test(m)?'Please confirm your email first. Check your inbox for the link.':/different from/i.test(m)?'Choose a password you haven’t used before.':/signups? (not allowed|disabled)/i.test(m)?'Sign-ups are paused right now. Please try again later.':/at least|weak/i.test(m)?'Please use a password of at least 6 characters.':/rate|too many/i.test(m)?'Too many attempts. Please wait a moment.':/network|fetch/i.test(m)?'No connection. Please try again.':m;
// Loading state: disabled button with spinner, so a second tap can never send twice.
function load(on){const go=$('#go');go.disabled=on;go.classList.toggle('busy',on);go.textContent=on?'Please wait…':COPY[mode][2];$('#f').setAttribute('aria-busy',on);$('#guest').disabled=on}
async function afterAuth(){let staff=false;try{const u=(await sb.auth.getUser()).data.user,{data:p}=await sb.from('profiles').select('*').eq('id',u.id).single();
  if(p){staff=['admin','staff'].includes(p.role);S.set('role',staff?p.role:'');S.set('fullname',p.full_name||'');S.set('name',(p.full_name||'').split(' ')[0]);S.set('phone',p.phone||'');S.set('email',u.email||'');
    S.set('prefs',{pressure:p.pressure_pref||'Medium',therapist:p.preferred_therapist_id||0,notes:p.health_notes||''});S.set('settings',{remind:p.notify_reminders,offers:p.notify_offers})}}catch(e){}
  await S.syncBookings();S.set('hasacct',1);location.replace(staff?'../admin/dashboard.html':'home.html')}
$('#f').onsubmit=async e=>{e.preventDefault();if(busy)return;msg('');
  let first=null;SETS[mode].forEach(k=>{const t=check(k);fe(k,t);if(t&&!first)first=k});
  if(first)return $('#i-'+first).focus();
  if(!navigator.onLine)return msg('You are offline. Check your connection and try again.');
  const email=v('email'),pw=v('password');let keep=false;busy=true;load(true);
  try{
    if(mode==='in'){const r=await sb.auth.signInWithPassword({email,password:pw});if(r.error)throw r.error;keep=true;return afterAuth()}
    if(mode==='forgot'){const r=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(r.error)throw r.error;return msg('Check your email for the reset link. It can take a minute to arrive.',1)}
    if(mode==='reset'){const r=await sb.auth.updateUser({password:v('npw')});if(r.error)throw r.error;keep=true;return afterAuth()}
    // sign up: upgrade the guest session so earlier bookings stay with the new account
    const name=v('name'),phone=v('phone');let u=(await sb.auth.getSession()).data.session;u=u?u.user:await ensureSession();
    if(u.is_anonymous){let r=await sb.auth.updateUser({email,data:{full_name:name,phone}});if(r.error)throw r.error;
      if((await sb.auth.getUser()).data.user.is_anonymous)return msg('We sent a link to '+email+'. Open it to finish creating your account.',1);
      r=await sb.auth.updateUser({password:pw});if(r.error)throw r.error}
    else{const r=await sb.auth.signUp({email,password:pw,options:{data:{full_name:name,phone}}});if(r.error)throw r.error}
    const id=(await sb.auth.getUser()).data.user.id;await sb.from('profiles').update({full_name:name,phone,email}).eq('id',id);keep=true;return afterAuth()
  }catch(err){const t=nice(err.message||'');
    if(t==='EXISTS'){msg('That email already has an account. Taking you to sign in…');setTimeout(()=>{view('in');$('#i-email').value=email;$('#i-password').focus()},900)}
    else msg(t||'Something went wrong. Please try again.')}
  finally{if(!keep){busy=false;load(false)}}};
async function guest(){if(busy)return;busy=true;const g=$('#guest');g.disabled=true;g.textContent='Opening…';try{await ensureSession()}catch(e){}location.replace('home.html')}
$('#guest').onclick=guest;

// Keyboard: keep the focused field in view, and pad the page on browsers that overlay the keyboard (iOS).
addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches('input'))setTimeout(()=>e.target.scrollIntoView({block:'center',behavior:'smooth'}),300)});
const vv=window.visualViewport;if(vv){const kb=()=>root.style.setProperty('--kb',Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px');vv.addEventListener('resize',kb);vv.addEventListener('scroll',kb)}

// Start: signed-in people go straight home, "?guest=1" from the intro opens guest mode, everyone else sees the form.
(async()=>{view(mode);const show=()=>root.classList.remove('au-wait');
  try{sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY'){view('reset');show()}});
    const s=(await sb.auth.getSession()).data.session;
    if(!/type=recovery/.test(location.hash)){
      if(s&&!s.user.is_anonymous)return afterAuth();
      if(qs.get('guest')==='1')return guest()}}catch(e){}
  show()})();
