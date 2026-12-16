/**
 * JSX typings for the Carbon Web Components that the theme renders.
 * Only the attributes the theme sets are listed.
 */
import type { DetailedHTMLProps, HTMLAttributes } from 'react';

type CdsElement<Extra = object> = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> &
  Extra;

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'cds-accordion': CdsElement;
      'cds-accordion-item': CdsElement<{ open?: boolean }>;
      'cds-callout-notification': CdsElement<{ kind?: 'info' | 'warning' }>;
      'cds-code-snippet': CdsElement<{ type?: 'inline' | 'single' | 'multi' }>;
      'cds-list-item': CdsElement;
      'cds-ordered-list': CdsElement<{ start?: number }>;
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
      'cds-unordered-list': CdsElement;
    }
  }
}
