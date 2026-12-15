/* Prop Firm 入門圖解與邀請碼。所有資訊在沒有 JS 時仍可閱讀。 */
(() => {
  const points = [
    [50, 57, '$2,000', '起始淨值 $50,000，減去 $2,000 回撤額，虧損底線是 $48,000。觸及底線就會失敗。'],
    [200, 29, '$2,000', '首日收盤賺了 $700，底線也上移 $700 至 $48,700。收盤後，距離底線仍是 $2,000。'],
    [350, 77, '$800', '盤中淨值回落至 $49,500，底線仍在 $48,700。就算還沒平倉，碰線也會失敗。']
  ];
  const steps = document.querySelectorAll('.pf-step');
  const point = document.getElementById('pf-point');
  function showStep(i) {
    const [x, y, room, explanation] = points[i];
    steps.forEach((step, index) => step.setAttribute('aria-pressed', String(index === i)));
    point.setAttribute('cx', x);
    point.setAttribute('cy', y);
    document.getElementById('pf-room').textContent = room;
    document.getElementById('pf-explain').textContent = explanation;
  }
  steps.forEach((button, i) => button.addEventListener('click', () => showStep(i)));
  function restartChart() {
    if (steps[0].getAttribute('aria-pressed') !== 'true') showStep(0);
  }
  window.addEventListener('pageshow', event => {
    if (event.persisted) restartChart();
  });
  window.addEventListener('hashchange', () => {
    if (['', '#intro', '#example'].includes(location.hash)) restartChart();
  });
  // Clicking the current fragment again doesn't fire hashchange.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href="#intro"], a[href="#example"]');
    if (link && link.hash === location.hash) restartChart();
  });
  document.querySelectorAll('.pf-copy').forEach(button => {
    const box = button.closest('.pf-referral');
    const code = box.querySelector('code');
    const status = box.querySelector('.pf-feedback');
    let reset;
    button.hidden = false;
    button.addEventListener('click', async () => {
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(code.textContent.trim());
        button.textContent = '已複製 ✓';
        status.className = 'pf-feedback sr-only';
        status.textContent = '已複製邀請碼 ' + code.textContent;
      } catch {
        const selection = window.getSelection();
        if (selection) {
          const range = document.createRange();
          range.selectNodeContents(code);
          selection.removeAllRanges();
          selection.addRange(range);
        }
        status.className = 'pf-feedback';
        status.textContent = '請長按邀請碼或用 Ctrl / ⌘ + C 手動複製。';
      }
      reset = setTimeout(() => {
        button.textContent = '複製';
        status.textContent = '';
      }, 4000);
    });
  });
})();

