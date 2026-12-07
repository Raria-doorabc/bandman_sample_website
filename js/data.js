/*
  サイトに表示するデータ（band-settings.md より）
  日付は "YYYY.MM.DD" の形で書く。JS で「日」「月（JAN など）」「年」に分けて表示する。
  チケットの発売日・受付締切はダミー（デザイン仕様書 11章 #3）。
*/
const SITE_DATA = {
  lives: [
    {
      date: '2027.01.17',
      title: '1st EP『KAMAKIRI』リリース記念ワンマン',
      place: '下北沢 ROCK NEST',
      open: '17:30',
      start: '18:00',
      price: '前売 ¥3,000 / 当日 ¥3,500（+1D）',
      ticketStart: '2026.11.15',
      ticketEnd: '2027.01.16',
      soldOut: false,
      ticketUrl: '#',
    },
    {
      date: '2027.02.20',
      title: '対バン企画「CLAW NIGHT vol.3」',
      place: '新宿 BLACK HIVE',
      open: '18:00',
      start: '18:30',
      price: '前売 ¥2,500 / 当日 ¥3,000（+1D）',
      note: '共演：The Locusts / 夜光虫',
      ticketStart: '2026.12.20',
      ticketEnd: '2027.02.19',
      soldOut: false,
      ticketUrl: '#',
    },
    {
      date: '2027.03.27',
      title: '春の野外フェス「GREEN STAGE FES 2027」',
      place: '千葉 みどりの丘公園 野外ステージ',
      open: '10:00',
      start: '11:00',
      price: '¥6,800（1日券）',
      note: '出演時間は後日発表',
      ticketStart: '2027.01.10',
      ticketEnd: '2027.03.20',
      soldOut: false,
      ticketUrl: '#',
    },
  ],

  news: [
    { date: '2026.12.05', category: 'GOODS', title: '新作グッズ「鎌Tシャツ」「ロゴタオル」発売決定！' },
    { date: '2026.11.20', category: 'LIVE', title: '3/27「GREEN STAGE FES 2027」出演決定！' },
    { date: '2026.11.11', category: 'MUSIC', title: '1st EP『KAMAKIRI』配信スタート！' },
    { date: '2026.11.01', category: 'LIVE', title: '1/17 リリース記念ワンマンライブ開催決定！' },
    { date: '2026.10.15', category: 'INFO', title: 'オフィシャルサイトをリニューアルしました。' },
  ],

  tracks: [
    { no: 1, title: 'ka', length: '2:48', image: 'images/track-01.svg' },
    { no: 2, title: 'Ma', length: '3:32', image: 'images/track-02.svg' },
    { no: 3, title: 'Ki', length: '3:05', image: 'images/track-03.svg' },
    { no: 4, title: 'Ri', length: '4:21', image: 'images/track-04.svg' },
  ],

  goods: [
    { name: '鎌Tシャツ（ブラック）', price: '¥3,500', where: '通販あり', image: 'images/goods-tshirt.svg', alt: '黒いTシャツ。胸に緑の鎌のマーク', isNew: true, soldOut: false, url: '#' },
    { name: 'ロゴタオル', price: '¥2,000', where: '通販あり', image: 'images/goods-towel.svg', alt: '黒いマフラータオル。緑のロゴ入り', isNew: true, soldOut: false, url: '#' },
    { name: 'ロゴステッカーセット', price: '¥800', where: '通販あり', image: 'images/goods-stickers.svg', alt: 'ロゴ・鎌・メンバー名のステッカー3枚', isNew: false, soldOut: false, url: '#' },
    { name: '【CD】1st EP『KAMAKIRI』', price: '¥1,800', where: '会場・通販限定盤', image: 'images/goods-cd.svg', alt: '1st EP『KAMAKIRI』の CD ジャケットとディスク', isNew: false, soldOut: false, url: '#' },
  ],
};
