# Changelog

All notable changes to the Samsara Group Studio are recorded here.
Format: keep the newest release on top. Dates are ISO (`YYYY-MM-DD`).

## Unreleased

### Changed

- Added the optional `brandColor` field (`#RRGGBB`) to the brand document.
- Hid `showBrandStrip` in Career Page: the website no longer shows the logo strip.
- Hid `aboutEyebrow` in Home Page: the website no longer shows that label.
- Noted in the BRANDS menu that desktop lists the first 6 brands.
- Described the Gallery as the photo header of the brand page.
- Removed the arrow from the default "See All Brands" label; the website drops arrows and emoji.
- Corrected where Card Image, Brand Logo and Menu Image say they appear.
- Updated dev tooling to `@types/react` 19.3.4, `eslint` 10.17.0, and
  `prettier` 3.10.3 (patch; ranges unchanged, lockfile only). Checks remain green.
- Updated `sanity` and `@sanity/vision` from 6.28.1 to 7.0.0 (major) and
  `styled-components` from 6.6.0 to 6.7.0 (v7 peer requirement). Node 24.22.1,
  React 19.3.1, and the existing `definePlugin`/`structureTool`/`visionTool`
  setup already meet v7; no source changes were needed. `build`, `typecheck`,
  `lint`, and `audit` are green; high/critical advisories are now 0 (was 3 high).
- Emptied the `scripts/audit-gate.mjs` allowlist because v7 removed the
  `tar`/`skills` chain; it stays in place for future build-time fixes.
- Updated the audit status in `SECURITY.md` to 15 Dec 2026: 0 high, 14 moderate
  (`@oclif/core@4.14.0` → `minimatch@10.2.6`), review 15 Mar 2027.
- Removed the `ws` override: `@module-federation/dts-plugin@2.9.7` now pins
  `ws@8.23.1` itself, so the override no longer did anything.
- Updated `sanity` and `@sanity/vision` from 6.28.0 to 6.28.1 (patch; range `^6.28.0`
  sudah mencakupnya, jadi `package.json` tidak berubah dan lockfile yang bergerak).
  `npm run build`, `typecheck`, dan `npm run audit` tetap hijau.
- Updated `sanity` and `@sanity/vision` from 6.27.0 to 6.28.0 and refreshed
  `minimatch` to 11.0.12.
- Added a `ws` override (8.23.1) to remove the `@module-federation` advisory.
- Replaced the raw `npm audit` CI step with `npm run audit`, which fails on new
  high/critical advisories and allowlists the known build-time `tar@7.5.24`.
  Accepted risk and review date: `SECURITY.md`.

## 1.0.2 — 2026-11-26

### Added

- **Lihat Staging** tool in the staging workspace, opening the stable Vercel
  preview branch alias.
- SEO Title and SEO Description fields on `homePage`.

### Changed

- Standardized page, section, and field labels; em dash separators for
  structure items and field groups.
- Clearer Indonesian descriptions for editors, including input/output context.

## 1.0.1 — 2026-11-21

### Added

- `aboutPage` schema.
- `whatsapp` field on the world schema.

### Changed

- Removed unused menu panel fields (`layout`, `downloadUrl`).
- Lockfile refreshed. CI now fails on high or critical dependency advisories;
  14 moderate production advisories remain and need breaking upgrades.

## 1.0.0 — 2026-11-12

- Baseline release: two workspaces (`production`, `staging`), schemas, custom
  input components, and dataset backup scripts.
