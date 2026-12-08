import { LOCALES, type Locale } from './types';

export type Msg = {
  title: string;
  tagline: string;
  daily: string;
  dailyDone: string;
  endless: string;
  album: string;
  howTo: string;
  howToBody: string;
  play: string;
  again: string;
  share: string;
  copied: string;
  shared: string;
  revive: string;
  reviveHint: string;
  menu: string;
  back: string;
  lives: string;
  score: string;
  best: string;
  streak: string;
  cleared: string;
  great: string;
  oops: string;
  overDaily: string;
  overEndless: string;
  locked: string;
  found: string;
  ad: string;
  language: string;
  shareText: (n: number, total: number, day: number, grid: string) => string;
  shareEndless: (n: number) => string;
  nextDaily: string;
  adLabel: string;
  dailyNo: (n: number) => string;
  speedUp: string;
  sayLabel: string;
  mods: Record<'none' | 'mirror' | 'fast' | 'flip', string>;
  bonus: string;
  bonusDone: string;
  peek: string;
  friendDaily: (n: number) => string;
  friendEndless: (n: number) => string;
  pinyin: string;
  literal: string;
};

export const MESSAGES: Record<Locale, Msg> = {
  zh: {
    title: '成语成真',
    tagline: '每关照字面演一个成语，四秒一关。再看看英法西三种语言怎么说。',
    daily: '今日挑战',
    dailyDone: '今日已完成',
    endless: '无尽模式',
    album: '图鉴',
    howTo: '怎么玩',
    howToBody: '每关出现一个成语和一句提示，照字面把它做出来就算过关，大约四秒一关。过关后能看到英语怎么说同一个意思。越往后越快，错三次结束。',
    play: '开始',
    again: '再来一局',
    share: '分享战绩',
    copied: '已复制，去粘贴给朋友吧',
    shared: '已分享',
    revive: '看广告复活一次',
    reviveHint: '复活后从下一关继续',
    menu: '主菜单',
    back: '返回',
    lives: '生命',
    score: '过关',
    best: '最高',
    streak: '连续天数',
    cleared: '过关',
    great: '成了！',
    oops: '差一点',
    overDaily: '今日挑战完成',
    overEndless: '游戏结束',
    locked: '还没遇到',
    found: '已解锁',
    ad: '广告',
    language: '语言',
    shareText: (n, total, day, grid) => `成语成真 第${day}期 ${n}/${total}\n${grid}`,
    shareEndless: (n) => `我在「成语成真」无尽模式连过 ${n} 关，你能过几关？`,
    nextDaily: '每天北京时间 0 点更新新的一期',
    adLabel: '广告位',
    dailyNo: (n) => `第 ${n} 期`,
    speedUp: '加速！',
    sayLabel: '英语里说',
    mods: { none: '', mirror: '今日变化：镜像', fast: '今日变化：加速', flip: '今日变化：倒过来' },
    bonus: '看广告再玩 5 关',
    bonusDone: '加赛完成',
    peek: '看广告先睹为快',
    friendDaily: (n) => `朋友今天过了 ${n}/10，轮到你了`,
    friendEndless: (n) => `朋友在这一局连过 ${n} 关，挑战他`,
    pinyin: '拼音',
    literal: '字面',
  },
  en: {
    title: 'Idioms, Literally',
    tagline: 'Chinese idioms as four-second microgames. Then see how English says it.',
    daily: 'Daily run',
    dailyDone: 'Done for today',
    endless: 'Endless',
    album: 'Album',
    howTo: 'How to play',
    howToBody: 'Each round is a Chinese idiom, shown as its literal picture. Do exactly what the words say, in about four seconds. After each round you see how English says the same thing. Rounds speed up. Three misses and you are out.',
    play: 'Play',
    again: 'Play again',
    share: 'Share result',
    copied: 'Copied. Paste it to a friend.',
    shared: 'Shared',
    revive: 'Watch an ad to revive',
    reviveHint: 'You continue from the next round',
    menu: 'Menu',
    back: 'Back',
    lives: 'Lives',
    score: 'Cleared',
    best: 'Best',
    streak: 'Day streak',
    cleared: 'cleared',
    great: 'Nailed it!',
    oops: 'So close',
    overDaily: 'Daily run done',
    overEndless: 'Game over',
    locked: 'Not met yet',
    found: 'Unlocked',
    ad: 'Ad',
    language: 'Language',
    shareText: (n, total, day, grid) => `Idioms, Literally #${day} ${n}/${total}\n${grid}`,
    shareEndless: (n) => `I cleared ${n} Chinese idioms in a row in Idioms, Literally. Your turn.`,
    nextDaily: 'A new daily run every day at midnight Beijing time, UTC+8',
    adLabel: 'Ad space',
    dailyNo: (n) => `No. ${n}`,
    speedUp: 'Faster!',
    sayLabel: 'In English',
    mods: { none: '', mirror: 'Today: mirror mode', fast: 'Today: fast mode', flip: 'Today: upside down' },
    bonus: 'Watch an ad for 5 bonus rounds',
    bonusDone: 'Bonus rounds done',
    peek: 'Watch an ad to peek',
    friendDaily: (n) => `A friend got ${n}/10 today. Your turn.`,
    friendEndless: (n) => `A friend cleared ${n} on this run. Beat it.`,
    pinyin: 'Pinyin',
    literal: 'Literally',
  },
  fr: {
    title: 'Au pied de la lettre',
    tagline: 'Des expressions chinoises en micro-jeux de quatre secondes. Puis, comment on le dit en français.',
    daily: 'Défi du jour',
    dailyDone: 'Défi du jour terminé',
    endless: 'Mode infini',
    album: 'Album',
    howTo: 'Comment jouer',
    howToBody: 'Chaque manche est une expression chinoise, montrée au pied de la lettre. Fais exactement ce que disent les mots, en quatre secondes environ. Ensuite, tu vois comment on dit la même chose en français. Ça accélère. Trois erreurs et c’est fini.',
    play: 'Jouer',
    again: 'Rejouer',
    share: 'Partager',
    copied: 'Copié. Envoie-le à un ami.',
    shared: 'Partagé',
    revive: 'Regarder une pub pour continuer',
    reviveHint: 'Tu reprends à la manche suivante',
    menu: 'Menu',
    back: 'Retour',
    lives: 'Vies',
    score: 'Réussies',
    best: 'Record',
    streak: 'Jours d’affilée',
    cleared: 'réussies',
    great: 'Bien joué !',
    oops: 'Presque',
    overDaily: 'Défi du jour terminé',
    overEndless: 'Partie terminée',
    locked: 'Pas encore rencontrée',
    found: 'Débloquée',
    ad: 'Pub',
    language: 'Langue',
    shareText: (n, total, day, grid) => `Au pied de la lettre n°${day} ${n}/${total}\n${grid}`,
    shareEndless: (n) => `J’ai enchaîné ${n} expressions dans Au pied de la lettre. À toi !`,
    nextDaily: 'Un nouveau défi chaque jour à minuit, heure de Pékin, UTC+8',
    adLabel: 'Espace publicitaire',
    dailyNo: (n) => `N° ${n}`,
    speedUp: 'Plus vite !',
    sayLabel: 'En français',
    mods: { none: '', mirror: 'Aujourd’hui : mode miroir', fast: 'Aujourd’hui : mode rapide', flip: 'Aujourd’hui : la tête en bas' },
    bonus: 'Une pub pour 5 manches bonus',
    bonusDone: 'Manches bonus terminées',
    peek: 'Une pub pour jeter un œil',
    friendDaily: (n) => `Un ami a fait ${n}/10 aujourd’hui. À toi.`,
    friendEndless: (n) => `Un ami en a réussi ${n} sur cette partie. Fais mieux.`,
    pinyin: 'Pinyin',
    literal: 'Au pied de la lettre',
  },
  es: {
    title: 'Al pie de la letra',
    tagline: 'Expresiones chinas en microjuegos de cuatro segundos. Luego, cómo se dice en español.',
    daily: 'Reto del día',
    dailyDone: 'Reto de hoy completado',
    endless: 'Modo infinito',
    album: 'Álbum',
    howTo: 'Cómo se juega',
    howToBody: 'Cada ronda es una expresión china, mostrada al pie de la letra. Haz justo lo que dicen las palabras, en unos cuatro segundos. Después verás cómo se dice lo mismo en español. Cada vez va más rápido. Con tres fallos, se acaba.',
    play: 'Jugar',
    again: 'Otra vez',
    share: 'Compartir',
    copied: 'Copiado. Envíaselo a un amigo.',
    shared: 'Compartido',
    revive: 'Ver un anuncio para seguir',
    reviveHint: 'Sigues desde la siguiente ronda',
    menu: 'Menú',
    back: 'Volver',
    lives: 'Vidas',
    score: 'Superadas',
    best: 'Récord',
    streak: 'Días seguidos',
    cleared: 'superadas',
    great: '¡Bien hecho!',
    oops: 'Casi',
    overDaily: 'Reto del día completado',
    overEndless: 'Fin de la partida',
    locked: 'Aún no la has visto',
    found: 'Desbloqueada',
    ad: 'Anuncio',
    language: 'Idioma',
    shareText: (n, total, day, grid) => `Al pie de la letra n.º ${day} ${n}/${total}\n${grid}`,
    shareEndless: (n) => `He superado ${n} expresiones seguidas en Al pie de la letra. ¿Y tú?`,
    nextDaily: 'Un reto nuevo cada día a medianoche, hora de Pekín, UTC+8',
    adLabel: 'Espacio publicitario',
    dailyNo: (n) => `N.º ${n}`,
    speedUp: '¡Más rápido!',
    sayLabel: 'En español',
    mods: { none: '', mirror: 'Hoy: modo espejo', fast: 'Hoy: modo rápido', flip: 'Hoy: al revés' },
    bonus: 'Mira un anuncio para 5 rondas extra',
    bonusDone: 'Rondas extra completadas',
    peek: 'Mira un anuncio para echar un vistazo',
    friendDaily: (n) => `Un amigo sacó ${n}/10 hoy. Te toca.`,
    friendEndless: (n) => `Un amigo superó ${n} en esta partida. Supéralo.`,
    pinyin: 'Pinyin',
    literal: 'Al pie de la letra',
  },
};

export const LOCALE_NAMES: Record<Locale, string> = { zh: '中文', en: 'English', fr: 'Français', es: 'Español' };

export function pickLocale(hint: string | null, stored: string | null, accept: readonly string[]): Locale {
  const norm = (s: string | null | undefined) => (s || '').toLowerCase().slice(0, 2);
  const ok = (s: string): s is Locale => (LOCALES as readonly string[]).includes(s);
  // An explicit channel hint in the link wins, then the saved choice, then the device language, then English.
  for (const c of [norm(hint), norm(stored), ...accept.map(norm)]) if (ok(c)) return c;
  return 'en';
}
