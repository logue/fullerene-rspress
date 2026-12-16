// Learn how to customize the theme: https://rspress.rs/guide/basic/custom-theme
// The docs site uses the theme from source (`src/`), so edits show up without a library
// build. Published consumers use `pluginFullerene()` for the prebuilt `dist/style.css`,
// and `export * from '@c60/rspress/theme'` in their own `theme/index.tsx` for the
// components. Anything added here applies only to the docs site.
// rslint-disable-next-line import/no-relative-parent-imports -- theme/ sits outside src/.
import '../src/styles/index.scss';

// rslint-disable-next-line import/no-relative-parent-imports -- theme/ sits outside src/.
export * from '../src/theme';
