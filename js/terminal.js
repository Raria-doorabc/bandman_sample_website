/*
  terminal.js
  最初の演出：黒い画面に文字を1文字ずつ出す（合計2秒以内）
  - タップ・クリック・どのキーでもスキップ
  - 同じタブで2回目以降は出さない（sessionStorage）
  - 動きが苦手な人の設定では出さない
*/
(() => {
  const box = document.getElementById('terminal');
  const screen = document.getElementById('terminal-screen');
  if (!box || !screen) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  try {
    seen = sessionStorage.getItem('kamakiris-intro') === '1';
  } catch (e) { /* 使えないときは毎回出す */ }
  if (reduceMotion || seen) return;

  const lines = ['> Loading band data...', '> Signal found.', '> Welcome, user.'];
  const CHAR_MS = 22; // 1文字あたり
  const LINE_PAUSE = 160; // 行と行の間
  const END_PAUSE = 260; // 打ち終わってから閉じるまで

  box.classList.add('is-active');
  document.body.style.overflow = 'hidden';

  let timer = null;
  let done = false;

  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    try { sessionStorage.setItem('kamakiris-intro', '1'); } catch (e) { /* なにもしない */ }
    box.classList.add('is-leaving');
    document.body.style.overflow = '';
    setTimeout(() => box.remove(), 260);
    window.removeEventListener('keydown', finish);
    document.dispatchEvent(new CustomEvent('intro:done'));
  };

  box.addEventListener('click', finish);
  box.addEventListener('touchstart', finish, { passive: true });
  window.addEventListener('keydown', finish);

  let line = 0;
  let char = 0;
  const type = () => {
    if (done) return;
    if (line >= lines.length) {
      timer = setTimeout(finish, END_PAUSE);
      return;
    }
    char += 1;
    const typed = lines.slice(0, line).join('\n') + (line ? '\n' : '') + lines[line].slice(0, char);
    screen.textContent = typed;
    if (char >= lines[line].length) {
      line += 1;
      char = 0;
      timer = setTimeout(type, LINE_PAUSE);
    } else {
      timer = setTimeout(type, CHAR_MS);
    }
  };
  type();
})();
