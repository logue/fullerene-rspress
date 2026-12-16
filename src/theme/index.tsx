/**
 * Fullerene's Rspress theme: Rspress's default theme with its parts rendered by
 * Carbon Web Components.
 *
 * Use it from a project's `theme/index.tsx`:
 *
 * @example
 * ```tsx
 * export * from '@c60/rspress/theme';
 * ```
 *
 * Explicit exports here take precedence over the same names from `theme-original`.
 */
export * from '@rspress/core/theme-original';

export { Callout, type CalloutProps } from './Callout';
export { Layout } from './Layout';
export { getCustomMDXComponent } from './mdx';
export { Tab, type TabProps, Tabs, type TabsProps } from './Tabs';
