# Contributing a theme

Thank you for contributing to the Quillr theme marketplace. Themes are reviewed for quality, accessibility, security and editorial fit before they are merged.

## Checklist

- [ ] The theme slug matches `^[a-z][a-z0-9-]{1,40}$`, is unique in `catalog.json` and is not `default`.
- [ ] `themes/<slug>/theme.json` includes `name`, `slug`, `version` (semver), `description`, `author`, `license`, `engine` (`>=1.0.0`) and `templates`.
- [ ] The version in `theme.json` matches the version in `catalog.json`.
- [ ] Required templates exist in `templates/`: `home.html`, `article.html`, `section.html`, `tag.html`, `author.html`, `search.html`, `page.html` and `404.html`.
- [ ] `preview.png` is a 1200x750 PNG (16:10) showing the real theme.
- [ ] Templates are Go `html/template` files with no inline JavaScript, no remote scripts and no tracking pixels.
- [ ] Assets are local to `assets/` and referenced through `/assets/...`.
- [ ] Colors meet WCAG 2.2 AA contrast for text and interactive controls.
- [ ] The theme supports reduced motion and keyboard focus styles.
- [ ] Arabic and other right-to-left locales are not broken (logical CSS properties are preferred).
- [ ] `node scripts/validate.mjs` passes.

## Catalog entry

```json
{
  "slug": "harbor",
  "name": "Harbor",
  "version": "1.0.0",
  "description": "A maritime-inspired newsroom theme with deep navy ink, brass accents and a classic front page.",
  "author": "Your name",
  "license": "MIT",
  "path": "themes/harbor",
  "preview": "preview.png",
  "categories": ["News", "Magazine"],
  "tags": ["classic", "serif", "newsroom"],
  "featured": false
}
```

## Theme metadata

`theme.json` supports these fields:

| Field | Required | Notes |
| --- | --- | --- |
| `name` | yes | Display name |
| `slug` | yes | Must match folder name and catalog slug |
| `version` | yes | Semver, for example `1.0.0` |
| `description` | recommended | One or two sentences |
| `author` | recommended | Person or studio name |
| `license` | recommended | SPDX identifier |
| `categories` | optional | Up to 4 categories |
| `tags` | optional | Up to 8 lowercase tags |
| `preview` | optional | File name inside the theme folder |
| `screenshots` | optional | File names inside the theme folder |
| `engine` | recommended | `>=1.0.0` |
| `templates` | recommended | Template files the theme renders; defaults to the required set |

## Updating a theme

Bump `version` in both `theme.json` and `catalog.json`, update `preview.png` if the look changed, and explain the changes in the pull request. Quillr shows an update button to sites that installed the previous version and keeps one rollback copy.

## Review criteria

- Visual quality and editorial hierarchy at desktop, tablet and mobile widths.
- Typography, spacing and contrast consistent with the rest of the best themes in the marketplace.
- No external network calls or user tracking.
- Clear license and attribution.
- No copied content or imagery you cannot license.

## Security

Themes are declarative templates and assets. They cannot contain Go plugins, server-side code, inline scripts or third-party iframes, and they cannot read environment variables or make network requests.
