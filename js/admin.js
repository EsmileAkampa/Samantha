// Shared by every admin page. Real protection lives in the database rules (is_staff()); this guard keeps the screens tidy.
const Admin={
  out(reason){location.replace('login.html'+(reason?'?e='+reason:''));return new Promise(()=>{})},
  async guard(){
    const s=(await sb.auth.getSession()).data.session;
    if(!s||s.user.is_anonymous)return Admin.out();
    const {data:p,error}=await sb.from('profiles').select('role,full_name').eq('id',s.user.id).single();
    if(error||!p||!['admin','staff'].includes(p.role)){await sb.auth.signOut();return Admin.out('denied')}
    return {user:s.user,profile:p};
  },
  async signOut(){await sb.auth.signOut();location.replace('login.html')}
};
