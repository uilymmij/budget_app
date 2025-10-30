
// Storage schema (localStorage)
// key 'budget.months' -> { 'YYYY-MM': { start: number, planned: number, plannedLocked: true } }
// key 'budget.txns'   -> [ { id, ym, type:'expense'|'income', category, amount, note, ts } ]

export const pad = (n)=> (n<10? '0'+n : ''+n);
export const now = new Date();
export const ymNow = now.getFullYear() + '-' + pad(now.getMonth()+1);
export const ymPrev = (()=>{ const d=new Date(now.getFullYear(), now.getMonth()-1, 1); return d.getFullYear() + '-' + pad(d.getMonth()+1); })();

export function getDaysInMonth(ym){
  const [y,m] = ym.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

function read(key, fallback){
  try{ return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch(e){ return fallback; }
}
function write(key, value){
  localStorage.setItem(key, JSON.stringify(value));
}

export function getMonths(){ return read('budget.months', {}); }
export function setMonths(obj){ write('budget.months', obj); }
export function getTxns(){ return read('budget.txns', []); }
export function setTxns(list){ write('budget.txns', list); }

export function ensureMonthInit(ym){
  const months = getMonths();
  if(!months[ym]) return false;
  return true;
}

export function initMonth(ym, start, planned){
  const months = getMonths();
  months[ym] = { start: Number(start)||0, planned: Number(planned)||0, plannedLocked: true };
  setMonths(months);
}

export function sumBy(ym, type){
  return getTxns().filter(t=>t.ym===ym && t.type===type).reduce((a,b)=>a+Number(b.amount||0),0);
}
export function addTxn({ym, type, category, amount, note}){
  const list = getTxns();
  list.push({ id: crypto.randomUUID(), ym, type, category, amount: Number(amount)||0, note: note||'', ts: Date.now() });
  setTxns(list);
}

export function getMonthNumbers(ym){
  const months = getMonths();
  const meta = months[ym] || {start:0, planned:0, plannedLocked:false};
  const expense = sumBy(ym,'expense');
  const income = sumBy(ym,'income');
  // Per earlier spec: balance = start - expense (不把收入加進餘額)
  const balance = (meta.start||0) - expense;
  return { ...meta, expense, income, balance };
}

// Helpers
export function parseMoney(text){ return Number(String(text).replace(/[^\d.-]/g,'').replace(/,/g,''))||0; }
export function fmtMoney(n){ return 'TWD ' + n.toLocaleString('en-US'); }
