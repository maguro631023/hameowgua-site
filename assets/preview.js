/* Two public lesson excerpts. No login or full-course API on the official site. */
(() => {
  const dialog = document.querySelector('#sample-player');
  if (!dialog || !dialog.showModal) return; // Anchors still play the MP4 on older browsers.
  const screen = dialog.querySelector('.sample-screen');
  const ask = dialog.querySelector('#sample-ask');
  const info = dialog.querySelector('#sample-info');
  const next = dialog.querySelector('#sample-more');
  const tiles = [...document.querySelectorAll('.lesson-tile')];
  const find = id => tiles.find(el => el.dataset.clip === id);
  const key = id => '#preview-' + id;
  const sources = new Map(tiles.map(el => [el.dataset.clip, el.href]));
  let current, origin, player, plan, course;
  const track = event => window.hmgTrack?.(event, {clip: current, course});
  function release() {
    if (player) {
      player.pause();
      player.removeAttribute('src');
      player.load();
      player = null;
    }
    screen.replaceChildren();
  }
  function show(id, play) {
    const tile = find(id);
    if (!tile) return;
    release();
    current = id;
    plan = document.getElementById('plan-' + id);
    const slot = plan.querySelector('.buy-slot');
    course = slot.dataset.name;
    ask.href = slot.querySelector('a[href*="contact.html"]')?.href ||
      'contact.html?course=' + encodeURIComponent(course) + '#contact-form';
    info.href = '#' + plan.id;
    const other = tiles.find(el => el !== tile);
    next.dataset.target = other.dataset.clip;
    next.textContent = '換看' + (other.dataset.clip === 'om' ? ' OM 對沖指導' : '高階交易培訓') + ' →';
    dialog.querySelector('#sample-course').textContent = '交易自習室　/　' + tile.querySelector('.lesson-tag').textContent;
    dialog.querySelector('#sample-title').textContent = tile.dataset.title;
    dialog.querySelector('#sample-hint').textContent = tile.dataset.hint;
    const video = document.createElement('video');
    player = video;
    video.controls = video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('aria-label',tile.dataset.title);
    video.poster = tile.querySelector('img').src;
    const sub = document.createElement('track');
    sub.kind = 'captions';
    sub.srclang = 'zh-Hant';
    sub.label = '繁體中文';
    sub.default = true;
    sub.src = 'assets/previews/' + id + '.vtt';
    video.append(sub);
    screen.append(video);
    video.addEventListener('playing', () => { if (video === player) track('preview_start'); }, {once:true});
    video.addEventListener('ended', () => { if (video === player) track('preview_complete'); }, {once:true});
    video.addEventListener('error', () => {
      if (video !== player) return;
      const msg = document.createElement('p');
      msg.className = 'sample-error';
      msg.setAttribute('role','alert');
      const direct = document.createElement('a');
      direct.href = sources.get(id);
      direct.textContent = '直接開啟短片';
      msg.append('試看暫時無法播放。請確認網路連線，或', direct, '。');
      screen.append(msg);
    }, {once:true});
    video.src = sources.get(id);
    sub.track.mode = 'showing';
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    if (play) video.play().catch(() => { /* Native controls remain available. */ });
  }
  function close() {
    if (!dialog.open) return;
    release();
    dialog.close();
    current = null;
    if (origin) origin.focus({preventScroll:true});
    origin = null;
  }
  function dismiss() {
    const back = history.state?.fromTrialPage;
    close();
    if (back) history.back();
    else {
      history.replaceState(null, '', '#preview');
      document.getElementById('preview').scrollIntoView({behavior:'instant'});
    }
  }
  function route() {
    const tile = tiles.find(el => key(el.dataset.clip) === location.hash);
    if (!tile) return close();
    if (current !== tile.dataset.clip) {
      origin = tile;
      show(tile.dataset.clip, false);
    }
  }
  document.querySelectorAll('a[data-clip]').forEach(link => {
    const id = link.dataset.clip;
    link.href = key(id);
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      origin = link;
      history.pushState({fromTrialPage:true}, '', key(id));
      show(id,true);
    });
  });
  dialog.querySelector('.sample-close').addEventListener('click',dismiss);
  dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
  dialog.addEventListener('click', e => { if (e.target === dialog) dismiss(); });
  next.addEventListener('click', () => {
    const id = next.dataset.target;
    history.replaceState(history.state,'', key(id));
    show(id,true);
  });
  info.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    track('preview_plan');
    close();
    history.replaceState(null, '', info.hash);
    plan.tabIndex = -1;
    plan.focus({preventScroll:true});
    plan.scrollIntoView({block:'start'});
  });
  ask.addEventListener('click', () => track('preview_contact'));
  window.addEventListener('pagehide', close);
  window.addEventListener('pageshow', route);
  window.addEventListener('popstate', route);
  window.addEventListener('hashchange',route);
  route();
})();
