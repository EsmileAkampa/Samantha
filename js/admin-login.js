const $=s=>document.querySelector(s);let mode='in';
const msg=(t,ok)=>{const m=$('#msg');m.textContent=t||'';m.className='ad-msg'+(ok?' ok':'')};
const FIELDS={in:[['email','EMAIL','email','email'],['password','PASSWORD','password','current-password']],forgot:[['email','EMAIL','email','email']],reset:[['npw','NEW PASSWORD','password','new-password']]};
const COPY={in:['Staff sign in','For the team only.','Sign in','Forgot your password?'],forgot:['Reset password','We will email you a link.','Send reset link','Back to sign in'],reset:['New password','Choose a new password.','Save password','']};
function view(m){mode=m;msg('');const c=COPY[m];$('#h').textContent=c[0];$('#sub').textContent=c[1];$('#go').textContent=c[2];$('#toggle').textContent=c[3];$('#toggle').style.display=c[3]?'':'none';
  $('#fields').innerHTML=FIELDS[m].map(f=>{const pw=f[2]==='password';return `<label class="ad-f"><span>${f[1]}</span>${pw?'<div class="ad-pw">':''}<input id="i-${f[0]}" type="${f[2]}" autocomplete="${f[3]}">${pw?'<button type="button" class="tg">Show</button></div>':''}</label>`}).join('')}
$('#fields').onclick=e=>{if(e.target.classList.contains('tg')){const i=e.target.previousElementSibling;i.type=i.type==='password'?'text':'password';e.target.textContent=i.type==='password'?'Show':'Hide'}};
$('#toggle').onclick=()=>view(mode==='in'?'forgot':'in');
const v=k=>($('#i-'+k)||{value:''}).value.trim();
async function enter(){const a=await Admin.guard();location.replace('dashboard.html')}
$('#f').onsubmit=async e=>{e.preventDefault();msg('');const go=$('#go'),label=go.textContent;
  if(mode==='in'&&(!v('email')||!v('password')))return msg('Enter your email and password.');
  if(mode==='forgot'&&!v('email'))return msg('Enter your email.');
  if(mode==='reset'&&v('npw').length<8)return msg('Use at least 8 characters.');
  go.disabled=true;go.textContent='Please wait...';
  try{
    if(mode==='in'){const r=await sb.auth.signInWithPassword({email:v('email'),password:v('password')});if(r.error)throw new Error('creds');return enter()}
    if(mode==='forgot'){await sb.auth.resetPasswordForEmail(v('email'),{redirectTo:location.origin+location.pathname});msg('If that email belongs to a team member, a reset link is on its way.',1);go.textContent=label;go.disabled=false;return}
    const r=await sb.auth.updateUser({password:v('npw')});if(r.error)throw r.error;return enter();
  }catch(err){msg(err.message==='creds'?'Email or password is incorrect.':'Something went wrong. Please try again.');go.textContent=label;go.disabled=false}};
(async()=>{view('in');if(new URLSearchParams(location.search).get('e')==='denied')msg('This account does not have staff access.');
  try{sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY')view('reset')});
    const s=(await sb.auth.getSession()).data.session;
    if(s&&!s.user.is_anonymous&&!/type=recovery/.test(location.hash)){const {data:p}=await sb.from('profiles').select('role').eq('id',s.user.id).single();if(p&&['admin','staff'].includes(p.role))location.replace('dashboard.html')}}catch(e){}})();
