import { getCustomMDXComponent as getOriginalMDXComponent } from '@rspress/core/theme-original';
import {
  type ComponentProps,
  type ComponentType,
  createContext,
  type ReactElement,
  type ReactNode,
  useContext
} from 'react';

/** Rspress's own Markdown components, used where Carbon has no tag or must not be used. */
const original = getOriginalMDXComponent();

/**
 * Whether inline code may become `cds-code-snippet`.
 *
 * Carbon's inline snippet is a button that copies its text. Inside a code block, a link
 * or a heading that would break the surrounding element, so plain `<code>` is kept there.
 */
const InlineSnippetContext = createContext(true);

const withoutInlineSnippet = <P extends object>(Component: ComponentType<P>) => {
  const Wrapped = (props: P): ReactElement => (
    <InlineSnippetContext.Provider value={false}>
      <Component {...props} />
    </InlineSnippetContext.Provider>
  );
  Wrapped.displayName = `WithoutInlineSnippet(${Component.displayName ?? Component.name})`;
  return Wrapped;
};

/** Whether a table row sits in the head or the body. */
const TableSectionContext = createContext<'head' | 'body'>('body');

type ChildrenOnly = { children?: ReactNode };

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

const OriginalCode = original.code;

const Code = (props: ComponentProps<typeof OriginalCode>): ReactElement =>
  useContext(InlineSnippetContext) ? (
    <cds-code-snippet type="inline">{props.children}</cds-code-snippet>
  ) : (
    <OriginalCode {...props} />
  );

const components = {
  ...original,
  ul: Ul,
  ol: Ol,
  li: Li,
  table: Table,
  thead: Thead,
  tbody: Tbody,
  tr: Tr,
  th: Th,
  td: Td,
  code: Code,
  // Code blocks stay on Shiki; their colours come from Carbon's syntax tokens in CSS.
  pre: withoutInlineSnippet(original.pre),
  a: withoutInlineSnippet(original.a),
  h1: withoutInlineSnippet(original.h1),
  h2: withoutInlineSnippet(original.h2),
  h3: withoutInlineSnippet(original.h3),
  h4: withoutInlineSnippet(original.h4),
  h5: withoutInlineSnippet(original.h5),
  h6: withoutInlineSnippet(original.h6)
};

/**
 * Markdown elements rendered with Carbon Web Components where Carbon has a tag for them:
 * lists, tables and inline code. Links stay `<a>` (Rspress's `Link`, for client-side
 * navigation), and code blocks stay on Shiki.
 *
 * The object is built once, so React sees the same component types on every render.
 */
export function getCustomMDXComponent(): typeof components {
  return components;
}
