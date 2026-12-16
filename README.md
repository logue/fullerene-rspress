# @c60/rspress

[![TypeScript](https://img.shields.io/badge/TypeScript-7-%230074c1.svg)](http://www.typescriptlang.org/)
[![pnpm](https://img.shields.io/badge/pnpm-12-pink.svg)](https://pnpm.io/)
[![Rstack](https://img.shields.io/badge/rstack-0.9-orange.svg)](https://rstack.rs/)

Fullerene is Logue's theme for [Rspress](https://rspress.rs/): a design based on [IBM Carbon](https://carbondesignsystem.com/).
This is not an official Carbon theme.

The name comes from buckminsterfullerene (C60): a molecule made of carbon, with a structure of its own. It is named after Buckminster Fuller, the designer of the geodesic dome.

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
| `Tabs`, `Tab`, `PackageManagerTabs`             | `cds-tabs`, `cds-tab` (Carbon switches the panels)        |
| Lists                                           | `cds-unordered-list`, `cds-ordered-list`, `cds-list-item` |
| Tables                                          | `cds-table` and its parts                                 |

Carbon's callout has only the info and warning statuses, so the other container types fold
into those two. Tabs no longer share their selection through `groupId`. Links stay `<a>`,
and code blocks stay on Shiki with Carbon's syntax colors. The components are loaded in
the browser only; until then, the stylesheet gives each tag a plain layout.

## What the theme contains

- IBM Plex fonts (Sans, Mono) and Twemoji
- IBM Plex Sans JP or KR for CJK, chosen by the page language (`<html lang>`):
  `ja` uses JP and `ko` uses KR. The face follows Plex Sans and Plex Mono, so CJK in
  code keeps the same width as in body text. Other languages, Simplified Chinese
  included, use no CJK face. The faces come from IBM's split packages, so a page
  only downloads the slices for the characters it shows. All Plex fonts are served
  from Carbon's Akamai CDN.
- The CJK @font-face rules are separate stylesheets, `cjk-ja.css` and `cjk-ko.css`.
  `pluginFullerene()` copies them into the site under `fullerene/`, and the theme's
  `Layout` links the one for the page language, so pages in other languages load
  neither. They are also exported as `@c60/rspress/cjk-ja.css` and
  `@c60/rspress/cjk-ko.css` for pages not built with Rspress.
- IBM Plex Sans TC is optional, because the Akamai CDN doesn't serve it. Pages whose
  language is `zh-Hant`, `zh-TW`, `zh-HK` or `zh-MO` already list it after Plex Sans
  and Plex Mono, so declaring the family in your own site is enough. For example,
  install `@ibm/plex-sans-tc` and add its split faces to a stylesheet of your site:

  ```scss
  @use '@ibm/plex-sans-tc/scss' as tc;
  @use '@ibm/plex-sans-tc/scss/regular' as tc-regular;

  @include tc-regular.regularSplit('<where you host the font files>', tc.$unicode-ranges);
  ```

- Carbon type styles and type utility classes
- `--cds-*` tokens of Carbon's `white` theme, and `g100` under `html.rp-dark`
- `--cds-*` → Rspress `--rp-*` variable mapping (colors, containers, code blocks, Shiki)

Only these Carbon modules are loaded; Carbon's component CSS, grid and reset are not.
Fullerene's own additions use the `--fullerene-*` prefix.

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
