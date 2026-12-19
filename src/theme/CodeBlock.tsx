import { isValidElement, type ReactElement, type ReactNode } from 'react';

import type { CodeBlockProps } from '@rspress/core/theme-original';

type WithChildren = { children?: ReactNode };

/** The plain text of a rendered node, for the snippet's copy button. */
const textOf = (node: ReactNode): string => {
  if (node === null || node === undefined || typeof node === 'boolean') {
    return '';
  }
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return (node as ReactNode[]).map(child => textOf(child)).join('');
  }
  if (isValidElement<WithChildren>(node)) {
    return textOf(node.props.children);
  }
  return '';
};

/** Shiki's lines: what is inside the `<code>` of the `<pre>` that Rspress passes in. */
const linesOf = (pre: ReactNode): ReactNode => {
  if (!isValidElement<WithChildren>(pre)) {
    return pre;
  }
  const code = pre.props.children;
  return isValidElement<WithChildren>(code) ? code.props.children : code;
};

/**
 * A code block as Carbon's multi-line code snippet. Shiki's highlighted lines go inside
 * `cds-code-snippet`, so the colours stay the Carbon syntax tokens set on the Shiki
 * variables, and the snippet brings Carbon's copy button and its "Show more" for long
 * code. Lines never wrap; long lines scroll sideways.
 *
 * Rspress's own options that Carbon's snippet has no counterpart for (the wrap toggle,
 * line numbers, `fold` and `height`) are not shown. A title, when the block has one,
 * is the snippet's caption.
 */
export const CodeBlock = ({ title, lang = 'txt', children }: CodeBlockProps): ReactElement => {
  if (import.meta.env.SSG_MD) {
    return <>{children}</>;
  }
  const lines = linesOf(children);
  const snippet = (
    <cds-code-snippet type="multi" copy-text={textOf(lines).replace(/\n$/, '')} data-lang={lang}>
      {lines}
    </cds-code-snippet>
  );
  return title ? (
    <figure>
      <figcaption>{title}</figcaption>
      {snippet}
    </figure>
  ) : (
    snippet
  );
};
