/**
 * JSX typings for the Carbon Web Components that the theme renders.
 * Only the attributes the theme sets are listed.
 */
import type { DetailedHTMLProps, HTMLAttributes } from 'react';

type LinkAttributes = { href?: string; hrefLang?: string; target?: string; rel?: string };

type IndicatorAttributes = {
  kind?: string;
  label?: string;
  compact?: boolean;
  align?: string;
  autoalign?: boolean;
};

type CdsElement<Extra = object> = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> &
  Extra;

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'cds-accordion': CdsElement;
      'cds-accordion-item': CdsElement<{ open?: boolean }>;
      'cds-ai-label': CdsElement<{
        size?: 'mini' | '2xs' | 'xs' | 'sm';
        alignment?: string;
        'button-label'?: string;
      }>;
      'cds-callout-notification': CdsElement<{
        kind?: 'info' | 'warning';
        'low-contrast'?: boolean;
      }>;
      'cds-clickable-tile': CdsElement<LinkAttributes>;
      'cds-button': CdsElement<
        LinkAttributes & {
          kind?: 'primary' | 'secondary' | 'tertiary' | 'ghost';
          size?: 'sm' | 'md' | 'lg';
          disabled?: boolean;
        }
      >;
      'cds-code-snippet': CdsElement<{
        type?: 'single' | 'multi' | 'inline';
        'copy-text'?: string;
        /** Text of the copy button's tooltip. */
        'tooltip-content'?: string;
        /** What the copy button says after copying. */
        feedback?: string;
        'show-more-text'?: string;
        'show-less-text'?: string;
        /** Lit's default attribute name for `maxCollapsedNumberOfRows`. */
        maxcollapsednumberofrows?: number;
      }>;
      'cds-column': CdsElement<{ sm?: string; md?: string; lg?: string; xlg?: string }>;
      'cds-combo-button': CdsElement<{
        label?: string;
        size?: 'sm' | 'md' | 'lg';
        'menu-alignment'?: string;
        'tooltip-content'?: string;
        disabled?: boolean;
      }>;
      'cds-menu': CdsElement;
      'cds-menu-item': CdsElement<{ label?: string }>;
      'cds-tag': CdsElement<{ type?: string; size?: 'sm' | 'md' | 'lg' }>;
      'cds-tile': CdsElement;
      'cds-modal': CdsElement<{ open?: boolean; size?: 'xs' | 'sm' | 'md' | 'lg' }>;
      'cds-modal-header': CdsElement;
      'cds-modal-heading': CdsElement;
      'cds-modal-close-button': CdsElement;
      'cds-modal-body': CdsElement;
      'cds-search': CdsElement<{
        size?: 'sm' | 'md' | 'lg';
        placeholder?: string;
        'label-text'?: string;
        'close-button-label-text'?: string;
        'data-modal-primary-focus'?: string;
      }>;
      'cds-contained-list': CdsElement<{ label?: string }>;
      'cds-contained-list-item': CdsElement;
      'cds-grid': CdsElement<{ narrow?: boolean; 'full-width'?: boolean }>;
      'cds-icon-indicator': CdsElement<
        IndicatorAttributes & { size?: number; 'icon-description'?: string }
      >;
      'cds-shape-indicator': CdsElement<
        IndicatorAttributes & { 'text-size'?: number; 'shape-description'?: string }
      >;
      'cds-list-item': CdsElement;
      'cds-ordered-list': CdsElement<{ start?: number }>;
      'cds-page-header-content': CdsElement;
      'cds-tab': CdsElement<{
        value?: string;
        target?: string;
        selected?: boolean;
        disabled?: boolean;
      }>;
      'cds-table': CdsElement;
      'cds-table-body': CdsElement;
      'cds-table-cell': CdsElement;
      'cds-table-head': CdsElement;
      'cds-table-header-cell': CdsElement;
      'cds-table-header-row': CdsElement;
      'cds-table-row': CdsElement;
      'cds-tabs': CdsElement<{ value?: string }>;
      'cds-tree-node': CdsElement<{ label: string; 'is-expanded'?: boolean }>;
      'cds-tree-view': CdsElement<{ label: string }>;
      'cds-unordered-list': CdsElement;
      'cds-header': CdsElement;
      'cds-header-global-action': CdsElement<
        LinkAttributes & { 'tooltip-text'?: string; 'panel-id'?: string; active?: boolean }
      >;
      'cds-header-panel': CdsElement<{ expanded?: boolean }>;
      'cds-header-menu': CdsElement<{
        'trigger-content'?: string;
        'menu-label'?: string;
        'is-active'?: boolean;
      }>;
      'cds-header-menu-button': CdsElement<{
        'button-label-active'?: string;
        'button-label-inactive'?: string;
      }>;
      'cds-header-menu-item': CdsElement<LinkAttributes & { 'is-active'?: boolean }>;
      'cds-header-name': CdsElement<{ href?: string; prefix?: string }>;
      'cds-header-nav': CdsElement<{ 'menu-bar-label'?: string }>;
      'cds-header-nav-item': CdsElement<LinkAttributes & { 'is-active'?: boolean }>;
      'cds-header-side-nav-items': CdsElement;
      'cds-side-nav': CdsElement<{
        'collapse-mode'?: 'fixed' | 'rail' | 'responsive';
        'is-not-persistent'?: string;
        expanded?: boolean;
      }>;
      'cds-side-nav-divider': CdsElement;
      'cds-side-nav-items': CdsElement;
      'cds-side-nav-link': CdsElement<LinkAttributes & { active?: boolean }>;
      'cds-side-nav-menu': CdsElement<{ active?: boolean; expanded?: boolean }>;
      'cds-side-nav-menu-item': CdsElement<LinkAttributes & { active?: boolean }>;
    }
  }
}
