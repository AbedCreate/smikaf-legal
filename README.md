# SMIK-Af Legal

The official legal centre for **SMIK-Af — School Management & Information Kit – Africa**.

## Published documents

The site publishes user policies, child and student notices, community and safeguarding rules, account deletion and payment policies, accessibility and copyright notices, plus institutional SaaS, data-processing, security, retention, subprocessor, and consent documents.

Markdown files are the source of truth. Run:

```powershell
node scripts\build-legal-pages.mjs
node scripts\validate-site.mjs
```

## Deployment

GitHub Actions builds, validates, and deploys the static site on each push to `main`. Repository **Settings → Pages → Source** must be set to **GitHub Actions**.

Live site: https://abedcreate.github.io/smikaf-legal/

## Legal review

These documents establish an Africa-focused platform baseline. Before onboarding in a country, qualified local counsel should confirm the operating legal entity, governing law, regulator registrations, child-consent rules, education-record obligations, health and location requirements, cross-border transfer mechanism, and any required country addendum.
