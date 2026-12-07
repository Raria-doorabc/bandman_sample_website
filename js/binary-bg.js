/*
  binary-bg.js
  画面いっぱいに 0 と 1 を敷き詰め、ときどき数字を入れ替える
  - タブが見えていないときは止める
  - 動きが苦手な人の設定では止めたまま（静止画）
*/
(() => {
  const canvas = document.getElementById('binary-bg');
  if (!canvas || !canvas.getContext) return;

  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLOR = getComputedStyle(document.documentElement).getPropertyValue('--color-binary').trim() || 'rgba(57,255,20,0.07)';
  const FONT_SIZE = 18;
  const CELL_W = 11;
  const CELL_H = 18;
  const INTERVAL = 200; // 0.2秒ごと
  const CHANGE_RATE = 0.012; // 1回で入れ替える割合

  let cols = 0;
  let rows = 0;
  let cells = [];
  let timer = null;

  const drawCell = (i) => {
    const x = (i % cols) * CELL_W;
    const y = Math.floor(i / cols) * CELL_H;
    ctx.clearRect(x, y, CELL_W, CELL_H);
    ctx.fillText(cells[i], x, y + CELL_H - 3);
  };

  const setup = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `${FONT_SIZE}px VT323, monospace`;
    ctx.fillStyle = COLOR;

    cols = Math.ceil(w / CELL_W);
    rows = Math.ceil(h / CELL_H);
    cells = Array.from({ length: cols * rows }, () => (Math.random() < 0.5 ? '0' : '1'));
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < cells.length; i += 1) drawCell(i);
  };

  const tick = () => {
    const n = Math.max(1, Math.floor(cells.length * CHANGE_RATE));
    for (let k = 0; k < n; k += 1) {
      const i = Math.floor(Math.random() * cells.length);
      cells[i] = cells[i] === '0' ? '1' : '0';
      drawCell(i);
    }
  };

  const start = () => {
    if (reduceMotion || timer) return;
    timer = setInterval(tick, INTERVAL);
  };

  const stop = () => {
    clearInterval(timer);
    timer = null;
  };

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(setup, 150);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  const init = () => {
    setup();
    start();
  };

  if (document.fonts && document.fonts.load) {
    document.fonts.load(`${FONT_SIZE}px VT323`).then(init, init);
  } else {
    init();
  }
})();
