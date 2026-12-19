// Static site generator for the Whipple Disease Alliance.
// Reads content/<lang>/**/*.md, wraps each page in the shared layout and writes dist/.
import { marked } from 'marked';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, nav, ui } from './src/site.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const contentDir = path.join(root, 'content');
const outDir = path.join(root, 'dist');

const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : full.endsWith('.md') ? [full] : [];
  });
}

function parse(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) throw new Error(`Missing front matter: ${file}`);
  const meta = {};
  for (const line of match[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: match[2] };
}

function loadPages(lang) {
  const base = path.join(contentDir, lang);
  const pages = new Map();
  for (const file of walk(base)) {
    const slug = path.relative(base, file).replace(/\\/g, '/').replace(/\.md$/, '');
    pages.set(slug, { slug, lang, ...parse(file) });
  }
  return pages;
}

// Path from a page back to the dist root, so the site works from any sub-path.
const toRoot = (slug) => '../'.repeat(slug.split('/').length);
const pageUrl = (fromSlug, lang, slug) => `${toRoot(fromSlug)}${lang}/${slug}.html`;

function renderBody(page) {
  let html = marked.parse(page.body);
  // Internal links are written as @/section/page and stay inside the current language.
  html = html.replace(/href="@\/([^"#]*)(#[^"]*)?"/g, (_, slug, hash = '') =>
    `href="${pageUrl(page.slug, page.lang, slug)}${hash}"`);
  html = html.replace(/href="(https?:[^"]+)"/g, 'href="$1" rel="noopener"');
  // [1] style markers point to the source list at the bottom of the page.
  html = html.replace(/[ \t]*\[(\d+)\](?![^<]*<\/a>)/g, '<sup class="ref"><a href="#sources">$1</a></sup>');
  html = html.replace(/<h2>(Sources|Bronnen)<\/h2>/, '<h2 id="sources">$1</h2>');
  html = html.replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, '</table></div>');
  return html;
}

function sectionNav(page, pages, t) {
  const section = page.meta.section;
  if (!nav[section] || section === 'general') return '';
  const items = nav[section]
    .map((slug) => {
      const target = pages.get(slug);
      if (!target) return '';
      const current = slug === page.slug ? ' aria-current="page"' : '';
      const label = escapeHtml(target.meta.nav_title || target.meta.title);
      return `<li><a href="${pageUrl(page.slug, page.lang, slug)}"${current}>${label}</a></li>`;
    })
    .join('');
  return `<nav class="section-nav" aria-label="${escapeHtml(t.section[section])}">
    <p class="section-nav__title">${escapeHtml(t.section[section])}</p>
    <ul>${items}</ul>
  </nav>`;
}

function layout(page, pages) {
  const { meta, slug, lang } = page;
  const t = ui[lang];
  const rootPath = toRoot(slug);
  const section = meta.section || 'general';
  const isMedical = meta.medical === 'true';
  const otherLang = site.languages.find((l) => l !== lang);

  const mainNav = [
    ['patients/index', t.nav.patients, 'patients'],
    ['professionals/index', t.nav.professionals, 'professionals'],
    ['about', t.nav.about, 'general-about'],
    ['get-involved', t.nav.involved, 'general-involved'],
  ]
    .map(([target, label, key]) => {
      const active = section === key || slug === target ? ' aria-current="true"' : '';
      return `<a href="${pageUrl(slug, lang, target)}"${active}>${escapeHtml(label)}</a>`;
    })
    .join('');

  const reviewBadge = isMedical
    ? `<aside class="review" role="note">
        <strong>${escapeHtml(t.review.status)}</strong>
        <span>${escapeHtml(t.review.text)} ${escapeHtml(t.review.updated)} ${escapeHtml(site.lastUpdated[lang])}.</span>
      </aside>`
    : '';
  const disclaimer = isMedical ? `<p class="disclaimer">${escapeHtml(t.disclaimer)}</p>` : '';
  const sideNav = sectionNav(page, pages, t);
  const body = renderBody(page);
  const wide = meta.layout === 'home';

  const article = wide
    ? `<div class="home">${body}</div>`
    : `<div class="page${sideNav ? ' page--with-nav' : ''}">
        ${sideNav}
        <article class="prose${meta.layout ? ` prose--${meta.layout}` : ''}">
          <p class="eyebrow">${escapeHtml(t.section[section] || '')}</p>
          <h1>${escapeHtml(meta.title)}</h1>
          ${meta.description ? `<p class="lead">${escapeHtml(meta.description)}</p>` : ''}
          ${reviewBadge}
          ${body}
          ${disclaimer}
        </article>
      </div>`;

  const scripts = meta.layout === 'literature'
    ? `<script src="${rootPath}assets/literature.js" defer></script>` : '';

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(meta.title)} | ${escapeHtml(site.name)}</title>
<meta name="description" content="${escapeHtml(meta.description || t.tagline)}">
<link rel="alternate" hreflang="${otherLang}" href="${pageUrl(slug, otherLang, slug)}">
<link rel="icon" href="${rootPath}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${rootPath}assets/style.css">
</head>
<body class="section-${section}">
<a class="skip" href="#main">${escapeHtml(t.skip)}</a>
<header class="site-header">
  <div class="site-header__inner">
    <a class="brand" href="${pageUrl(slug, lang, 'index')}">
      <svg viewBox="0 0 40 28" width="40" height="28" aria-hidden="true"><circle cx="13" cy="14" r="11" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="27" cy="14" r="11" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>
      <span>Whipple Disease <b>Alliance</b></span>
    </a>
    <nav class="main-nav" aria-label="${escapeHtml(t.nav.label)}">${mainNav}</nav>
    <a class="lang" href="${pageUrl(slug, otherLang, slug)}" lang="${otherLang}" hreflang="${otherLang}">${escapeHtml(t.switchTo)}</a>
  </div>
