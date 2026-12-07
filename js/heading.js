/*
  heading.js
  セクション見出しを anime.js の scrambleText で出す（デザイン仕様書 7-2）
  - 0 と 1 がパラパラ入れ替わり、左から正しい文字に決まる
  - 画面に入ったとき1回。PC はカーソルを合わせるともう一度
  - 動きが苦手な人の設定では動かさない
  - anime.js が読み込めないときは、見出しはそのまま表示される
  ※ index.html をダブルクリックで開いても動くよう、普通の script から import() で読み込む
*/
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const headings = document.querySelectorAll('.js-scramble');
  if (reduceMotion || !headings.length || !('IntersectionObserver' in window)) return;

  const ANIME_URL = 'https://cdn.jsdelivr.net/npm/animejs@4.5.0/+esm';

  import(ANIME_URL).then(({ animate, scrambleText }) => {
    const running = new WeakMap();

    const scramble = (heading) => {
      const target = heading.querySelector('.scramble');
      if (!target) return;
      const prev = running.get(target);
      if (prev && !prev.completed) return; // 動いている途中なら何もしない
      running.set(target, animate(target, {
        innerHTML: scrambleText({
          chars: '01',
          cursor: '█',
          from: 'left',
          revealRate: 20,
          settleDuration: 400,
        }),
      }));
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        scramble(entry.target);
        io.unobserve(entry.target); // 1回だけ
      });
    }, { threshold: 0.6 });

    const canHover = window.matchMedia('(hover: hover)').matches;
    headings.forEach((h) => {
      io.observe(h);
      if (canHover) h.addEventListener('mouseenter', () => scramble(h));
    });
  }).catch(() => {
    // 読み込めなくても見出しはそのまま読める
  });
})();
