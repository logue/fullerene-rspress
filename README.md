<p align="center">
  <img src="https://github.com/logue/fullerene-rspress/blob/main/src-docs/public/logo.png?raw=true" alt="@c60/rspress logo" width="192" height="192" />
</p>

# @c60/rspress

[![npm version](https://img.shields.io/npm/v/@c60/rspress.svg)](https://www.npmjs.com/package/@c60/rspress)
[![NPM Downloads](https://img.shields.io/npm/dm/@c60/rspress.svg?style=flat)](https://www.npmjs.com/package/@c60/rspress)
[![jsdelivr CDN](https://data.jsdelivr.com/v1/package/npm/@c60/rspress/badge)](https://www.jsdelivr.com/package/npm/@c60/rspress)
[![Open in Gitpod](https://shields.io/badge/Open%20in-Gitpod-green?logo=Gitpod)](https://gitpod.io/#https://github.com/logue/fullerene-rspress)
[![X Follow](https://img.shields.io/twitter/follow/logue256?style=plastic)](https://x.com/logue256)
[![GitHub Sponsors](https://img.shields.io/github/sponsors/logue?label=Sponsor&logo=github&color=ea4aaa)](https://github.com/sponsors/logue)

Fullerene is Logue's theme for [Rspress](https://rspress.rs/): a design based on [IBM Carbon](https://carbondesignsystem.com/).
This is not an official Carbon theme.

The name comes from buckminsterfullerene (C60): a molecule made of carbon, with a structure of its own. It is named after Buckminster Fuller, the designer of the geodesic dome.

Demo: <https://logue.dev/fullerene-rspress/>

## Usage

```bash
pnpm add -D @c60/rspress
```

```ts
import { defineConfig } from '@rspress/core';
import { pluginFullerene } from '@c60/rspress';

export default defineConfig({
  plugins: [pluginFullerene()]
});
```

The plugin registers a prebuilt, plain CSS stylesheet. Consumers need neither Sass nor
`@carbon/styles`. The stylesheet is also available as `@c60/rspress/style.css`.

To render Rspress's parts with Carbon Web Components, also re-export the theme from the
project's `theme/index.tsx`:

```tsx
export * from '@c60/rspress/theme';
```

| Rspress                                         | Carbon Web Components                                     |
| ----------------------------------------------- | --------------------------------------------------------- |
| `::: tip`, `::: info`, `::: note`               | `cds-callout-notification kind="info"`                    |
| `::: warning`, `danger`, `caution`, `important` | `cds-callout-notification kind="warning"`                 |
| `::: details`                                   | `cds-accordion`                                           |
| `Tabs`, `Tab`, `PackageManagerTabs`, `CdnTabs`  | `cds-tabs`, `cds-tab` (Carbon switches the panels)        |
| `PageTabs`                                      | `cds-tabs`, `cds-tab` (the URL keeps the open tab)        |
| `Prompt`                                        | `cds-tile` with `cds-ai-label`, `cds-button`              |
| `SourceCode`                                    | `cds-button`                                              |
| Language switcher                               | `cds-header-menu` with Carbon's `translate` icon          |
| Page title and Markdown actions                 | `cds-page-header-content`, `cds-combo-button`             |
| Overview pages                                  | `cds-grid` with `cds-clickable-tile` or `cds-tile`        |
| Lists                                           | `cds-unordered-list`, `cds-ordered-list`, `cds-list-item` |
| Tables                                          | `cds-table` and its parts                                 |

Carbon's callout has only the info and warning statuses, so the other container types fold
into those two. Tabs no longer share their selection through `groupId`. Links stay `<a>`,
and code blocks stay on Shiki with Carbon's syntax colors. The components are loaded in
the browser only; until then, the stylesheet gives each tag a plain layout.

The theme also has components of its own, which Rspress doesn't have:

| Fullerene        | Carbon Web Components                          |
| ---------------- | ---------------------------------------------- |
| `BundlerTabs`    | `cds-tabs`, `cds-tab` with the bundlers' icons |
| `IconIndicator`  | `cds-icon-indicator`                           |
| `ShapeIndicator` | `cds-shape-indicator`                          |

## Agent skill

The package has a skill, `fullerene-docs`, that tells AI agents which components to use in a getting started page. With pnpm 12.11 or later, allow it in `pnpm-workspace.yaml` and run `pnpm install`:

```yaml
permissions:
  '@c60/rspress':
    skills: true
```

pnpm links the skill into the agent skill directories that your project already has, such as `.claude/skills` or `.agents/skills`. To choose them yourself, set [`skills.dirs`](https://pnpm.io/agent-skills); a list in your global pnpm configuration takes priority over the project's.

## What the theme contains

- IBM Plex fonts (Sans, Mono) and Twemoji
- IBM Plex Sans JP or KR for CJK, chosen by the page language (`<html lang>`):
  `ja` uses JP and `ko` uses KR. The face follows Plex Sans and Plex Mono, so CJK in
  code keeps the same width as in body text. Other languages, Simplified Chinese
  included, use no CJK face. The faces come from IBM's split packages, so a page
  only downloads the slices for the characters it shows. All fonts,
  Twemoji included, are served from jsDelivr.
- The CJK @font-face rules are separate stylesheets, `cjk-ja.css` and `cjk-ko.css`.
  `pluginFullerene()` copies them into the site under `c60/`, and the theme's
  `Layout` links the one for the page language, so pages in other languages load
  neither. They are also exported as `@c60/rspress/cjk-ja.css` and
  `@c60/rspress/cjk-ko.css` for pages not built with Rspress.
- IBM Plex Sans TC is optional; the theme doesn't declare it. Pages whose
  language is `zh-Hant`, `zh-TW`, `zh-HK` or `zh-MO` already list it after Plex Sans
  and Plex Mono, so declaring the family in your own site is enough. For example,
  install `@ibm/plex-sans-tc` and add its split faces to a stylesheet of your site:

  ```scss
  @use '@ibm/plex-sans-tc/scss' as tc;
  @use '@ibm/plex-sans-tc/scss/regular' as tc-regular;

  @include tc-regular.regularSplit(
    'https://cdn.jsdelivr.net/npm/@ibm/plex-sans-tc@<installed version>',
    tc.$unicode-ranges
  );
  ```

- Carbon type styles and type utility classes
- `--cds-*` tokens of Carbon's `white` theme, and `g100` under `html.rp-dark`
- `--cds-*` → Rspress `--rp-*` variable mapping (colors, containers, code blocks, Shiki)

Only these Carbon modules are loaded; Carbon's component CSS, grid and reset are not.
Fullerene's own additions use the `--c60-*` prefix.

## Development

```bash
pnpm install
pnpm run build       # dist/index.es.js, dist/index.d.ts, dist/style.css
pnpm run test
pnpm run dev:docs    # docs site, using the theme from src/styles
pnpm run build:docs  # demo + docs site into docs/
pnpm run lint
```

Source layout:

- `src/index.ts` — the Rspress plugin
- `src/styles/_carbon.scss` — Carbon configuration, fonts, type styles, tokens
- `src/styles/_rspress.scss` — token mapping to Rspress variables, Rspress fixes
- `src-demo/` — token and typography sheet shown on the Playground page
- `src-docs/` — documentation site (also a visual test bed for the theme)

## License

©2026 by Logue.
Licensed under the [MIT License](LICENSE).
