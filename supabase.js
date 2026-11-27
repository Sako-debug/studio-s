
const SUPABASE_URL = "https://hkzqrtogxefpknqhkfxt.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_ddD1AR9Dz7vKwYePZfexcg_7OD4h_DF";

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
