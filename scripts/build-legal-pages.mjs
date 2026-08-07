import { readFile, writeFile } from 'node:fs/promises';

const siteUrl = 'https://abedcreate.github.io/smikaf-legal';

export const documents = [
  ['privacy-policy', 'Privacy Policy', 'How SMIK-Af collects, uses, shares, retains, and protects personal information.'],
  ['terms-of-use', 'Terms of Use', 'The rules governing access to and use of the SMIK-Af platform.'],
  ['child-student-privacy-notice', 'Child & Student Privacy Notice', 'A plain-language explanation of how student information is handled.'],
  ['acceptable-use-community-guidelines', 'Acceptable Use & Community Guidelines', 'Safety and conduct rules for forums, messages, uploads, and platform use.'],
  ['account-data-deletion-policy', 'Account & Data Deletion Policy', 'How to request account closure and deletion of associated information.'],
  ['payments-refunds-policy', 'Payments, Refunds & Cancellations', 'Rules for subscriptions, school payments, refunds, and cancellations.'],
  ['safeguarding-policy', 'Child Safeguarding Policy', 'Our framework for preventing, reporting, and responding to child-safety concerns.'],
  ['accessibility-statement', 'Accessibility Statement', 'Our commitment to accessible and inclusive digital school services.'],
  ['copyright-policy', 'Copyright & Intellectual Property Policy', 'Ownership, permitted use, and infringement-reporting procedures.'],
  ['school-saas-agreement', 'School SaaS Agreement', 'Standard institutional terms for schools using SMIK-Af.'],
  ['data-processing-agreement', 'Data Processing Agreement', 'Controller-processor responsibilities and data-protection terms.'],
  ['security-measures', 'Security Measures Schedule', 'The organisational and technical safeguards supporting the platform.'],
  ['data-retention-schedule', 'Data Retention Schedule', 'Default retention rules, school configuration, and legal holds.'],
  ['subprocessor-list', 'Subprocessor List', 'Third-party infrastructure and service providers used by SMIK-Af.'],
  ['consent-authorisation-framework', 'Consent & Authorisation Framework', 'Requirements for schools, parents, guardians, students, and optional features.'],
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
  const links = [['home', 'index.html', 'Home'], ['privacy-policy', 'privacy-policy.html', 'Privacy'], ['terms-of-use', 'terms-of-use.html', 'Terms'], ['guide', 'guide.html', 'User Guide']];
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
<meta property="og:site_name" content="SMIK-Af Legal">
<meta name="theme-color" content="#0a1f44">
<link rel="icon" href="assets/images/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/css/styles.css">`;
}

function header(activePage) {
  return `<a class="skip-link" href="#main-content">Skip to content</a><header class="site-header"><div class="nav-shell"><a class="brand" href="index.html" aria-label="SMIK-Af Legal home"><span class="brand-mark" aria-hidden="true">S</span>SMIK-Af Legal</a><nav class="site-nav" aria-label="Primary navigation">${navigation(activePage)}</nav></div></header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="footer-shell"><p>© 2026 SMIK-Af</p><p class="footer-tagline">School Management &amp; Information Kit – Africa</p></div></footer><button class="back-to-top" type="button" aria-label="Back to top" data-back-to-top>↑</button><script src="assets/js/site.js" defer></script>`;
}

function legalPage({ slug, title, description, article, headings }) {
  const toc = headings.map(({ id, title: heading }) => `<a href="#${id}">${inlineMarkdown(heading)}</a>`).join('\n');
  return `<!doctype html><html lang="en"><head>${metadata(`${title} | SMIK-Af Legal`, description, `${siteUrl}/${slug}.html`, 'article')}</head><body>${header(slug)}<main id="main-content"><section class="page-intro"><div class="content-shell"><p class="eyebrow">Official legal document</p><h1>${escapeHtml(title)}</h1><p>SMIK-Af · School Management &amp; Information Kit – Africa</p></div></section><div class="content-shell legal-layout"><aside class="toc" aria-label="Table of contents"><p class="toc-title">On this page</p>${toc}</aside><article class="legal-document">${article}</article></div></main>${footer()}</body></html>`;
}

function homePage() {
  const cards = documents.map(([slug, title, description]) => `<a class="document-card" href="${slug}.html"><span class="card-icon" aria-hidden="true">${title[0]}</span><h2>${escapeHtml(title)}</h2><p>${escapeHtml(description)}</p><span class="card-link">Read document →</span></a>`).join('\n');
  return `<!doctype html><html lang="en"><head>${metadata('SMIK-Af Legal | Official Legal Documents', 'Official legal policies, school agreements, and data-protection documents for SMIK-Af across Africa.', `${siteUrl}/`)}</head><body>${header('home')}<main id="main-content"><section class="hero"><div class="hero-shell"><p class="eyebrow">Official legal centre</p><h1>SMIK-Af Legal</h1><p class="subtitle">School Management &amp; Information Kit – Africa</p><p class="description">Legal policies, school agreements, and safety standards for the SMIK-Af platform.</p></div></section><section class="content-shell document-grid" aria-label="Legal documents">${cards}</section><section class="content-shell legal-note"><p><strong>Africa-wide service:</strong> these documents form the platform baseline. Mandatory law in each school’s country applies and may require a country-specific addendum.</p></section></main>${footer()}</body></html>`;
}

for (const [slug, title, description] of documents) {
  const markdown = await readFile(`${slug}.md`, 'utf8');
  const rendered = markdownToHtml(markdown);
  await writeFile(`${slug}.html`, legalPage({ slug, title, description, article: rendered.html, headings: rendered.headings }));
}
await writeFile('index.html', homePage());
await writeFile(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${siteUrl}/</loc></url>\n${documents.map(([slug]) => `  <url><loc>${siteUrl}/${slug}.html</loc></url>`).join('\n')}\n</urlset>\n`,
);
