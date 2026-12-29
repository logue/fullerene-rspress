// `codeBlockIcons` comes from the project's own theme, so its overrides apply.
import { codeBlockIcons, IconCodeFile, SvgWrapper } from '@rspress/core/theme';
import { isValidElement, type ReactElement, type ReactNode, useContext } from 'react';

import { BundlerContext } from './BundlerTabs';
import { useThemeText } from './useThemeText';

import type { CodeBlockProps } from '@rspress/core/theme-original';

type TitleIcon = NonNullable<CodeBlockProps['titleIcon']>;
type ThemedIcon = Extract<TitleIcon, { light: unknown; dark: unknown }>;
type SingleIcon = Exclude<TitleIcon, ThemedIcon>;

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

/** The number of lines that Carbon shows before its "Show more" button. */
const COLLAPSED_LINES = 15;

/** Languages of a bundler's configuration file. Other code in its tab, such as a command, is not one. */
const CONFIG_LANGUAGES = new Set([
  'ts',
  'mts',
  'cts',
  'typescript',
  'js',
  'mjs',
  'cjs',
  'javascript'
]);

/** Shiki's lines: what is inside the `<code>` of the `<pre>` that Rspress passes in. */
const linesOf = (pre: ReactNode): ReactNode => {
  if (!isValidElement<WithChildren>(pre)) {
    return pre;
  }
  const code = pre.props.children;
  return isValidElement<WithChildren>(code) ? code.props.children : code;
};

/**
 * The project's icon for a file, from the `codeBlockIcons` export of its theme. As in
 * Rspress, the full path wins, then the file name, then the longest extension, with or
 * without its leading dot.
 */
const customIconOf = (filename: string): TitleIcon | undefined => {
  const icons = new Map(
    Object.entries(codeBlockIcons).map(([key, icon]) => [key.toLowerCase(), icon as TitleIcon])
  );
  const filePath = filename.trim().toLowerCase();
  const basename = filePath.split(/[/\\]/).pop() ?? '';
  const extensions = basename
    .split('.')
    .slice(1)
    .map((_, index, parts) => parts.slice(index).join('.'));
  return [filePath, basename, ...extensions.flatMap(extension => [`.${extension}`, extension])]
    .map(key => icons.get(key))
    .find(icon => icon !== undefined);
};

const isThemed = (icon: TitleIcon): icon is ThemedIcon =>
  typeof icon === 'object' && !isValidElement(icon) && 'light' in icon && 'dark' in icon;

const renderIcon = (icon: SingleIcon, appearance?: 'light' | 'dark'): ReactElement => (
  <span aria-hidden="true" data-appearance={appearance}>
    {isValidElement(icon) ? icon : <SvgWrapper icon={icon} />}
  </span>
);

const CaptionIcon = ({ icon }: { icon: TitleIcon }): ReactElement =>
  isThemed(icon) ? (
    <>
      {renderIcon(icon.light, 'light')}
      {renderIcon(icon.dark, 'dark')}
    </>
  ) : (
    renderIcon(icon)
  );

/**
 * A code block as Carbon's multi-line code snippet. Shiki's highlighted lines go inside
 * `cds-code-snippet`, so the colours stay the Carbon syntax tokens set on the Shiki
 * variables, and the snippet brings Carbon's copy button and its "Show more" for long
 * code. Lines never wrap; long lines scroll sideways.
 *
 * Carbon limits the height of every snippet but leaves its padding out when it decides on
 * the button, so code just under the limit would scroll without one. Code that is short
 * enough to need no button gets no limit.
 *
 * Rspress's own options that Carbon's snippet has no counterpart for (the wrap toggle,
 * line numbers, `fold` and `height`) are not shown. A `filename` or `title`,
 * when the block has one, is the snippet's caption. As in Rspress, a `filename` gets the
 * icon of its file type, which Rspress resolves at build time and passes as `titleIcon`.
 * In `BundlerTabs`, a block with neither is named after the bundler's configuration file.
 */
export const CodeBlock = ({
  title,
  filename: ownFilename,
  titleIcon: ownTitleIcon,
  lang = 'txt',
  children
}: CodeBlockProps): ReactElement => {
  const themeText = useThemeText();
  const bundler = useContext(BundlerContext);
  if (import.meta.env.SSG_MD) {
    return <>{children}</>;
  }
  const isConfig = !ownFilename && !title && CONFIG_LANGUAGES.has(lang.toLowerCase());
  const filename = isConfig ? bundler?.configFile : ownFilename;
  const titleIcon = isConfig ? (bundler?.icon ?? ownTitleIcon) : ownTitleIcon;
  const lines = linesOf(children);
  const text = textOf(lines).replace(/\n$/, '');
  const snippet = (
    <cds-code-snippet
      type="multi"
      copy-text={text}
      tooltip-content={themeText.copyCode}
      feedback={themeText.copied}
      show-more-text={themeText.showMore}
      show-less-text={themeText.showLess}
      maxcollapsednumberofrows={text.split('\n').length > COLLAPSED_LINES ? undefined : 0}
      data-lang={lang}
    >
      {lines}
    </cds-code-snippet>
  );
  const caption = filename ?? title;
  const icon = filename ? (customIconOf(filename) ?? titleIcon ?? IconCodeFile) : titleIcon;
  return caption ? (
    <figure>
      <figcaption>
        {icon ? <CaptionIcon icon={icon} /> : undefined}
        <span>{caption}</span>
      </figcaption>
      {snippet}
    </figure>
  ) : (
    snippet
  );
};
