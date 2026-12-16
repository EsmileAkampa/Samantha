// Shared by every admin page. Real protection lives in the database rules (is_staff()); this guard keeps the screens tidy.
const Admin={
  out(reason){location.replace('login.html'+(reason?'?e='+reason:''));return new Promise(()=>{})},
  async guard(){
    const s=(await sb.auth.getSession()).data.session;
    if(!s||s.user.is_anonymous)return Admin.out();
    const {data:p,error}=await sb.from('profiles').select('role,full_name').eq('id',s.user.id).single();
    if(error||!p||!['admin','staff'].includes(p.role)){await sb.auth.signOut();try{localStorage.removeItem('sam_role')}catch(e){}return Admin.out('denied')}
    return {user:s.user,profile:p};
  },
  async signOut(){await sb.auth.signOut();try{localStorage.removeItem('sam_role')}catch(e){}location.replace('login.html')},
  esc:t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
  money:n=>'UGX '+Math.round(n||0).toLocaleString('en-US'),
  wa(phone,text){let d=(phone||'').replace(/\D/g,'');if(d.startsWith('0'))d='256'+d.slice(1);return d?`https://wa.me/${d}?text=${encodeURIComponent(text||'')}`:'#'},
  toast(m){let t=document.getElementById('adt');if(!t){document.body.insertAdjacentHTML('beforeend','<div class="ad-toast" id="adt"></div>');t=document.getElementById('adt')}t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)},
  // Sidebar (desktop) or top menu (phone). Put <div id="shell"></div> at the top of <body>.
  shell(active,profile){
    const L=[['dashboard','Dashboard'],['bookings','Bookings'],['services','Treatments'],['therapists','Therapists'],['customers','Customers'],['settings','Settings']];
    document.getElementById('shell').innerHTML=`<aside class="ad-side"><div class="ad-brand"><img src="../../assets/icons/icon.png" alt="" onerror="this.remove()"><span>Sonia Spa<small>ADMIN</small></span><button class="ad-so" id="so">Sign out</button></div>
    <nav>${L.map(([f,n])=>`<a href="${f}.html" class="${f===active?'on':''}">${n}</a>`).join('')}<a href="../customer/home.html">View client app &rarr;</a></nav><p class="ad-who">${Admin.esc(profile.full_name||'')}</p></aside>`;
    document.getElementById('so').onclick=Admin.signOut}
};
// ---- photo helpers (Supabase Storage bucket "treatments", created by supabase/admin-treatments.sql) ----
Admin.shrink=(f,max=1600)=>new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(new Error('resize')),'image/jpeg',.82)};i.onerror=()=>no(new Error('read'));i.src=u});
Admin.upload=async(f,folder='',max=1600)=>{const b=await Admin.shrink(f,max),p=(folder?folder+'/':'')+Date.now()+'-'+Math.random().toString(36).slice(2,7)+'.jpg',r=await sb.storage.from('treatments').upload(p,b,{contentType:'image/jpeg',cacheControl:'31536000'});if(r.error)throw r.error;return sb.storage.from('treatments').getPublicUrl(p).data.publicUrl};
Admin.storagePath=u=>{const k='/object/public/treatments/',i=(u||'').indexOf(k);return i<0?null:decodeURIComponent(u.slice(i+k.length))};
  
