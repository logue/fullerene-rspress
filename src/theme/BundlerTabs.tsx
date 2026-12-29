import { IconCodeRstack, IconCodeVite, SvgWrapper } from '@rspress/core/theme-original';
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  type ReactElement,
  type ReactNode
} from 'react';

import { type TabProps, Tabs, type TabsProps } from './Tabs';

import type { CodeBlockProps } from '@rspress/core/theme-original';

export interface Bundler {
  name: string;
  /** The name that code blocks in the bundler's tab get by default. */
  configFile: string;
  icon: NonNullable<CodeBlockProps['titleIcon']> & Parameters<typeof SvgWrapper>[0]['icon'];
}

/** The bundlers that have a tab, by the `value` of the `Tab`. */
const bundlers: Map<string, Bundler> = new Map([
  ['rstack', { name: 'Rstack', configFile: 'rstack.config.ts', icon: IconCodeRstack }],
  ['vite', { name: 'Vite', configFile: 'vite.config.ts', icon: IconCodeVite }]
]);

/** The bundler whose tab a code block sits in. */
export const BundlerContext = createContext<Bundler | undefined>(undefined);

/** The tabs' labels come from the bundlers, so there is no `values`. */
export type BundlerTabsProps = Omit<TabsProps, 'values'>;

const toBundlerTab = (child: ReactNode): ReactNode => {
  if (!isValidElement<TabProps>(child)) {
    return child;
  }
  const bundler = bundlers.get(child.props.value ?? '');
  if (!bundler) {
    return child;
  }
  const label = child.props.label ?? bundler.name;
  return cloneElement(child, {
    label: import.meta.env.SSG_MD ? (
      label
    ) : (
      <span>
        <SvgWrapper icon={bundler.icon} aria-hidden="true" />
        <span>{label}</span>
      </span>
    ),
    children: (
      <BundlerContext.Provider value={bundler}>{child.props.children}</BundlerContext.Provider>
    )
  });
};

/**
 * Tabs with one panel per bundler: a `Tab` whose `value` is `rstack` or `vite` gets the
 * bundler's icon and name as its label, and JavaScript and TypeScript code blocks in it
 * are named after the bundler's configuration file (see `CodeBlock`). Otherwise they are
 * the same as `Tabs`, and a `Tab` with another `value` stays as it is.
 */
export const BundlerTabs = ({ children, ...props }: BundlerTabsProps): ReactElement => (
  <Tabs {...props}>{Children.map(children, child => toBundlerTab(child))}</Tabs>
);
