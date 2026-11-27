import { readFile, writeFile } from 'node:fs/promises';

const siteUrl = 'https://abedcreate.github.io/smikaf-legal';

export const documents = [
  ['getting-started', 'Getting Started', 'Installing the app, activating your account with a school code, signing in, and finding your way around.'],
  ['guide-admin', 'School Administrator Guide', 'Admissions and activation codes, classes, Academic Office, report cards, attendance, finance, operations and reports.'],
  ['guide-staff', 'Teacher & Staff Guide', 'Checking in, class registers, scores, assignments, lesson notes, and the tools for every other staff role.'],
  ['guide-student', 'Student Guide', 'Report cards, attendance, timetable, assignments, fees, hostel, library and messaging.'],
  ['guide-parent', 'Parent Guide', 'Linking to your child, progress reports, attendance, fees, books, allergies, appointments and messaging.'],
  ['guide-alumni-visitors', 'Alumni & Visitors Guide', 'The alumni network, and booking appointments with a school as a visitor or supplier.'],
  ['common-features', 'Features Everyone Uses', 'My ID, notifications, messages and forums, calendar, working offline, and settings.'],
  ['getting-help', 'Getting Help', 'Answers to common questions, and what to have ready if something is not working.'],
  ['glossary', 'Glossary of Terms', 'Plain-language definitions of the terms used across SMIK-Af.'],
  ['metrics-reference', 'Analytics & Metrics Reference', 'What every number means in Academic Rankings, Teacher Performance, House Analytics and the Intelligence Centre.'],
];

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function inlineMarkdown(value) {
  return escapeHtml(value)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[(.+?)\]\((https?:\/\/[^)]+|mailto:[^)]+)\)/g, '<a href="$2">$1</a>');
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
}

function markdownToHtml(markdown) {
  const lines = markdown.replaceAll('\r\n', '\n').split('\n');
  const output = [];
  const headings = [];
  let paragraph = [];
  let listType = null;

  const closeParagraph = () => {
    if (!paragraph.length) return;
    output.push(`<p>${paragraph.map((line) => inlineMarkdown(line.trim())).join(' ')}</p>`);
    paragraph = [];
  };
  const closeList = () => {
    if (!listType) return;
    output.push(`</${listType}>`);
    listType = null;
  };

  for (const line of lines) {
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      closeParagraph(); closeList();
      const level = heading[1].length;
      const title = heading[2];
      const id = slugify(title);
      output.push(`<h${level} id="${id}">${inlineMarkdown(title)}</h${level}>`);
      if (level === 2) headings.push({ id, title });
      continue;
    }
    if (/^---+$/.test(line.trim())) { closeParagraph(); closeList(); output.push('<hr>'); continue; }
    const unordered = line.match(/^[-*]\s+(.+)$/);
    const ordered = line.match(/^\d+\.\s+(.+)$/);
    if (unordered || ordered) {
      closeParagraph();
      const nextType = unordered ? 'ul' : 'ol';
      if (listType !== nextType) { closeList(); output.push(`<${nextType}>`); listType = nextType; }
      output.push(`<li>${inlineMarkdown((unordered || ordered)[1])}</li>`);
      continue;
    }
    if (!line.trim()) { closeParagraph(); closeList(); continue; }
    closeList(); paragraph.push(line);
  }
  closeParagraph(); closeList();
  return { html: output.join('\n'), headings };
}

function navigation(activePage) {
  const links = [['home', 'guide.html', 'Guide Home'], ['getting-started', 'getting-started.html', 'Getting Started'], ['legal', 'index.html', 'Legal Centre']];
  return links.map(([key, href, label]) => `<a href="${href}"${activePage === key ? ' aria-current="page"' : ''}>${label}</a>`).join('\n');
}

function metadata(title, description, canonical, type = 'website') {
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:site_name" content="SMIK-Af Guide">
<meta name="theme-color" content="#0a1f44">
<link rel="icon" href="assets/images/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/css/styles.css">`;
}

function header(activePage) {
  return `<a class="skip-link" href="#main-content">Skip to content</a><header class="site-header"><div class="nav-shell"><a class="brand" href="guide.html" aria-label="SMIK-Af Guide home"><span class="brand-mark" aria-hidden="true">S</span>SMIK-Af Guide</a><nav class="site-nav" aria-label="Primary navigation">${navigation(activePage)}</nav></div></header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="footer-shell"><p>© 2026 SMIK-Af</p><p class="footer-tagline">School Management &amp; Information Kit – Africa</p></div></footer><button class="back-to-top" type="button" aria-label="Back to top" data-back-to-top>↑</button><script src="assets/js/site.js" defer></script>`;
}

function guidePage({ slug, title, description, article, headings }) {
  const toc = headings.map(({ id, title: heading }) => `<a href="#${id}">${inlineMarkdown(heading)}</a>`).join('\n');
  return `<!doctype html><html lang="en"><head>${metadata(`${title} | SMIK-Af Guide`, description, `${siteUrl}/${slug}.html`, 'article')}</head><body>${header(slug)}<main id="main-content"><section class="page-intro"><div class="content-shell"><p class="eyebrow">User guide</p><h1>${escapeHtml(title)}</h1><p>SMIK-Af · School Management &amp; Information Kit – Africa</p></div></section><div class="content-shell legal-layout"><aside class="toc" aria-label="Table of contents"><p class="toc-title">On this page</p>${toc}</aside><article class="legal-document">${article}</article></div></main>${footer()}</body></html>`;
}

function homePage() {
  const cards = documents.map(([slug, title, description]) => `<a class="document-card" href="${slug}.html"><span class="card-icon" aria-hidden="true">${title[0]}</span><h2>${escapeHtml(title)}</h2><p>${escapeHtml(description)}</p><span class="card-link">Read guide →</span></a>`).join('\n');
  return `<!doctype html><html lang="en"><head>${metadata('SMIK-Af Guide | User Manual', 'A handy guide to every feature of SMIK-Af, for school administrators, staff, students, and parents.', `${siteUrl}/guide.html`)}</head><body>${header('home')}<main id="main-content"><section class="hero"><div class="hero-shell"><p class="eyebrow">User guide</p><h1>SMIK-Af Guide</h1><p class="subtitle">School Management &amp; Information Kit – Africa</p><p class="description">A handy guide to getting the most out of SMIK-Af — pick the section for your role below.</p></div></section><section class="content-shell document-grid" aria-label="Guide sections">${cards}</section></main>${footer()}</body></html>`;
}

for (const [slug, title, description] of documents) {
  const markdown = await readFile(`${slug}.md`, 'utf8');
  const rendered = markdownToHtml(markdown);
  await writeFile(`${slug}.html`, guidePage({ slug, title, description, article: rendered.html, headings: rendered.headings }));
}
await writeFile('guide.html', homePage());
