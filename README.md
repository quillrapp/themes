# Quillr Themes

Official theme marketplace for Quillr. The Quillr admin and CLI read theme packages only from this repository, at `catalog.json` and `themes/<slug>/`. Anyone can publish a theme by opening a pull request here.

## How Quillr uses this repository

- `catalog.json` is the marketplace catalog. Each entry lists a theme slug, name, version, description, author, license, categories, tags, preview image and the `themes/<slug>` folder path.
- Every theme lives in its own folder under `themes/<slug>/` with a `theme.json`, a `templates/` folder and an optional `assets/` folder.
- Quillr downloads the repository at `main`, validates the theme with the same parser it uses for the bundled default theme, checks that `theme.json` matches the catalog entry, and copies only `themes/<slug>/` into the site themes folder.
- Updates pull the latest version from `main` and keep one previous copy for rollback.

## Repository layout

```text
catalog.json
themes/
  harbor/
    theme.json
    preview.png
    templates/
      home.html article.html section.html tag.html author.html search.html page.html 404.html partials.html
    assets/
      style.css favicon.svg
scripts/validate.mjs
```

## Publishing a theme

1. Fork this repository and create `themes/<slug>/` using lowercase letters, digits and hyphens. The slug `default` is reserved for the theme bundled with Quillr.
2. Copy the default theme templates from Quillr core as a starting point and adjust `assets/style.css` (or replace the templates entirely, keeping the required template names).
3. Add a 1200x750 PNG preview at `themes/<slug>/preview.png`.
4. Add a `theme.json` with at least `name`, `slug`, `version`, `description`, `author`, `license`, `engine` and `templates`.
5. Add the matching entry to `catalog.json`.
6. Run `node scripts/validate.mjs` and open a pull request.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full checklist and review criteria.

## Themes

| Slug | Name | Version | Author | License |
| --- | --- | --- | --- | --- |
| `harbor` | Harbor | 1.0.0 | Quillr | AGPL-3.0-only |
| `dispatch` | Dispatch | 1.0.0 | Quillr | AGPL-3.0-only |
| `almanac` | Almanac | 1.0.0 | Quillr | AGPL-3.0-only |

## License

Repository documentation, catalog metadata and validation tooling are MIT licensed. Each theme carries its own license in `theme.json` and inside its folder.