</header>
<main id="main">
${article}
</main>
<footer class="site-footer">
  <div class="site-footer__inner">
    <div>
      <p class="site-footer__name">${escapeHtml(site.name)}</p>
      <p>${escapeHtml(t.tagline)}</p>
    </div>
    <nav aria-label="${escapeHtml(t.footer.label)}">
      <a href="${pageUrl(slug, lang, 'about')}">${escapeHtml(t.nav.about)}</a>
      <a href="${pageUrl(slug, lang, 'advisory-board')}">${escapeHtml(t.footer.board)}</a>
      <a href="${pageUrl(slug, lang, 'editorial-policy')}">${escapeHtml(t.footer.policy)}</a>
      <a href="${pageUrl(slug, lang, 'get-involved')}">${escapeHtml(t.nav.involved)}</a>
    </nav>
    <p class="site-footer__legal">${escapeHtml(t.footer.legal)}</p>
  </div>
</footer>
${scripts}
</body>
</html>
`;
}

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    entry.isDirectory() ? copyDir(src, dest) : fs.copyFileSync(src, dest);
  }
}

fs.rmSync(outDir, { recursive: true, force: true });
copyDir(path.join(root, 'src', 'assets'), path.join(outDir, 'assets'));

let count = 0;
const problems = [];
for (const lang of site.languages) {
  const pages = loadPages(lang);
  for (const page of pages.values()) {
    const html = layout(page, pages);
    for (const [, target] of html.matchAll(/href="((?:\.\.\/)+[a-z]{2}\/[^"#]+\.html)/g)) {
      const resolved = path.join(outDir, lang, path.dirname(page.slug), target);
      const rel = path.relative(outDir, resolved).replace(/\.html$/, '');
      const [targetLang, ...rest] = rel.split(path.sep);
      if (!fs.existsSync(path.join(contentDir, targetLang, `${rest.join('/')}.md`))) {
        problems.push(`${lang}/${page.slug} links to missing page ${rel}`);
      }
    }
    const file = path.join(outDir, lang, `${page.slug}.html`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
    count += 1;
  }
}

// The root page sends visitors to their language; English is the default.
fs.writeFileSync(path.join(outDir, 'index.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${site.name}</title>
<meta http-equiv="refresh" content="0; url=en/index.html">
<script>location.replace((navigator.language || '').toLowerCase().startsWith('nl') ? 'nl/index.html' : 'en/index.html');</script>
</head><body><p><a href="en/index.html">English</a> · <a href="nl/index.html">Nederlands</a></p></body></html>
`);

console.log(`Built ${count} pages into dist/`);
if (problems.length) {
  console.error(`Broken internal links:\n- ${[...new Set(problems)].join('\n- ')}`);
  process.exitCode = 1;
}
