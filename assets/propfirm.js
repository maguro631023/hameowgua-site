/* Prop Firm 入門圖解與邀請碼。所有資訊在沒有 JS 時仍可閱讀。 */
(() => {
  const points = [
    [50, 57, '$2,000', '起始淨值 $50,000，減去 $2,000 回撤額，虧損底線是 $48,000。觸及底線就會失敗。'],
    [200, 29, '$2,000', '首日收盤賺了 $700，底線也上移 $700 至 $48,700。收盤後，距離底線仍是 $2,000。'],
    [350, 77, '$800', '盤中淨值回落至 $49,500，底線仍在 $48,700。就算還沒平倉，碰線也會失敗。']
  ];
  const steps = document.querySelectorAll('.pf-step');
  const point = document.getElementById('pf-point');
  steps.forEach((button, i) => button.addEventListener('click', () => {
    const [x, y, room, explanation] = points[i];
    steps.forEach(step => step.setAttribute('aria-pressed', String(step === button)));
    point.setAttribute('cx', x);
    point.setAttribute('cy', y);
    document.getElementById('pf-room').textContent = room;
    document.getElementById('pf-explain').textContent = explanation;
  }));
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
