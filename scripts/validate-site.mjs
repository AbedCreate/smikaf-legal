import { access, readFile } from 'node:fs/promises';

const pages = ['index.html', 'privacy-policy.html', 'terms-of-use.html', '404.html'];
const legalPairs = [
  ['privacy-policy.md', 'privacy-policy.html'],
  ['terms-of-use.md', 'terms-of-use.html'],
];

function decodeHtml(value) {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>');
}

function visibleHtml(html) {
  return decodeHtml(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();
}

function markdownLines(markdown) {
  return markdown
    .replaceAll('\r\n', '\n')
    .split('\n')
    .map((line) => line.replace(/^#{1,6}\s+/, '').replace(/^[-*]\s+/, ''))
    .map((line) => line.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[(.+?)\]\([^)]+\)/g, '$1'))
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line !== '' && !/^---+$/.test(line));
}

for (const page of pages) {
  const html = await readFile(page, 'utf8');
  for (const required of ['<title>', 'name="description"', 'name="viewport"']) {
    if (!html.includes(required)) throw new Error(`${page} is missing ${required}`);
  }

  const localLinks = [...html.matchAll(/(?:href|src)="([^"#]+)"/g)]
    .map((match) => match[1])
    .filter((link) => !/^(https?:|mailto:|tel:)/.test(link));
  for (const link of localLinks) await access(link);
}

for (const [markdownPath, htmlPath] of legalPairs) {
  const sourceLines = markdownLines(await readFile(markdownPath, 'utf8'));
  const html = visibleHtml(await readFile(htmlPath, 'utf8'));
  for (const sourceLine of sourceLines) {
    if (!html.includes(sourceLine)) {
      throw new Error(`${htmlPath} is missing source text from ${markdownPath}: ${sourceLine}`);
    }
  }
}

console.log('Site validation passed: metadata, local links, and legal content are complete.');
