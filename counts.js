// Counts only the first occurrence per browser storage, without sending an ID.
const usage = (() => {
 const box = document.getElementById('usageConsent');
 const prefix = 'ReadBetween.counts.v1.';
 const setting = prefix + 'allowed';
 const pending = new Set();
 function sync() {
  try { box.checked = localStorage.getItem(setting) === 'yes'; }
  catch { box.checked = false; box.disabled = true; }
 }
 sync();
 window.addEventListener('storage', sync);
 window.addEventListener('pageshow', sync);
 box.onchange = () => {
  try { localStorage.setItem(setting, box.checked ? 'yes' : 'no'); }
  catch { box.checked = false; box.disabled = true; }
 };
 async function increment(step) {
  const key = prefix + step;
  try {
   if (!box.checked || localStorage.getItem(setting) !== 'yes' ||
       localStorage.getItem(key) || pending.has(step)) return;
   pending.add(step);
   try {
    const response = await fetch('https://mwchvjrspyeksvvgjrvo.supabase.co/rest/v1/rpc/record_step', {
     method:'POST', credentials:'omit', referrerPolicy:'no-referrer', redirect:'error',
     headers:{'Content-Type':'application/json',apikey:'sb_publishable_Gp6v08lPR3nFQe6LyLCOZA_xXlQl503'},
     body:JSON.stringify({step}), keepalive:true
    });
    if (response.ok) localStorage.setItem(key,'1');
   } finally { pending.delete(step); }
  } catch { /* Offline use and blocked storage must never interrupt a chat. */ }
 }
 return (action, sample) => {
  if (action !== 'analysis' && action !== 'choice') return;
  increment('first_' + action);
  increment((sample ? 'sample_' : 'chat_') + action);
 };
})();
