// Generates one HTML file per page from src/template.html so the site has clean
// addresses (e.g. /hakkimizda/, /hizmet/tubitak/) on static hosting like GitHub Pages.
// Usage: node scripts/build-pages.js   (run via `npm run build`)
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
// Public address of the site root. Change this if the site moves to its own domain.
const SITE_URL = (process.env.SITE_URL || 'https://arifarinmis.github.io/goodsan/').replace(/\/?$/, '/');

const template = fs.readFileSync(path.join(ROOT, 'src/template.html'), 'utf8');

const DEFAULT_DESCRIPTION =
  'GOODSAN Ar-Ge Danışmanlık: TÜBİTAK, KOSGEB, uluslararası programlar, yatırım teşvikleri ve ihracat desteklerinde uçtan uca kurumsal danışmanlık.';

const pages = [
  { path: '', title: 'GOODSAN | Ar-Ge, Hibe ve Teşvik Danışmanlığı', description: DEFAULT_DESCRIPTION },
  { path: 'hizmetlerimiz/', title: 'Hizmetlerimiz | GOODSAN', description: 'TÜBİTAK, KOSGEB, uluslararası programlar, yatırım ve bölgesel destekler, ihracat, dijital dönüşüm ve Ar-Ge/Tasarım Merkezi danışmanlığı.' },
  { path: 'hakkimizda/', title: 'Hakkımızda | GOODSAN', description: 'GOODSAN Ar-Ge Danışmanlık: ekibimiz, kurucumuz, referanslarımız ve iş birliklerimiz.' },
  { path: 'aktiviteler/', title: 'Aktiviteler | GOODSAN', description: 'GOODSAN etkinlikleri, eğitimleri, destek çağrısı duyuruları, bilgi notları ve blog yazıları.' },
  { path: 'iletisim/', title: 'İletişim | GOODSAN', description: 'GOODSAN Ar-Ge Danışmanlık ile telefon, WhatsApp veya e-posta üzerinden iletişime geçin. Ankara, Söğütözü.' },
];

// Service detail pages: read slug / name / shortDesc from servicesData in the template.
const servicesBlock = template.slice(template.indexOf('const servicesData = ['));
const serviceRe = /slug: '([^']+)',[\s\S]*?name: '((?:[^'\\]|\\.)+)',[\s\S]*?shortDesc: '((?:[^'\\]|\\.)+)'/g;
const servicesEnd = servicesBlock.indexOf('\n    ];');
for (const m of servicesBlock.slice(0, servicesEnd).matchAll(serviceRe)) {
  const unescape = (t) => t.replace(/\\'/g, "'");
  pages.push({
    path: `hizmet/${m[1]}/`,
    title: `${unescape(m[2])} | GOODSAN`,
    description: unescape(m[3]),
  });
}

const escapeAttr = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function render({ base, title, description, canonical }) {
  return template
    .replaceAll('{{BASE}}', base)
    .replaceAll('{{TITLE}}', escapeAttr(title))
    .replaceAll('{{DESCRIPTION}}', escapeAttr(description))
    .replaceAll('{{CANONICAL}}', canonical);
}

for (const page of pages) {
  const depth = page.path.split('/').filter(Boolean).length;
  const base = depth === 0 ? './' : '../'.repeat(depth);
  const outDir = path.join(ROOT, page.path);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, 'index.html'),
    render({ base, title: page.title, description: page.description, canonical: SITE_URL + page.path })
  );
}

// 404 page: GitHub Pages serves it for unknown addresses; it shows the homepage.
fs.writeFileSync(
  path.join(ROOT, '404.html'),
  render({ base: new URL(SITE_URL).pathname, title: pages[0].title, description: DEFAULT_DESCRIPTION, canonical: SITE_URL })
);

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(
  path.join(ROOT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.map((p) => `  <url>\n    <loc>${SITE_URL}${p.path}</loc>\n    <lastmod>${today}</lastmod>\n  </url>\n`).join('') +
    '</urlset>\n'
);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`);

console.log(`Built ${pages.length} pages + 404.html for ${SITE_URL}`);
