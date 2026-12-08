// After vite build: write one localized index.html per locale, plus sitemap, robots, privacy page and vercel-friendly copies.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const dist = new URL('../dist/', import.meta.url).pathname;
const cfgSrc = await readFile(new URL('../src/config.ts', import.meta.url), 'utf8');
const pick = (k) => (cfgSrc.match(new RegExp(`${k}:\\s*'([^']*)'`)) || [])[1] || '';
const SITE = pick('siteUrl');
const REPO = pick('repoUrl');
const ADS = pick('adsenseClient');
const PLAUSIBLE = pick('plausibleDomain');

const SEO = {
  zh: {
    lang: 'zh-CN', og: 'zh_CN',
    title: '成语成真：把成语照字面演出来的四秒小游戏',
    desc: '每关一个成语，照字面演出来：大海捞针、守株待兔、画蛇添足。每天十关，所有人同一套，还能看英语、法语、西语怎么说。',
    h1: '成语成真',
    body: '每关一个成语，四秒钟照字面演出来。每天十关，所有人同一套，另有无尽模式和收集图鉴。演完看看英语、法语、西语里同一个意思怎么说。',
    privacy: '隐私说明', privacyBody: '游戏进度只存在你自己的浏览器里。我们不收集账号和个人信息。如果开启了统计，只记录不含个人身份的页面访问次数。如果开启了广告，广告商可能使用 Cookie，你可以在浏览器设置里关闭。',
    back: '回到游戏',
  },
  en: {
    lang: 'en', og: 'en_US',
    title: 'Idioms, Literally: Chinese idioms as 4-second microgames',
    desc: 'A daily browser mini-game. Each round is a Chinese idiom you act out literally, like fishing a needle out of the sea. Then see how English says it. Ten rounds a day, same for everyone.',
    h1: 'Idioms, Literally',
    body: 'Each round is a Chinese idiom you act out literally in about four seconds. Ten rounds a day, the same for everyone, plus an endless mode and an album. After each one you see how English, French and Spanish say the same thing.',
    privacy: 'Privacy', privacyBody: 'Your progress stays in your own browser. We do not collect accounts or personal data. If analytics is on, it only counts page views without personal identifiers. If ads are on, the ad provider may use cookies, which you can block in your browser settings.',
    back: 'Back to the game',
  },
  fr: {
    lang: 'fr', og: 'fr_FR',
    title: 'Au pied de la lettre : des expressions chinoises en micro-jeux',
    desc: 'Un mini-jeu quotidien dans le navigateur. Chaque manche est une expression chinoise à jouer au pied de la lettre, puis on découvre comment le français la dit. Dix manches par jour, les mêmes pour tous.',
    h1: 'Au pied de la lettre',
    body: 'Chaque manche est une expression chinoise à jouer au pied de la lettre en quatre secondes environ. Dix manches par jour, les mêmes pour tout le monde, un mode sans fin et un album. Ensuite, on voit comment le français, l’anglais et l’espagnol disent la même chose.',
    privacy: 'Confidentialité', privacyBody: 'Ta progression reste dans ton navigateur. Nous ne collectons ni compte ni donnée personnelle. Si les statistiques sont activées, elles comptent seulement les visites sans identifiant personnel. Si la publicité est activée, la régie peut utiliser des cookies, que tu peux bloquer dans ton navigateur.',
    back: 'Retour au jeu',
  },
  es: {
    lang: 'es', og: 'es_ES',
    title: 'Al pie de la letra: expresiones chinas en microjuegos',
    desc: 'Un minijuego diario en el navegador. Cada ronda es una expresión china que representas al pie de la letra, y luego ves cómo se dice en español. Diez rondas al día, las mismas para todos.',
    h1: 'Al pie de la letra',
    body: 'Cada ronda es una expresión china que representas al pie de la letra en unos cuatro segundos. Diez rondas al día, las mismas para todos, un modo infinito y un álbum. Después ves cómo lo dicen el español, el inglés y el francés.',
    privacy: 'Privacidad', privacyBody: 'Tu progreso se guarda solo en tu navegador. No recogemos cuentas ni datos personales. Si las estadísticas están activas, solo cuentan visitas sin datos personales. Si los anuncios están activos, el proveedor puede usar cookies, que puedes bloquear en tu navegador.',
    back: 'Volver al juego',
  },
};
const LOCS = Object.keys(SEO);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const base = await readFile(dist + 'index.html', 'utf8');

