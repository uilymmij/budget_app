
import { ymNow, monthListFromStartToNow, getDaysInMonth, getMonths, getMonthNumbers, fmtMoney, getGoal, setGoal } from './app.js';
const qs = (id)=>document.getElementById(id);

function lastMonthOf(ym){
  const d = new Date(ym+'-01'); const last = new Date(d.getFullYear(), d.getMonth()-1, 1);
  return last.getFullYear() + '-' + String(last.getMonth()+1).padStart(2,'0');
}

function buildMonthSelect(defaultYm){
  const sel = qs('viewMonthSel'); sel.innerHTML = '';
  const list = monthListFromStartToNow(); list.reverse().forEach(ym => {
    const o = document.createElement('option'); o.value = ym; o.textContent = ym; sel.appendChild(o);
  });
  sel.value = defaultYm; sel.onchange = ()=> render(sel.value);
}

function render(ym){
  const d = new Date(ym+'-01');
  qs('monthText').textContent = `${d.getFullYear()} 年 ${d.getMonth()+1} 月（iPhone 14 Pro 預覽）`;

  const { start, planned, expense, income, balance } = getMonthNumbers(ym);
  qs('startAmount').textContent   = fmtMoney(start);
  qs('plannedAmount').textContent = fmtMoney(planned);
  qs('amountSpent').textContent   = fmtMoney(expense);
  qs('monthlyBalance').textContent= fmtMoney(balance);
  qs('extraIncome').textContent   = fmtMoney(income);

  const months = getMonths(); let totalSavedExcludingThis = 0;
  for(const key of Object.keys(months)){ if(key < ym) totalSavedExcludingThis += getMonthNumbers(key).balance; }
  qs('totalSaved').textContent = fmtMoney(totalSavedExcludingThis);

  const daysInMonth = getDaysInMonth(ym);
  const today = new Date(); const isSameMonth = (today.getFullYear() === d.getFullYear() && (today.getMonth()+1) === (d.getMonth()+1));
  const daysPassed = isSameMonth ? today.getDate() : daysInMonth;
  const avg = daysPassed>0 ? (expense/daysPassed) : 0;
  qs('avgDaily').textContent = `TWD ${Math.round(avg)} / 天`;

  const plannedDaily = planned / daysInMonth;
  const avgEl = qs('avgDaily'); const spentEl = qs('amountSpent'); const status = qs('avgStatus');
  avgEl.classList.remove('bad'); spentEl.classList.remove('bad'); status.classList.remove('bad');
  if (avg > plannedDaily) { avgEl.classList.add('bad'); status.textContent='今日狀態：偏高'; status.classList.add('bad'); }
  else { status.textContent='今日狀態：良好（合併顯示）'; }
  if (expense > planned) spentEl.classList.add('bad');

  const goal = getGoal();
  const topSaved = totalSavedExcludingThis;
  const pct = (goal>0)? (topSaved/goal*100) : 0; const pctClamped = Math.min(100, Math.max(0, pct));
  qs('topPctLabel').textContent = pctClamped.toFixed(1) + '%';
  qs('topBar').style.width = pctClamped.toFixed(1) + '%';
  qs('topGoalText').textContent = `${fmtMoney(topSaved)} / ${goal>0? fmtMoney(goal).replace('TWD ','') : '0'}`;

  const progressPct = planned>0 ? Math.min(100, Math.round(100*expense/planned)) : 0;
  qs('plannedBar').style.width = progressPct + '%'; qs('plannedPct').textContent = progressPct + '%';

  const lastYm = lastMonthOf(ym);
  const lastNums = getMonthNumbers(lastYm);
  const delta = (lastNums.planned||0) - (lastNums.expense||0);
  const sign = delta>=0 ? '+' : '';
  qs('lastMonthDelta').textContent = `TWD ${sign}${Math.round(delta).toLocaleString('en-US')}`;
}

document.addEventListener('DOMContentLoaded', ()=>{
  document.getElementById('editGoal').addEventListener('click', ()=>{
    const current = getGoal();
    const val = prompt('請輸入新的目標金額（TWD）：', current);
    if (val === null) return;
    const n = Number(String(val).replace(/[^\d.-]/g,''));
    if (isNaN(n) || n<0){ alert('請輸入正確的數字'); return; }
    setGoal(n); render(document.getElementById('viewMonthSel').value);
  });
  buildMonthSelect(ymNow);
  render(ymNow);
});
