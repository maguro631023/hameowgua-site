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
    toggle.textContent = '目錄　' + active.chapter.dataset.label;
    toggle.setAttribute('aria-label', '章節目錄　' + active.chapter.dataset.group + ' / ' + active.chapter.dataset.label);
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
  const normalize = s => plain(s.normalize('NFKC')).toLowerCase();
  // A tool can be linked directly even when another chapter mentions it by name.
  const shortcuts = [
    ['consistency','一致性試算','輸入每日淨損益，算出最佳日占比，以及距離目標還差多少。'],
    ['withdrawal','出金試算','調整小安的 Flex 申請金額，查看分潤、扣費後收支與剩餘回撤空間。'],
    ['example','50K 回撤圖','從起始、首日收盤到次日盤中，逐步看帳戶淨值和虧損底線。'],
    ['pf-disclaimer','免責聲明','查看交易風險、模擬試算與實際出金的差別，以及邀請碼合作揭露。'],
    ['discount','邀請碼','複製 Hameowgua，查看三家平台的優惠碼用法與適用限制。']
  ];
  const keywords = {
    consistency:'一致性試算 試算 考核試算 一致性計算',
    withdrawal:'出金試算 試算 請款試算 分潤試算 出金計算',
    example:'回撤圖 日終回撤圖 追蹤回撤圖',
    'pf-disclaimer':'免責聲明 免責 風險聲明 風險揭露 風險提醒 合作揭露 推薦佣金 免責條款 disclaimer',
    discount:'邀請碼 Hameowgua 折扣碼 優惠碼 推薦碼',
    process:'新手 新手入門 從零開始 入門 教學 PF 什麼是PF PF是什麼 什麼是PropFirm PropFirm是什麼',
    signup:'費用 考試費 報名費 考核費 重考 重置 Reset KYC',
    trade:'交易時間 交易時段 開盤時間 收盤時間 平倉時間 台灣時間 換日 過夜 可以過夜嗎 一口 MNQ',
    limits:'爆倉 碰線 觸線 回撤 日損 最大虧損 淘汰線 DLL',
    exam:'一致性',
    payout:'出金 請款 第一次出金 如何出金',
    platforms:'50K 最低出金 最低出金額 最低申請額 申請下限 推薦 推薦規格 50%一致性',
    'tradeify-spec-tf-session':'交易時間 收盤時間 台灣時間 過夜',
    'blue-spec-bg-trading':'交易時間 收盤時間 台灣時間 過夜',
    'elite-spec-fe-rules':'交易時間 收盤時間 台灣時間 過夜'
  };
  function searchRow(chapter,title,preview) {
    const terms = normalize(keywords[chapter.id] || '').split(' ');
    if (chapter.dataset.label) terms.push(normalize(chapter.dataset.label).replaceAll(' ',''));
    const text = plain(Array.from(
      chapter.querySelectorAll('h3,h4,p,li,summary,caption,tr,figcaption,label,code,button,small'),x=>x.cells ?
        Array.from(x.cells,c=>c.textContent).join(' · ') : x.textContent).join(' '));
    const heading = normalize(title + ' ' + (chapter.dataset.label || ''));
    return {chapter,title,terms,heading,preview:preview || text,
      searchable:[heading,normalize(text),normalize(preview || ''),...terms].join(' ')};
  }
  const index = [
    ...shortcuts.map(([id,label,preview]) => searchRow(byId(id),'直達　/　'+label,preview)),
    ...entries.map(({chapter}) => searchRow(chapter,chapter.dataset.group + '　/　' + chapter.querySelector('h2').textContent))
  ];
  const hits = byId('hits');
  function displayResults() {
    const query = normalize(input.value).replace(/[?？]+$/,'').replace(/(\d+)\s*k\b/g,'$1k')
      .replace(/五萬/g,'50k').replace(/提款|提領/g,'出金').replace(/試算器|計算器/g,'試算');
    const words = query.split(' ').filter(Boolean);
    const phrase = words.join('');
    hits.replaceChildren();
    const score = row => (phrase && row.terms.includes(phrase) ? 100 : 0)
      + words.filter(word => row.heading.includes(word)).length;
    const matched = index.filter(row => words.every(word => row.searchable.includes(word)))
      .sort((a,b) => score(b)-score(a));
    byId('hit-count').textContent = matched.length ? matched.length + ' 筆結果 · 用空格組合關鍵字' : '找不到結果，請試試較短的關鍵字。';
    matched.forEach(({chapter,title,preview:text}) => {
      const a = document.createElement('a'), heading = document.createElement('b');
      a.href = '#' + chapter.id;
      heading.textContent = title;
      a.append(heading);
      const word = words.at(-1) || '', pos = text.toLowerCase().indexOf(word);
      // A title or synonym may match without appearing in the preview.
      const end = pos < 0 ? 0 : pos + word.length;
      const start = Math.max(0,pos-24);
      if (pos >= 0 && word) {
        a.append((start ? '…' : '') + text.slice(start,pos));
        const mark = document.createElement('mark');
        mark.textContent = text.slice(pos,end);
        a.append(mark);
      }
      a.append(text.slice(end,end+55) + (text.length > end+55 ? '…' : ''));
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
  const choice=byId('day-choice'), preview=byId('day-preview');
  const series = [...guide.querySelectorAll('[data-series]')];
  const splitDays = text => text.split(/[,\s、]+/);
  const validDays = values => values.length<=90 && values.every(x=>/^[-+]?\d{1,7}(\.\d{1,2})?$/.test(x));
  function listDays(values) {
    return values.length+' 天　'+values.map(value=>money(cents(value))).join('、');
  }
  function chooseDays(id,label,values) {
    const button=byId(id);
    button.hidden=!validDays(values);
    if(button.hidden) return;
    button.textContent=label+' · '+listDays(values);
    button.onclick=()=>{
      days.value=values.join('\n');
      days.focus();
      exam();
    };
  }
  function exam() {
    const reserve=ratio.value==='reserve';
    const limit=reserve ? 51 : Number(ratio.value);
    byId('ratio-note').textContent=reserve ? 'Blue Guardian Reserve 標準考核允許到 51%。' :
      '一般試算按不超過 '+limit+'% 判斷，不含平台容差。Prime 出金及 Blue Guardian Elite 出金請另看下方說明。';
    const text=days.value.normalize('NFKC').trim().replaceAll('−','-');
    const values=splitDays(text);
    // Do not guess whether a compact comma groups thousands or separates days.
    const grouped=text.replace(/(^|[\s、])([+-]?\d{1,3}(?:,\d{3})+)(?=\.|[,\s、]|$)/g,
      (_,sep,number)=>sep+number.replaceAll(',',''));
    choice.hidden=true;
    preview.textContent='';
    if(grouped!==text && (validDays(values)||validDays(splitDays(grouped)))){
      choice.hidden=false;
      chooseDays('use-grouped','千分位',splitDays(grouped));
      chooseDays('use-split','分成不同天',values);
      summary('exam-result',[],'請先確認逗號的用法，或改用一天一行輸入。');
      return;
    }
    if(!validDays(values)){
      summary('exam-result',[],values.length>90 ? '一次最多輸入 90 個交易日。' :
        '請輸入有效的每日損益，每筆最多七位整數及兩位小數。');
      return;
    }
    preview.textContent='已讀取 '+listDays(values);
    if(!goal.value || !goal.validity.valid){
      summary('exam-result',[],'獲利目標請填 0.01 到 9,999,999 美元，最多兩位小數。');
      return;
    }
    const daily=values.map(cents), best=Math.max(0,...daily), total=daily.reduce((a,b)=>a+b,0);
    const needed=Math.max(cents(goal.value), Math.ceil(best*100/limit));
    let share=total>0 ? (best*100/total).toFixed(2)+'%' : '暫不計算';
    if(total>0 && share===limit.toFixed(2)+'%' && best*100!==total*limit){
      share=(best*100>total*limit?'略高於 ':'略低於 ')+limit+'%';
    }
    const message=total>=needed ? '符合本例的淨利目標與一致性比例，仍須核對其他規則。' :
      '如果最佳日不再提高，累計淨利至少需要 '+money(needed)+'，目前還差 '+money(needed-total)+'。';
    summary('exam-result',[['累計淨利',money(total)],['最佳單日',best?money(best):'尚無獲利日'],['最佳日占比',share]],message);
  }
  for(const el of [days,goal,ratio]) el.addEventListener('input',exam);
  series.forEach(button=>button.addEventListener('click',()=>{
    days.value=button.dataset.series;
    exam();
  }));
  byId('reset-exam').addEventListener('click',()=>{
    days.value=days.defaultValue;
    goal.value=goal.defaultValue;
    ratio.value='40';
    exam();
  });
  function applyRecommendation() {
    if(location.hash==='#consistency-50'){
      ratio.value='50';
      exam();
    }
  }
  window.addEventListener('hashchange',applyRecommendation);
  byId('try-50').addEventListener('click',event=>{
    if(!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) applyRecommendation();
  });
  const amount=byId('request'), paid=byId('paid');
  function payout(){
    const total=cents(amount.value), net=Math.round(total*9/10);
    const out=byId('pay-result');
    out.classList.remove('loss');
    byId('request-usd').textContent=money(total);
    amount.setAttribute('aria-valuetext',money(total));
    if (!paid.value || !paid.validity.valid) {
      summary('pay-result',[],'費用請輸入 0 至 999,999.99 的金額，最多兩位小數。');return;
    }
    const balance=5280000-total;
    const cash=net-cents(paid.value);
    out.classList.toggle('loss',cash<0);
    summary('pay-result',[['交易者分潤',money(net)],['扣除費用後收支',money(cash)],['距離虧損底線',money(balance-5010000)]],
      (cash<0?'尚未回本。':'')+'帳戶扣掉 '+money(total)+' 後還有 '+money(balance)+'，底線固定在 $50,100。');
  }
  amount.addEventListener('input',payout);
  paid.addEventListener('input',payout);
  exam();payout();
  byId('consistency').hidden=false;
  byId('withdrawal').hidden=false;
  applyRecommendation();
})();
