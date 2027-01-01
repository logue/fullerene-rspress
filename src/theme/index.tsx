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
 * The props types keep Rspress's names and shapes, so they come from `theme-original`.
 */
export * from '@rspress/core/theme-original';

export { Badge } from './Badge';
export { BundlerTabs } from './BundlerTabs';
export { Callout } from './Callout';
export { CodeBlock } from './CodeBlock';
export { DocFooter, EditLink, LastUpdated } from './DocumentFooter';
export { DocHeader } from './DocumentHeader';
export { HomeBackground, HomeFeature, HomeFooter, HomeHero } from './Home';
export { IconIndicator } from './IconIndicator';
export { Layout } from './Layout';
export { LlmsContainer } from './Llms';
export { getCustomMDXComponent } from './mdx';
export { Nav } from './Nav';
export { Outline } from './Outline';
export { OverviewGroup } from './OverviewGroup';
export { PageTabs } from './PageTabs';
export { PrevNextPage } from './PreviousNextPage';
export { Prompt } from './Prompt';
export { ReleaseDownload } from './ReleaseDownload';
export { ShapeIndicator } from './ShapeIndicator';
export { Sidebar } from './Sidebar';
export { SourceCode } from './SourceCode';
export { SwitchAppearance } from './SwitchAppearance';
export { Tab, Tabs } from './Tabs';
