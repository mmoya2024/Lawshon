/* Lashawn public Supabase client */
(function () {
  "use strict";
  const URL = "https://qjfinbftcserrjiedduf.supabase.co";
  const KEY = "sb_publishable_tzXXoqZwC2SXZwhS8km2FQ_pNQcuCW5";
  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    console.error("Lashawn: Supabase JS library failed to load.");
    return;
  }
  if (!window.LashawnDB) {
    window.LashawnDB = window.supabase.createClient(URL, KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
  }
})();