// Keep all chapters and examples readable without JavaScript.
(() => {
  const byId = id => document.getElementById(id);
  const guide = byId('pf-guide'), contents = byId('contents');
  const toggle = guide.querySelector('.toc-toggle');
  const entries = Array.from(contents.querySelectorAll('details a'), link => ({
    link, chapter: byId(link.hash.slice(1)), group: link.closest('details')
  }));
  const groups = Array.from(contents.querySelectorAll('details'));
  let active, pending;
  function closeMenu() { toggle.setAttribute('aria-expanded','false'); }
  function watchPosition() {
    pending = false;
    let current = entries[0];
    for (const entry of entries) {
      if (entry.chapter.getBoundingClientRect().top > Math.min(215,innerHeight*.45)) break;
      current = entry;
    }
    if (current === active) return;
    if (active) active.link.removeAttribute('aria-current');
    active = current;
    active.link.setAttribute('aria-current','location');
    toggle.textContent = '目錄　' + active.chapter.dataset.group + '  /  ' + active.chapter.dataset.label;
    if (toggle.getAttribute('aria-expanded') !== 'true' && !contents.contains(document.activeElement)) {
      groups.forEach(group => group.open = group === active.group);
      const box = contents.getBoundingClientRect(), rect = active.link.getBoundingClientRect();
      if (box.height && (rect.top < box.top || rect.bottom > box.bottom)) {
        contents.scrollTop += rect.top - box.top - box.height / 2;
      }
    }
  }
  function schedule() {
    if (!pending) { pending = true; requestAnimationFrame(watchPosition); }
  }
  toggle.hidden = false;
  guide.classList.add('enhanced');
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true')));
  document.addEventListener('click', e => { if (!toggle.contains(e.target) && !e.target.closest('#contents summary')) closeMenu(); });
  guide.addEventListener('keydown', e => {
    if(e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {closeMenu();toggle.focus();}
  });
  for(const type of ['scroll','resize','load','hashchange']) window.addEventListener(type,schedule,{passive:true});
  schedule();

  // Index the visible teaching material locally. Multiple search terms may occur in separate rows.
  const dialog = byId('finder'), input = byId('find');
  const plain = s => s.replace(/\s+/g,' ').trim();
  const index = entries.map(({chapter}) => ({
    chapter,
    title: chapter.dataset.group + '　/　' + chapter.querySelector('h2').textContent,
    text: plain([chapter.dataset.group,chapter.querySelector('h2').textContent,...Array.from(
      chapter.querySelectorAll('h3,h4,p,li,summary,caption,tr'),x=>x.cells ?
        Array.from(x.cells,c=>c.textContent).join(' · ') : x.textContent)].join(' '))
  }));
  function displayResults() {
    const words = plain(input.value).toLowerCase().split(' ').filter(Boolean);
    const hits = byId('hits');
    hits.replaceChildren();
    const score = row => words.filter(word => row.title.toLowerCase().includes(word)).length;
    const matched = index.filter(row => words.every(word => row.text.toLowerCase().includes(word)))
      .sort((a,b) => score(b)-score(a));
    byId('hit-count').textContent = matched.length ? matched.length + ' 個章節 · 用空格組合關鍵字' : '找不到符合的章節，請試試較短的關鍵字。';
    matched.forEach(({chapter,title,text}) => {
      const a = document.createElement('a'), heading = document.createElement('b');
      a.href = '#' + chapter.id;
      heading.textContent = title;
      a.append(heading);
      const word = words.at(-1) || '', pos = text.toLowerCase().indexOf(word);
      const start = Math.max(0,pos-24);
      a.append((start ? '…' : '') + text.slice(start,pos));
      if (word) {
        const mark = document.createElement('mark');
        mark.textContent = text.slice(pos,pos + word.length);
        a.append(mark);
      }
      a.append(text.slice(pos + word.length,pos + word.length + 55) + '…');
      a.addEventListener('click', () => {
        dialog.close();
        for (const el of chapter.querySelectorAll('details')) {
          if (word && el.textContent.toLowerCase().includes(word)) el.open = true;
        }
      });
      hits.append(a);
    });
    hits.scrollTop = 0;
  }
  if (typeof dialog.showModal === 'function') {
    guide.querySelectorAll('.find-btn').forEach(b => {
      b.hidden = false;
      b.addEventListener('click', () => {
        closeMenu();displayResults();dialog.showModal();input.focus();input.select();
      });
    });
    input.addEventListener('input',displayResults);
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      const box = dialog.getBoundingClientRect();
      if (e.target === dialog && (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)) dialog.close();
    });
  }

  // All USD calculations use integer cents, rounding up the required profit to the next cent.
  const currency = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2});
  const money = cents => currency.format(cents/100);
  const cents = value => Math.round(Number(value)*100);
  function summary(id, parts, message) {
    const out=byId(id), dl=document.createElement('dl');
    out.replaceChildren();
    for(const [label,value] of parts) {
      const item=document.createElement('div'), dt=document.createElement('dt'), dd=document.createElement('dd');
      dt.textContent=label;dd.textContent=value;
      item.append(dt,dd);dl.append(item);
    }
    const p=document.createElement('p');p.textContent=message;
    if(parts.length)out.append(dl);
    out.append(p);
  }
  const days=byId('days'), goal=byId('goal'), ratio=byId('ratio');
  function exam() {
    const values = days.value.trim().replaceAll('−','-').split(/[,\s，、]+/);
    if(!goal.value || !goal.validity.valid || values.length>90 || values.some(x=>!/^[-+]?\d{1,7}(\.\d{1,2})?$/.test(x))){
      summary('exam-result',[],'請輸入有效的每日金額和大於零的目標。單筆最多七位整數、兩位小數。');
      return;
    }
    const daily=values.map(cents), best=Math.max(0,...daily), total=daily.reduce((a,b)=>a+b,0);
    const needed=Math.max(cents(goal.value), Math.ceil(best*100/Number(ratio.value)));
    const share=total>0 ? (best*100/total).toFixed(2)+'%' : '暫不計算';
    const message=total>=needed ? '目前同時符合淨利目標與一致性比例。' :
      '如果最佳日不再提高，累計淨利至少需要 '+money(needed)+'，目前還差 '+money(needed-total)+'。';
    summary('exam-result',[['累計淨利',money(total)],['最佳單日',best?money(best):'尚無獲利日'],['最佳日占比',share]],message);
  }
  for(const el of [days,goal,ratio]) el.addEventListener('input',exam);
  guide.querySelectorAll('[data-series]').forEach(button=>button.addEventListener('click',()=>{
    days.value=button.dataset.series;goal.value='3000';ratio.value='40';exam();
  }));
  const amount=byId('request'), paid=byId('paid');
  function payout(){
    const total=cents(amount.value), net=Math.round(total*9/10);
    byId('request-usd').textContent=money(total);
    amount.setAttribute('aria-valuetext',money(total));
    if (!paid.value || !paid.validity.valid) {
      summary('pay-result',[],'費用請輸入 0 至 999,999.99 的金額，最多兩位小數。');return;
    }
    const balance=5280000-total;
    summary('pay-result',[['交易者分潤',money(net)],['扣除費用後收支',money(net-cents(paid.value))],['距離虧損底線',money(balance-5010000)]],
      '帳戶扣掉 '+money(total)+' 後還有 '+money(balance)+'，底線固定在 $50,100。');
  }
  amount.addEventListener('input',payout);
  paid.addEventListener('input',payout);
  exam();payout();
  byId('consistency').hidden=false;
  byId('withdrawal').hidden=false;
})();
