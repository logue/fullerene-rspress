import { getCustomMDXComponent as getOriginalMDXComponent } from '@rspress/core/theme-original';
import {
  type ComponentProps,
  createContext,
  type ReactElement,
  type ReactNode,
  useContext
} from 'react';

import { CalloutParagraph } from './Callout';

/** Rspress's own Markdown components, used where Carbon has no tag or must not be used. */
const original = getOriginalMDXComponent();
const OriginalParagraph = original.p;

/** Whether a table row sits in the head or the body. */
const TableSectionContext = createContext<'head' | 'body'>('body');

type ChildrenOnly = { children?: ReactNode };

const Paragraph = (props: ComponentProps<'p'>): ReactElement => (
  <CalloutParagraph original={OriginalParagraph} {...props} />
);

const Ul = ({ children }: ChildrenOnly): ReactElement => (
  <cds-unordered-list>{children}</cds-unordered-list>
);

const Ol = ({ children, start }: ChildrenOnly & { start?: number }): ReactElement => (
  <cds-ordered-list start={start}>{children}</cds-ordered-list>
);

const Li = ({ children }: ChildrenOnly): ReactElement => <cds-list-item>{children}</cds-list-item>;

const Table = ({ children }: ChildrenOnly): ReactElement => <cds-table>{children}</cds-table>;

const Thead = ({ children }: ChildrenOnly): ReactElement => (
  <TableSectionContext.Provider value="head">
    <cds-table-head>{children}</cds-table-head>
  </TableSectionContext.Provider>
);

const Tbody = ({ children }: ChildrenOnly): ReactElement => (
  <TableSectionContext.Provider value="body">
    <cds-table-body>{children}</cds-table-body>
  </TableSectionContext.Provider>
);

const Tr = ({ children }: ChildrenOnly): ReactElement =>
  useContext(TableSectionContext) === 'head' ? (
    <cds-table-header-row>{children}</cds-table-header-row>
  ) : (
    <cds-table-row>{children}</cds-table-row>
  );

/** GFM column alignment arrives as `style.textAlign`; keep it. */
type CellProps = ChildrenOnly & Pick<ComponentProps<'td'>, 'style'>;

const Th = ({ children, style }: CellProps): ReactElement => (
  <cds-table-header-cell style={style}>{children}</cds-table-header-cell>
);

const Td = ({ children, style }: CellProps): ReactElement => (
  <cds-table-cell style={style}>{children}</cds-table-cell>
);

const components = {
  ...original,
  p: Paragraph,
  ul: Ul,
  ol: Ol,
  li: Li,
  table: Table,
  thead: Thead,
  tbody: Tbody,
  tr: Tr,
  th: Th,
  td: Td
};

/**
 * Markdown elements rendered with Carbon Web Components where Carbon has a tag for them:
 * lists and tables. Links stay `<a>` (Rspress's `Link`, for client-side navigation),
 * inline code stays `<code>`. Code blocks are `cds-code-snippet` (see `CodeBlock`).
 *
 * The object is built once, so React sees the same component types on every render.
 */
export function getCustomMDXComponent(): typeof components {
  return components;
}
