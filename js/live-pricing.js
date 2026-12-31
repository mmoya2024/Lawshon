/* Lashawn public price synchronisation.
   Super Admin fee_structures is the single source of truth for tagged prices. */
(function(){
  const URL='https://qjfinbftcserrjiedduf.supabase.co';
  const KEY='sb_publishable_tzXXoqZwC2SXZwhS8km2FQ_pNQcuCW5';
  if(!window.supabase?.createClient)return;
  const db=window.LashawnDB || window.supabase.createClient(URL,KEY);
  const money=n=>'KSh '+Number(n||0).toLocaleString('en-KE');
  async function refresh(){
    const {data,error}=await db.from('fee_structures')
      .select('option_code,amount,is_active').eq('is_active',true);
    if(error)throw error;
    const fees=new Map((data||[]).filter(x=>x.option_code).map(x=>[String(x.option_code).trim().toUpperCase(),x]));
    document.querySelectorAll('[data-fee-code]').forEach(el=>{
      const fee=fees.get(el.dataset.feeCode.trim().toUpperCase());
      if(fee)el.textContent=money(fee.amount)+(el.dataset.feeSuffix||'');
    });
  }
  refresh().catch(e=>console.warn('Public live prices unavailable; check fee_structures SELECT policy and option_code values.',e));
  db.channel('public-live-fee-prices')
    .on('postgres_changes',{event:'*',schema:'public',table:'fee_structures'},()=>refresh().catch(console.error))
    .subscribe();
  window.setInterval(()=>{if(document.visibilityState==='visible')refresh().catch(console.error);},30000);
})();
