import { readFile, writeFile } from 'node:fs/promises';

const siteUrl = 'https://abedcreate.github.io/smikaf-legal';

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function inlineMarkdown(value) {
  return escapeHtml(value)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[(.+?)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2">$1</a>');
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function markdownToHtml(markdown) {
  const lines = markdown.replaceAll('\r\n', '\n').split('\n');
  const output = [];
  const headings = [];
  let paragraph = [];
  let inList = false;

  const closeParagraph = () => {
    if (paragraph.length === 0) return;
    const content = paragraph
      .map((line) => ({ text: line.replace(/\s{2}$/, ''), hardBreak: /\s{2}$/.test(line) }))
      .map((line, index, all) => `${inlineMarkdown(line.text)}${line.hardBreak && index < all.length - 1 ? '<br>' : index < all.length - 1 ? ' ' : ''}`)
      .join('');
    output.push(`<p>${content}</p>`);
    paragraph = [];
  };

  const closeList = () => {
    if (!inList) return;
    output.push('</ul>');
    inList = false;
  };

  for (const line of lines) {
    const heading = line.match(/^(#{1,2})\s+(.+)$/);
    if (heading) {
      closeParagraph();
      closeList();
      const level = heading[1].length;
      const title = heading[2];
      const id = slugify(title);
      output.push(`<h${level} id="${id}">${inlineMarkdown(title)}</h${level}>`);
      if (level === 1 && headings.length > 0) headings.push({ id, title });
      if (level === 1 && headings.length === 0) headings.push({ id, title, documentTitle: true });
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      closeParagraph();
      closeList();
      output.push('<hr>');
      continue;
    }

    const listItem = line.match(/^[-*]\s+(.+)$/);
    if (listItem) {
      closeParagraph();
      if (!inList) {
        output.push('<ul>');
        inList = true;
      }
      output.push(`<li>${inlineMarkdown(listItem[1])}</li>`);
      continue;
    }

    if (line.trim() === '') {
      closeParagraph();
      closeList();
      continue;
    }

    closeList();
    paragraph.push(line);
  }

  closeParagraph();
  closeList();

  return {
    html: output.join('\n'),
    headings: headings.filter((heading) => !heading.documentTitle),
  };
}

function navigation(activePage) {
  const links = [
    ['home', 'index.html', 'Home'],
    ['privacy', 'privacy-policy.html', 'Privacy Policy'],
    ['terms', 'terms-of-use.html', 'Terms of Use'],
  ];
  return links
    .map(([key, href, label]) => `<a href="${href}"${activePage === key ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('\n');
}

function header(activePage) {
  return `<a class="skip-link" href="#main-content">Skip to content</a>
<header class="site-header">
  <div class="nav-shell">
    <a class="brand" href="index.html" aria-label="SMIK-Af Legal home"><span class="brand-mark" aria-hidden="true">S</span>SMIK-Af Legal</a>
    <nav class="site-nav" aria-label="Primary navigation">${navigation(activePage)}</nav>
  </div>
</header>`;
}

function footer() {
  return `<footer class="site-footer">
  <div class="footer-shell">
    <p>© 2026 SMIK-Af</p>
    <p class="footer-tagline">School Management &amp; Information Kit – Africa</p>
  </div>
</footer>
<button class="back-to-top" type="button" aria-label="Back to top" data-back-to-top>↑</button>
<script src="assets/js/site.js" defer></script>`;
}

function metadata({ title, description, canonical, type = 'website' }) {
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta property="og:site_name" content="SMIK-Af Legal">
<meta name="theme-color" content="#0a1f44">
<link rel="icon" href="assets/images/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/css/styles.css">`;
}

function legalPage({ title, description, activePage, canonicalPath, article, headings }) {
  const toc = headings.map((heading) => `<a href="#${heading.id}">${inlineMarkdown(heading.title)}</a>`).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
${metadata({ title: `${title} | SMIK-Af Legal`, description, canonical: `${siteUrl}/${canonicalPath}`, type: 'article' })}
</head>
<body>
${header(activePage)}
<main id="main-content">
  <section class="page-intro">
    <div class="content-shell">
      <p class="eyebrow">Official legal document</p>
      <h1>${title}</h1>
      <p>SMIK-Af · School Management &amp; Information Kit – Africa</p>
    </div>
  </section>
  <div class="content-shell legal-layout">
    <aside class="toc" aria-label="Table of contents">
      <p class="toc-title">On this page</p>
      ${toc}
    </aside>
    <article class="legal-document">${article}</article>
  </div>
</main>
${footer()}
</body>
</html>`;
}

const privacyMarkdown = await readFile('privacy-policy.md', 'utf8');
const termsMarkdown = await readFile('terms-of-use.md', 'utf8');
const privacy = markdownToHtml(privacyMarkdown);
const terms = markdownToHtml(termsMarkdown);

await writeFile(
  'privacy-policy.html',
  legalPage({
    title: 'Privacy Policy',
    description: 'Read the official SMIK-Af Privacy Policy and learn how the platform collects, uses, stores, and protects information.',
    activePage: 'privacy',
    canonicalPath: 'privacy-policy.html',
    article: privacy.html,
    headings: privacy.headings,
  }),
);

await writeFile(
  'terms-of-use.html',
  legalPage({
    title: 'Terms of Use',
    description: 'Read the official Terms of Use governing access to and use of the SMIK-Af platform and related services.',
    activePage: 'terms',
    canonicalPath: 'terms-of-use.html',
    article: terms.html,
    headings: terms.headings,
  }),
);
