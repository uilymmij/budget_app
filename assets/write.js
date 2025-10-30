
import { ymNow, ymPrev, getDaysInMonth, ensureMonthInit, initMonth, addTxn, getMonthNumbers, fmtMoney } from './app.js';

const $ = (id)=>document.getElementById(id);

function monthOptions(){
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth()+1;
  const prev = new Date(y, m-2, 1);
  const ymN = y+'-'+String(m).padStart(2,'0');
  const ymP = prev.getFullYear()+'-'+String(prev.getMonth()+1).padStart(2,'0');
  return [ymN, ymP]; // current first, then previous
}

function fillMonthHeader(ym){
  const d = new Date(ym+'-01');
  $('monthTitle').textContent = `${d.getFullYear()} 年 ${d.getMonth()+1} 月・寫入`;
}

function refreshTop(ym){
  const { expense, balance } = getMonthNumbers(ym);
  $('topSpent').textContent = fmtMoney(expense);
  $('topBalance').textContent = fmtMoney(balance);
}

function updateCategories(){
  const type = $('type').value;
  const cat = $('category');
  cat.innerHTML = '';
  const opts = type==='expense' ? ['保齡球','餐飲','機車','其他'] : ['金主媽媽','打工'];
  opts.forEach(v=>{
    const o = document.createElement('option'); o.value=v; o.textContent=v; cat.appendChild(o);
  });
}

document.addEventListener('DOMContentLoaded',()=>{
  // Month selection (current & previous only)
  const [cur, prev] = monthOptions();
  const sel = $('monthSel');
  [{val:cur,label:'本月'}, {val:prev,label:'上月'}].forEach(({val,label})=>{
    const o=document.createElement('option'); o.value=val; o.textContent=`${label}（${val}）`; sel.appendChild(o);
  });
  sel.value = cur;

  function ensureOrPrompt(ym){
    if(!ensureMonthInit(ym)){
      // open modal to set start & planned (planned locked after set)
      const dlg = $('initModal');
      $('initYm').textContent = ym;
      $('initStart').value = '';
      $('initPlanned').value = '';
      dlg.showModal();
      $('initSave').onclick = ()=>{
        const s = Number($('initStart').value||0);
        const p = Number($('initPlanned').value||0);
        initMonth(ym, s, p); // lock planned
        dlg.close(); 
        fillMonthHeader(ym);
        refreshTop(ym);
      };
      $('initCancel').onclick = ()=>{ dlg.close(); };
    } else {
      fillMonthHeader(ym);
      refreshTop(ym);
    }
  }

  ensureOrPrompt(sel.value);

  sel.addEventListener('change', (e)=>{
    const ym = e.target.value;
    // Block future month
    if(ym > cur){ sel.value = cur; return; }
    ensureOrPrompt(ym);
  });

  // Form
  updateCategories();
  $('type').addEventListener('change', updateCategories);
  $('addBtn').addEventListener('click', ()=>{
    const ym = sel.value;
    const type = $('type').value;
    const category = $('category').value;
    const amount = Number(($('amount').value||'').trim());
    const note = $('note').value;
    if(!amount || amount<=0){ alert('請輸入金額'); return; }
    addTxn({ym, type, category, amount, note});
    $('amount').value=''; $('note').value='';
    refreshTop(ym);
    $('lastHint').textContent='已新增一筆記錄';
  });

  // Footer nav
  $('viewBtn').addEventListener('click', ()=>{ window.location.href='./view.html'; });
  $('oweBtn').addEventListener('click', ()=>{ alert('「欠」功能預留，之後再實作'); });

});
