// Supabase connection. The publishable key is safe in the browser: your data is protected by the
// row level security rules in supabase/schema.sql. NEVER put the secret or service_role key here.
const SUPABASE_URL='https://hhfwbiegpoujqgllvhtl.supabase.co';
const SUPABASE_KEY='sb_publishable_Ij-YdWINBq_QO9j9YBY2Xg_0-x-SjF3';
const sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
// Every guest gets a quiet anonymous session so their bookings belong to them (enable "Anonymous sign-ins" in Supabase).
async function ensureSession(){const {data}=await sb.auth.getSession();if(data.session)return data.session.user;const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;return r.data.user}
// Connection test: open the browser console on any page that loads this file and run: await sbTest()
async function sbTest(){const a=await sb.from('services').select('id,name,price_ugx').order('sort_order');console.log('services',a.error||a.data);const u=await ensureSession();console.log('session',u.id,u.is_anonymous);return !a.error}
