
import { ymNow, monthListFromStartToNow, getMonthNumbers, ensureMonthInit, initMonth, addTxn, delTxn, fmtMoney } from './app.js';
const $ = (id)=>document.getElementById(id);

function fillMonthHeader(ym){ const d=new Date(ym+'-01'); $('monthTitle').textContent = `${d.getFullYear()} 年 ${d.getMonth()+1} 月・寫入`; }
function refreshTop(ym){ const { expense, balance } = getMonthNumbers(ym); $('topSpent').textContent=fmtMoney(expense); $('topBalance').textContent=fmtMoney(balance); }
function updateCategories(){ const type=$('type').value, cat=$('category'); cat.innerHTML=''; (type==='expense'?['保齡球','餐飲','機車','其他']:['金主媽媽','打工']).forEach(v=>{ const o=document.createElement('option'); o.value=v; o.textContent=v; cat.appendChild(o); }); }

function renderTxnList(ym){
  const cont = $('txnList');
  const list = JSON.parse(localStorage.getItem('budget.txns')||'[]')
    .filter(t=>t.ym===ym).sort((a,b)=>b.ts-a.ts);
  cont.innerHTML = '';
  if(!list.length){ cont.innerHTML = '<div class="small">尚無紀錄</div>'; return; }
  list.forEach(t=>{
    const row = document.createElement('div'); row.className='row';
    const left = document.createElement('div');
    left.innerHTML = `<span class="badge ${t.type}">${t.type==='expense'?'支出':'收入'}</span> ${t.category} <span class="note">${t.note?('｜'+t.note):''}</span>`;
    const right = document.createElement('div'); right.className='txn-actions';
    const amt = document.createElement('div'); amt.className='amt'; amt.textContent = (t.type==='expense' ? '- ' : '+ ') + Number(t.amount).toLocaleString('en-US');
    const del = document.createElement('button'); del.className='btn warn'; del.textContent='🗑 刪除'; del.onclick=()=>{ if(confirm('刪除這筆紀錄？')){ delTxn(t.id); refreshTop(ym); renderTxnList(ym); } };
    right.appendChild(amt); right.appendChild(del);
    row.appendChild(left); row.appendChild(right);
    cont.appendChild(row);
  });
}

function buildMonthSelect(defaultYm){
  const sel = $('monthSel'); sel.innerHTML='';
  const list = monthListFromStartToNow(); list.reverse().forEach(ym=>{
    const o=document.createElement('option'); o.value=ym; o.textContent=ym; sel.appendChild(o);
  });
  sel.value = defaultYm;
  sel.onchange = (e)=>{
    const ym=e.target.value;
    if(ym > ymNow){ alert('不能提前到未來月份'); sel.value = ymNow; return; }
    ensureOrPrompt(ym);
  };
}

function ensureOrPrompt(ym){
  if(!ensureMonthInit(ym)){
    const dlg=$('initModal'); $('initYm').textContent=ym; $('initStart').value=''; $('initPlanned').value=''; dlg.showModal();
    $('initSave').onclick=()=>{ const s=Number($('initStart').value||0), p=Number($('initPlanned').value||0); if (p<0||s<0){alert('請輸入正確的金額');return;} initMonth(ym,s,p); dlg.close(); fillMonthHeader(ym); refreshTop(ym); renderTxnList(ym); };
    $('initCancel').onclick=()=>{ dlg.close(); };
  } else { fillMonthHeader(ym); refreshTop(ym); renderTxnList(ym); }
}

document.addEventListener('DOMContentLoaded', ()=>{
  buildMonthSelect(ymNow);
  ensureOrPrompt($('monthSel').value);

  updateCategories();
  $('type').addEventListener('change', updateCategories);
  $('addBtn').addEventListener('click', ()=>{
    const ym=$('monthSel').value, type=$('type').value, category=$('category').value;
    const amount=Number(($('amount').value||'').trim()); const note=$('note').value;
    if(!amount||amount<=0){ alert('請輸入金額'); return; }
    addTxn({ym,type,category,amount,note});
    $('amount').value=''; $('note').value='';
    refreshTop(ym); renderTxnList(ym); $('lastHint').textContent='已新增一筆記錄';
  });
  $('viewBtn').addEventListener('click', ()=>{ window.location.href='./view.html'; });
  $('oweBtn').addEventListener('click', ()=>{ alert('「欠」功能預留，之後再實作'); });
  $('resetBtn').addEventListener('click', ()=>{ if(confirm('確定要清除所有紀錄？這會重設所有月份與金額。')){ localStorage.clear(); location.reload(); } });
});
