
export const pad = (n)=> (n<10? '0'+n : ''+n);
export const now = new Date();
export const ymNow = now.getFullYear() + '-' + pad(now.getMonth()+1);
export const START_YM = '2025-08';

export function getDaysInMonth(ym){ const [y,m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); }

function read(key, fallback){ try{ return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch(e){ return fallback; } }
function write(key, value){ localStorage.setItem(key, JSON.stringify(value)); }

export function getMonths(){ return read('budget.months', {}); }
export function setMonths(obj){ write('budget.months', obj); }
export function getTxns(){ return read('budget.txns', []); }
export function setTxns(list){ write('budget.txns', list); }

export function monthListFromStartToNow(){
  const [sy, sm] = START_YM.split('-').map(Number);
  const [ey, em] = ymNow.split('-').map(Number);
  const arr = []; let y = sy, m = sm;
  while (y < ey || (y===ey && m <= em)){ arr.push(y + '-' + pad(m)); m++; if (m>12){ m=1; y++; } }
  return arr;
}

export function ensureMonthInit(ym){ const months = getMonths(); return !!months[ym]; }

export function initMonth(ym, start, planned){
  const months = getMonths();
  months[ym] = { start: Number(start)||0, planned: Number(planned)||0, plannedLocked: true };
  setMonths(months);
}

export function sumBy(ym, type){ return getTxns().filter(t=>t.ym===ym && t.type===type).reduce((a,b)=>a+Number(b.amount||0),0); }
export function addTxn({ym, type, category, amount, note}){
  const list = getTxns(); const id = (crypto?.randomUUID?.()||String(Date.now()));
  list.push({ id, ym, type, category, amount: Number(amount)||0, note: note||'', ts: Date.now() });
  setTxns(list); return id;
}
export function delTxn(id){
  const list = getTxns().filter(t=>t.id!==id);
  setTxns(list);
}

export function getMonthNumbers(ym){
  const months = getMonths();
  const meta = months[ym] || {start:0, planned:0, plannedLocked:false};
  const expense = sumBy(ym,'expense'); const income = sumBy(ym,'income');
  const balance = (meta.start||0) - expense; // 收入不加進餘額
  return { ...meta, expense, income, balance };
}

export function getGoal(){ return Number(localStorage.getItem('budget.goal') || 0); }
export function setGoal(n){ localStorage.setItem('budget.goal', Number(n)||0); }
export function fmtMoney(n){ return 'TWD ' + Number(n||0).toLocaleString('en-US'); }
