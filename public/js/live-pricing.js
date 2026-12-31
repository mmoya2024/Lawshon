/* Lashawn public fee synchronisation */
(function () {
  "use strict";
  const URL = "https://qjfinbftcserrjiedduf.supabase.co";
  const KEY = "sb_publishable_tzXXoqZwC2SXZwhS8km2FQ_pNQcuCW5";
  const nodes = Array.from(document.querySelectorAll("[data-fee-code]"));
  if (!nodes.length) return;

  const defaults = new Map(nodes.map(node => [node, node.textContent.trim()]));
  let db = window.LashawnDB || null;
  if (!db && window.supabase && typeof window.supabase.createClient === "function") {
    db = window.supabase.createClient(URL, KEY);
    window.LashawnDB = db;
  }
  if (!db) {
    console.error("Lashawn live pricing: Supabase client unavailable; showing published fallback prices.");
    return;
  }

  const formatMoney = value => "KSh " + Number(value || 0).toLocaleString("en-KE");
  let refreshInProgress = false;

  async function refresh() {
    if (refreshInProgress) return;
    refreshInProgress = true;
    try {
      const { data, error } = await db.from("fee_structures")
        .select("option_code, amount, is_active, programme")
        .eq("is_active", true);
      if (error) throw error;

      const byCode = new Map();
      (data || []).forEach(row => {
        const code = String(row.option_code || "").trim().toUpperCase();
        if (code) byCode.set(code, row);
      });

      nodes.forEach(node => {
        const code = String(node.dataset.feeCode || "").trim().toUpperCase();
        const row = byCode.get(code);
        node.textContent = row ? formatMoney(row.amount) + (node.dataset.feeSuffix || "") : defaults.get(node);
        node.dataset.priceSource = row ? "managed" : "fallback";
      });

      document.documentElement.dataset.livePricing = "connected";
      window.dispatchEvent(new CustomEvent("lashawn:public-prices-updated"));
    } catch (error) {
      document.documentElement.dataset.livePricing = "unavailable";
      console.error("Lashawn live pricing could not read fee_structures. Check Supabase anon SELECT/RLS and option_code values.", error);
    } finally {
      refreshInProgress = false;
    }
  }

  refresh();
  if (typeof db.channel === "function") {
    db.channel("lashawn-public-fee-prices")
      .on("postgres_changes", { event: "*", schema: "public", table: "fee_structures" }, refresh)
      .subscribe();
  }
  window.setInterval(() => {
    if (document.visibilityState === "visible") refresh();
  }, 15000);
})();