function page(l) {
  const s = SEO[l];
  const url = `${SITE}/${l}/`;
  const alt = LOCS.map((k) => `<link rel="alternate" hreflang="${SEO[k].lang}" href="${SITE}/${k}/" />`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${SITE}/en/" />`;
  const ld = { '@context': 'https://schema.org', '@type': 'VideoGame', name: s.h1, alternateName: LOCS.filter((k) => k !== l).map((k) => SEO[k].h1), description: s.desc, url, inLanguage: s.lang, genre: ['Party', 'Puzzle', 'Educational'], gamePlatform: ['Web browser', 'WeChat Mini Game', 'Douyin Mini Game'], applicationCategory: 'Game', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, codeRepository: REPO, image: `${SITE}/og-${l === 'zh' ? 'zh' : 'en'}.png` };
  const head = [
    `<title>${esc(s.title)}</title>`,
    `<meta name="description" content="${esc(s.desc)}" />`,
    `<link rel="canonical" href="${url}" />`,
    alt,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${esc(s.title)}" />`,
    `<meta property="og:description" content="${esc(s.desc)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:locale" content="${s.og}" />`,
    `<meta property="og:image" content="${SITE}/og-${l === 'zh' ? 'zh' : 'en'}.png" />`,
    `<meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="theme-color" content="#ffffff" />`,
    `<script type="application/ld+json">${JSON.stringify(ld)}</script>`,
    ADS ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS}" crossorigin="anonymous"></script>` : '',
    PLAUSIBLE ? `<script defer data-domain="${PLAUSIBLE}" src="https://plausible.io/js/script.js"></script>` : '',
  ].filter(Boolean).join('\n');
  return base
    .replace(/<html lang="[^"]*">/, `<html lang="${s.lang}">`)
    .replace(/<title>[\s\S]*?<\/title>\s*<meta name="description"[^>]*>/, head)
    .replace(/<main id="noscript-copy">[\s\S]*?<\/main>/, `<main id="noscript-copy">\n  <h1>${esc(s.h1)}</h1>\n  <p>${esc(s.body)}</p>\n  <p><a href="/${l}/privacy.html">${esc(s.privacy)}</a></p>\n</main>`);
}

function privacy(l) {
  const s = SEO[l];
  return `<!doctype html><html lang="${s.lang}"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${esc(s.privacy)} · ${esc(s.h1)}</title><link rel="canonical" href="${SITE}/${l}/privacy.html" /><style>body{font:18px/1.6 system-ui,sans-serif;max-width:680px;margin:48px auto;padding:0 20px;color:#1c2024}a{color:#3e63dd}</style></head><body><h1>${esc(s.privacy)}</h1><p>${esc(s.privacyBody)}</p><p><a href="/${l}/">${esc(s.back)}</a></p></body></html>`;
}

for (const l of LOCS) {
  await mkdir(dist + l, { recursive: true });
  await writeFile(`${dist}${l}/index.html`, page(l));
  await writeFile(`${dist}${l}/privacy.html`, privacy(l));
}
// Root serves the English page; vercel.json redirects zh browsers to /zh/ via the client-side locale picker.
await writeFile(dist + 'index.html', page('en'));
const today = new Date().toISOString().slice(0, 10);
await writeFile(dist + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${LOCS.map((l) => `  <url><loc>${SITE}/${l}/</loc><lastmod>${today}</lastmod>${LOCS.map((k) => `<xhtml:link rel="alternate" hreflang="${SEO[k].lang}" href="${SITE}/${k}/"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/en/"/></url>`).join('\n')}\n</urlset>\n`);
await writeFile(dist + 'robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
if (ADS) await writeFile(dist + 'ads.txt', `google.com, ${ADS.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`);
console.log('postbuild: wrote', LOCS.map((l) => `/${l}/`).join(' '), 'sitemap robots privacy', ADS ? 'ads.txt' : '(no adsense id)');
