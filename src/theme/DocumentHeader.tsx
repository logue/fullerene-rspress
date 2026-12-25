import { useFrontmatter, useSite } from '@rspress/core/runtime';
import { LlmsContainer, LlmsCopyButton, LlmsViewOptions, Tag } from '@rspress/core/theme';

import type { DocHeaderProps } from '@rspress/core/theme-original';
import type { ReactElement } from 'react';

/**
 * The top of a page, laid out by Carbon's page header: the title on the left and the
 * Markdown actions on the right.
 *
 * The title goes in the `title` slot, so it stays a real `<h1>` in the page, with its id,
 * anchor link and inline markup.
 */
// rslint-disable-next-line unicorn/name-replacements -- Rspress looks the part up by this name.
export const DocHeader = ({
  className,
  children,
  beforeTitle,
  afterTitle,
  tag,
  actions,
  ...rest
}: DocHeaderProps): ReactElement => {
  const { frontmatter } = useFrontmatter();
  const { site } = useSite();

  if (import.meta.env.SSG_MD) {
    return <h1 {...rest}>{children}</h1>;
  }

  const { llmsUI } = site.themeConfig;
  const placement = typeof llmsUI === 'object' ? (llmsUI.placement ?? 'title') : 'title';

  const titleTag =
    tag === undefined ? frontmatter.tag ? <Tag tag={frontmatter.tag} /> : undefined : tag;
  const pageActions =
    actions === undefined ? (
      import.meta.env.ENABLE_LLMS_UI && placement === 'title' ? (
        <LlmsContainer>
          <LlmsCopyButton />
          <LlmsViewOptions />
        </LlmsContainer>
      ) : undefined
    ) : (
      actions
    );

  return (
    <>
      {beforeTitle}
      <cds-page-header-content>
        <h1
          {...rest}
          slot="title"
          className={['rp-toc-include', className].filter(Boolean).join(' ')}
        >
          {children}
          {titleTag ? <> {titleTag}</> : undefined}
        </h1>
        {pageActions ? <div slot="page-actions">{pageActions}</div> : undefined}
      </cds-page-header-content>
      {afterTitle}
    </>
  );
};
