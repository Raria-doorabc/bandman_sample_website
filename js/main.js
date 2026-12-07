/*
  main.js
  - data.js のデータから LIVE / NEWS / MUSIC / GOODS を表示する
  - ヘッダー・メニュー・今見ているセクション・表示の演出
*/
(() => {
  const data = window.SITE_DATA || (typeof SITE_DATA !== 'undefined' ? SITE_DATA : null);
  if (!data) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DAY = 24 * 60 * 60 * 1000;
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  /* ---------- 小さな道具 ---------- */

  // innerHTML に入れる文字をエスケープする
  const esc = (value) =>
    String(value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[ch]);

  // "2027.01.17" → Date（その日の 0:00）
  const toDate = (text) => {
    const [y, m, d] = text.split('.').map(Number);
    return new Date(y, m - 1, d);
  };

  const today = (() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  })();

  // 日付を「日・月・年・曜日」に分ける
  const splitDate = (text) => {
    const date = toDate(text);
    return {
      dd: String(date.getDate()).padStart(2, '0'),
      mm: String(date.getMonth() + 1).padStart(2, '0'),
      mon: MONTHS[date.getMonth()],
      yyyy: String(date.getFullYear()),
      wd: WEEKDAYS[date.getDay()],
    };
  };

  // "2027.01.16" → "1.16"
  const shortDate = (text) => {
    const date = toDate(text);
    return `${date.getMonth() + 1}.${date.getDate()}`;
  };

  // チケットの状況（6-3）。強いものから順に1つだけ返す
  const ticketStatus = (live) => {
    if (live.soldOut) return { key: 'soldout', label: 'SOLD OUT' };

    const showDays = Math.round((toDate(live.date) - today) / DAY);
    const start = live.ticketStart ? toDate(live.ticketStart) : null;
    const end = live.ticketEnd ? toDate(live.ticketEnd) : null;
    const onSale = (!start || today >= start) && (!end || today <= end);

    if (onSale && end && (end - today) / DAY <= 7) return { key: 'lastcall', label: 'LAST CALL' };
    if (showDays >= 0 && showDays <= 14) return { key: 'soon', label: 'SOON' };
    if (onSale) return { key: 'onsale', label: 'ON SALE' };
    return null;
  };

  // チケットの説明文
  const ticketText = (live) => {
    if (live.soldOut) return '売り切れました';
    const start = live.ticketStart ? toDate(live.ticketStart) : null;
    if (start && today < start) return `${shortDate(live.ticketStart)} 発売開始`;
    if (live.ticketEnd) return `発売中（${shortDate(live.ticketEnd)} 受付締切）`;
    return '発売中';
  };

  const tagHtml = (status) =>
    status ? `<span class="tag tag--${status.key}">${status.label}</span>` : '';

  /* ---------- LIVE ---------- */
  const lives = [...data.lives].sort((a, b) => toDate(a.date) - toDate(b.date));
  const next = lives[0];
  const rest = lives.slice(1);

  if (next) {
    const d = splitDate(next.date);
    const status = ticketStatus(next);

    // ヒーローの帯
    const strip = document.getElementById('next-strip');
    if (strip) {
      strip.innerHTML = `
        <div class="next-strip__inner">
          <a class="next-strip__link" href="#next-live">
            <span class="next-strip__label">NEXT LIVE</span>
            <span class="next-strip__main"><span class="next-strip__date">${d.mm}.${d.dd} ${d.wd}</span>${esc(next.place)}</span>
          </a>
          <a class="button button--primary" href="${esc(next.ticketUrl)}">▶ TICKET</a>
        </div>`;
    }

    // NEXT LIVE パネル
    const box = document.getElementById('next-live');
    if (box) {
      const note = next.note ? `<dt>備考</dt><dd>${esc(next.note)}</dd>` : '';
      box.innerHTML = `
        <article class="next-live" aria-labelledby="next-live-title">
          <div class="panel panel--accent">
            <div class="next-live__head">
              <h3 class="next-live__label js-scramble" aria-label="NEXT LIVE"><span class="scramble" aria-hidden="true">// NEXT LIVE</span></h3>
              ${tagHtml(status)}
            </div>
            <p class="next-live__date">
              <span class="next-live__dd">${d.dd}</span>
              <span class="next-live__mya"><span>${d.mon}</span><span>${d.yyyy}</span><span>(${d.wd})</span></span>
            </p>
            <p class="next-live__title" id="next-live-title">${esc(next.title)}</p>
            <dl class="next-live__facts">
              <dt>会場</dt><dd>${esc(next.place)}</dd>
              <dt>OPEN/START</dt><dd>${esc(next.open)} / ${esc(next.start)}</dd>
              <dt>料金</dt><dd>${esc(next.price)}</dd>
              <dt>チケット</dt><dd>${esc(ticketText(next))}</dd>
              ${note}
            </dl>
            <a class="button button--primary" href="${esc(next.ticketUrl)}">▶ GET TICKET</a>
          </div>
        </article>`;
    }
  }

  const liveList = document.getElementById('live-list');
  if (liveList) {
    liveList.innerHTML = rest.map((live) => {
      const d = splitDate(live.date);
      const status = ticketStatus(live);
      return `
        <li class="live-row" tabindex="0">
          <p class="live-date">
            <span class="live-date__dd">${d.dd}</span>
            <span class="live-date__my"><span>${d.mon}</span><span>${d.yyyy}</span><span>(${d.wd})</span></span>
          </p>
          <div class="live-info">
            <p class="live-info__title">${esc(live.title)}${tagHtml(status)}</p>
            <p class="live-info__venue">${esc(live.place)} ／ OPEN ${esc(live.open)} / START ${esc(live.start)} ／ チケット ${esc(ticketText(live))}</p>
          </div>
        </li>`;
    }).join('');
  }

  /* ---------- NEWS（新しい順に5件） ---------- */
  const newsList = document.getElementById('news-list');
  if (newsList) {
    newsList.innerHTML = [...data.news]
      .sort((a, b) => toDate(b.date) - toDate(a.date))
      .slice(0, 5)
      .map((item) => `
        <li class="news-item">
          <time class="news-item__date" datetime="${esc(item.date.replace(/\./g, '-'))}">${esc(item.date)}</time>
          <span class="tag news-item__cat">${esc(item.category)}</span>
          <p class="news-item__title">${esc(item.title)}</p>
        </li>`)
      .join('');
  }

  /* ---------- MUSIC：曲のカード ---------- */
  const trackList = document.getElementById('track-list');
  if (trackList) {
    trackList.innerHTML = data.tracks.map((t) => {
      const first = esc(t.title.charAt(0));
      const others = esc(t.title.slice(1));
      return `
        <li class="card">
          <div class="card__media px-frame">
            <img src="${esc(t.image)}" alt="「${esc(t.title)}」のアートワーク" width="600" height="600" loading="lazy">
          </div>
          <div class="card__body">
            <p class="card__cat">TRACK ${String(t.no).padStart(2, '0')}</p>
            <p class="card__name"><span class="initial">${first}</span>${others}</p>
            <p class="card__num">${esc(t.length)}</p>
          </div>
        </li>`;
    }).join('');
  }

  /* ---------- GOODS ---------- */
  const goodsList = document.getElementById('goods-list');
  if (goodsList) {
    goodsList.innerHTML = data.goods.map((g) => {
      let badge = '';
      if (g.soldOut) badge = '<span class="tag tag--soldout card__badge">SOLD OUT</span>';
      else if (g.isNew) badge = '<span class="tag tag--new card__badge">NEW</span>';
      return `
        <li>
          <a class="card" href="${esc(g.url)}">
            <div class="card__media px-frame">
              <img src="${esc(g.image)}" alt="${esc(g.alt)}" width="600" height="600" loading="lazy">
              ${badge}
            </div>
            <div class="card__body">
              <p class="card__cat">${esc(g.where)}</p>
              <p class="card__name card__name--jp">${esc(g.name)}</p>
              <p class="card__num">${esc(g.price)}（税込）</p>
            </div>
          </a>
        </li>`;
    }).join('');
  }

  /* ---------- ヘッダー：ヒーローを過ぎたら背景をつける ---------- */
  const header = document.querySelector('.header');
  const hero = document.getElementById('hero');
  const updateHeader = () => {
    if (!header || !hero) return;
    const passed = hero.getBoundingClientRect().bottom <= header.offsetHeight + 1;
    header.classList.toggle('is-solid', passed);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ---------- スマホのメニュー ---------- */
  const menuButton = document.getElementById('menu-button');
  const nav = document.getElementById('global-nav');
  const setMenu = (open) => {
    if (!menuButton || !nav) return;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.querySelector('.visually-hidden').textContent = open ? 'メニューを閉じる' : 'メニューを開く';
    nav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        menuButton.focus();
      }
    });
    // PC 幅に戻ったらメニューを閉じる
    window.matchMedia('(min-width: 1024px)').addEventListener('change', () => setMenu(false));
  }

  /* ---------- 今見ているセクションに印をつける ---------- */
  const navLinks = [...document.querySelectorAll('.nav__link')];
  if ('IntersectionObserver' in window && navLinks.length) {
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const on = link.getAttribute('href') === `#${entry.target.id}`;
          if (on) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- 画面に入ったら表示（見出し以外） ---------- */
  const revealTargets = document.querySelectorAll(
    '#next-live, #live .sub-title, #live-list, #news-list, .release, #track-list, .players, .movie-main, .movie-list, #goods-list, .goods-cta, .contact'
  );
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    revealTargets.forEach((el) => {
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  /* ---------- ヒーロー写真のパララックス ---------- */
  const heroImg = document.getElementById('hero-img');
  if (heroImg && hero && !reduceMotion) {
    let ticking = false;
    const move = () => {
      const y = Math.min(window.scrollY, hero.offsetHeight);
      heroImg.style.transform = `translateY(${y * 0.25}px)`;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(move);
      }
    }, { passive: true });
  }
})();
