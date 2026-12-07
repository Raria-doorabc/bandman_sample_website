/*
  logo-mosaic.js
  ヒーローのロゴを「モザイク → くっきり」に変える（0.8秒・最初に1回）
  PC ではカーソルを合わせるともう一度再生する
  ※ h1 の文字はそのまま残すので、読み上げには影響しない
*/
(() => {
  const h1 = document.querySelector('.hero__logo');
  const canvas = document.getElementById('hero-logo-canvas');
  const textEl = document.getElementById('hero-logo-text');
  if (!h1 || !canvas || !textEl || !canvas.getContext) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  const source = document.createElement('canvas');
  const small = document.createElement('canvas');
  const DURATION = 800;
  const BLOCKS = [28, 20, 14, 10, 7, 5, 3, 2, 1]; // モザイクの粗さ（px）

  let playing = false;

  // 文字を source に描く
  const drawSource = () => {
    const rect = h1.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    canvas.width = source.width = w;
    canvas.height = source.height = h;

    const style = getComputedStyle(h1);
    const sctx = source.getContext('2d');
    const text = textEl.textContent.trim();
    let size = h;
    sctx.font = `700 ${size}px ${style.fontFamily}`;
    const measured = sctx.measureText(text).width;
    if (measured > w) size = Math.floor((size * w) / measured);
    sctx.font = `700 ${size}px ${style.fontFamily}`;
    sctx.clearRect(0, 0, w, h);
    sctx.fillStyle = style.color;
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText(text, w / 2, h / 2 + size * 0.04);
  };

  // block の粗さで描く
  const drawMosaic = (block) => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    if (block <= 1) {
      ctx.drawImage(source, 0, 0);
      return;
    }
    small.width = Math.max(1, Math.ceil(w / block));
    small.height = Math.max(1, Math.ceil(h / block));
    const sctx = small.getContext('2d');
    sctx.imageSmoothingEnabled = true;
    sctx.clearRect(0, 0, small.width, small.height);
    sctx.drawImage(source, 0, 0, small.width, small.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small, 0, 0, small.width, small.height, 0, 0, small.width * block, small.height * block);
  };

  const play = () => {
    if (playing) return;
    playing = true;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / DURATION);
      drawMosaic(BLOCKS[Math.min(BLOCKS.length - 1, Math.floor(p * BLOCKS.length))]);
      if (p < 1) requestAnimationFrame(step);
      else playing = false;
    };
    requestAnimationFrame(step);
  };

  const init = () => {
    drawSource();
    h1.classList.add('is-canvas');
    if (reduceMotion) {
      drawMosaic(1);
      return;
    }
    drawMosaic(BLOCKS[0]);
    // ターミナル演出があれば、終わってから再生する
    if (document.querySelector('.terminal.is-active:not(.is-leaving)')) {
      document.addEventListener('intro:done', play, { once: true });
    } else {
      play();
    }
    if (window.matchMedia('(hover: hover)').matches) {
      h1.addEventListener('mouseenter', play);
    }
  };

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      drawSource();
      drawMosaic(1);
    }, 150);
  });

  const family = getComputedStyle(h1).fontFamily;
  if (document.fonts && document.fonts.load) {
    Promise.all([
      document.fonts.load(`700 40px ${family}`, textEl.textContent),
      document.fonts.ready,
    ]).then(init, init);
  } else {
    init();
  }
})();
