# SMIK-Af Legal

Professional static legal website for **SMIK-Af — School Management & Information Kit – Africa**.

## Published URLs

- Home: `https://abedcreate.github.io/smikaf-legal/`
- Privacy Policy: `https://abedcreate.github.io/smikaf-legal/privacy-policy.html`
- Terms of Use: `https://abedcreate.github.io/smikaf-legal/terms-of-use.html`

## Updating legal content

The Markdown files remain the authoritative source:

- `privacy-policy.md`
- `terms-of-use.md`

After editing either document, regenerate the HTML pages with Node.js 20 or newer:

```bash
node scripts/build-legal-pages.mjs
node scripts/validate-site.mjs
```

The generator preserves the source wording and converts headings, paragraphs, lists, emphasis, links, horizontal rules, and Markdown hard line breaks into semantic HTML.
The validator checks required metadata, every local asset/page link, and verifies that each generated legal page contains the complete source document text.

## Previewing locally

Run any static web server from the repository root. For example:

```bash
npx serve .
```

Then open the local URL shown in the terminal. Opening `index.html` directly also works, although a local server more closely matches GitHub Pages.

## GitHub Pages deployment

The workflow at `.github/workflows/pages.yml` deploys the repository root whenever `main` is updated.

In the GitHub repository:

1. Open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main` or run the **Deploy GitHub Pages** workflow manually.
4. Confirm the three published URLs above return successfully.

No framework, package installation, or build step is required during deployment because the generated HTML files are committed.

## Structure

- `index.html` — legal-document homepage
- `privacy-policy.html` — generated Privacy Policy page
- `terms-of-use.html` — generated Terms of Use page
- `404.html` — custom not-found page
- `assets/css/styles.css` — responsive visual design
- `assets/js/site.js` — back-to-top interaction
- `assets/images/favicon.svg` — site favicon
- `scripts/build-legal-pages.mjs` — Markdown-to-HTML generator
