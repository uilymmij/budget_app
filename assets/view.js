
import { ymNow, getDaysInMonth, getMonths, getTxns, getMonthNumbers, fmtMoney } from './app.js';

function qs(id){ return document.getElementById(id); }

function render(ym){
  const d = new Date(ym+'-01');
  qs('monthText').textContent = `${d.getFullYear()} 年 ${d.getMonth()+1} 月（iPhone 14 Pro 尺寸預覽）`;

  const { start, planned, expense, income, balance } = getMonthNumbers(ym);

  // Fill numbers
  qs('startAmount').textContent   = fmtMoney(start);
  qs('plannedAmount').textContent = fmtMoney(planned);
  qs('amountSpent').textContent   = fmtMoney(expense);
  qs('monthlyBalance').textContent= fmtMoney(balance);
  qs('extraIncome').textContent   = fmtMoney(income);

  // Goal demo (using months before current): sum of all previous months' balances
  const months = getMonths();
  let totalSavedExcludingThis = 0;
  for(const key of Object.keys(months)){
    if(key < ym) totalSavedExcludingThis += getMonthNumbers(key).balance;
  }
  qs('totalSaved').textContent = fmtMoney(totalSavedExcludingThis);

  // Average daily vs planned-daily
  const daysInMonth = getDaysInMonth(ym);
  const today = new Date();
  const isSameMonth = (today.getFullYear() === d.getFullYear() && (today.getMonth()+1) === (d.getMonth()+1));
  const daysPassed = isSameMonth ? today.getDate() : Math.min(daysInMonth, 31); // fallback
  const avg = daysPassed>0 ? (expense/daysPassed) : 0;
  qs('avgDaily').textContent = `TWD ${Math.round(avg)} / 天`;

  // red highlight rules
  const plannedDaily = planned / daysInMonth;
  const avgEl = qs('avgDaily');
  const spentEl = qs('amountSpent');
  const status = qs('avgStatus');

  avgEl.classList.remove('bad');
  spentEl.classList.remove('bad');
  status.classList.remove('bad');

  if (avg > plannedDaily) {
    avgEl.classList.add('bad');
    status.textContent = '今日狀態：偏高';
    status.classList.add('bad');
  } else {
    status.textContent = '今日狀態：良好（合併顯示）';
  }
  if (expense > planned) {
    spentEl.classList.add('bad');
  }

  // progress under planned
  const pct = planned>0 ? Math.min(100, Math.round(100*expense/planned)) : 0;
  qs('plannedBar').style.width = pct + '%';
  qs('plannedPct').textContent = pct + '%';

  // top goal ratio (using 42,300 / 50,000 demo unless user fills months)
  const topSaved = totalSavedExcludingThis || 42300;
  const topGoal = 50000;
  const topPct = Math.min(100, (topGoal>0? (topSaved/topGoal*100) : 0));
  qs('topPctLabel').textContent = topPct.toFixed(1) + '%';
  qs('topBar').style.width = topPct.toFixed(1) + '%';
  qs('topGoalText').textContent = `${fmtMoney(topSaved)} / ${fmtMoney(topGoal).replace('TWD ','')}`;
}

document.addEventListener('DOMContentLoaded',()=>{
  render(ymNow);
});
