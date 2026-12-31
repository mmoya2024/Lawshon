/* Lashawn public price synchronisation. fee_structures is the single source of truth. */
(function(){
  const URL='https://qjfinbftcserrjiedduf.supabase.co';
  const KEY='sb_publishable_tzXXoqZwC2SXZwhS8km2FQ_pNQcuCW5';
  if(!window.supabase?.createClient)return;
  const db=window.LashawnDB || window.supabase.createClient(URL,KEY);
  const money=n=>'KSh '+Number(n||0).toLocaleString('en-KE');
  const elements=[...document.querySelectorAll('[data-fee-code]')];
  const fallback=new Map(elements.map(el=>[el,el.textContent.trim()]));
  async function refresh(){
    const {data,error}=await db.from('fee_structures').select('option_code,amount,is_active,programme').eq('is_active',true);
    if(error)throw error;
    const fees=new Map();
    (data||[]).forEach(fee=>{const code=String(fee.option_code||'').trim().toUpperCase();if(code)fees.set(code,fee);});
    elements.forEach(el=>{const code=String(el.dataset.feeCode||'').trim().toUpperCase();const fee=fees.get(code);el.textContent=fee?money(fee.amount)+(el.dataset.feeSuffix||''):fallback.get(el);el.dataset.priceSource=fee?'managed':'fallback';});
    document.documentElement.dataset.livePricing='connected';
    window.dispatchEvent(new CustomEvent('lashawn:public-prices-updated'));
  }
  function failed(error){document.documentElement.dataset.livePricing='unavailable';console.warn('Public live prices unavailable. Check fee_structures SELECT policy, Realtime publication and option_code values.',error);}
  refresh().catch(failed);
  db.channel('public-live-fee-prices').on('postgres_changes',{event:'*',schema:'public',table:'fee_structures'},()=>refresh().catch(failed)).subscribe();
  window.setInterval(()=>{if(document.visibilityState==='visible')refresh().catch(failed);},30000);
})();
