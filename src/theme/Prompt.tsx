import CheckmarkIcon from '@carbon/icons/es/checkmark/16.js';
import ChevronDownIcon from '@carbon/icons/es/chevron--down/16.js';
import ChevronUpIcon from '@carbon/icons/es/chevron--up/16.js';
import CopyIcon from '@carbon/icons/es/copy/16.js';
import { useI18n } from '@rspress/core/runtime';
import {
  copyToClipboard,
  Prompt as OriginalPrompt,
  renderInlineMarkdown,
  type PromptProps as OriginalPromptProps
} from '@rspress/core/theme-original';
import { type ReactElement, type ReactNode, useEffect, useState } from 'react';

import { CarbonIcon } from './CarbonIcon';
import { useThemeText } from './useThemeText';

/** How long the copy button says that the prompt was copied. */
const COPIED_DURATION = 2000;

export interface PromptProps extends OriginalPromptProps {
  /** What the AI label's popover says. */
  explanation?: ReactNode;
}

const PromptActions = ({
  prompt,
  collapsed,
  onToggle
}: {
  prompt: string;
  collapsed: boolean;
  onToggle: () => void;
}): ReactElement => {
  const t = useI18n();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => {
      setCopied(false);
    }, COPIED_DURATION);
    return () => {
      clearTimeout(timer);
    };
  }, [copied]);

  const copy = async () => {
    setCopied(await copyToClipboard(prompt));
  };

  return (
    <div>
      <cds-button kind="tertiary" size="sm" onClick={() => void copy()}>
        {copied ? t('promptCopiedText') : t('promptCopyText')}
        <CarbonIcon icon={copied ? CheckmarkIcon : CopyIcon} slot="icon" />
      </cds-button>
      <cds-button kind="ghost" size="sm" onClick={onToggle}>
        {collapsed ? t('promptExpandText') : t('promptCollapseText')}
        <CarbonIcon icon={collapsed ? ChevronDownIcon : ChevronUpIcon} slot="icon" />
      </cds-button>
    </div>
  );
};

/**
 * Instructions for the reader's AI tools, on a tile with Carbon's AI label.
 *
 * `cds-tile` switches to Carbon for AI's border and gradient by itself when it holds a
 * `cds-ai-label`. Carbon uses the label for content that an AI made, while a prompt is
 * content made for one, so the label's popover says which it is.
 *
 * Only the button copies, not a click anywhere on the card as in Rspress: Carbon's tiles
 * don't act as a whole when they hold other controls.
 */
export const Prompt = ({ explanation, ...original }: PromptProps): ReactElement => {
  const themeText = useThemeText();
  const {
    custom = false,
    title = themeText.promptTitle,
    eyebrow = themeText.promptEyebrow,
    description,
    prompt = '',
    defaultCollapsed = true,
    children,
    ...rest
  } = original;
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  if (import.meta.env.SSG_MD) {
    return <OriginalPrompt {...original} />;
  }

  return (
    <cds-tile {...rest} data-prompt="">
      <header>
        <p>{eyebrow}</p>
        {custom ? undefined : <p>{title}</p>}
        {!custom && description ? <p {...renderInlineMarkdown(description)} /> : undefined}
      </header>
      {custom ? (
        children
      ) : (
        <>
          <PromptActions
            prompt={prompt}
            collapsed={collapsed}
            onToggle={() => {
              setCollapsed(value => !value);
            }}
          />
          <pre hidden={collapsed}>{prompt}</pre>
        </>
      )}
      <cds-ai-label
        slot="ai-label"
        size="xs"
        alignment="bottom-end"
        button-label={themeText.showInformation}
      >
        <div slot="body-text">
          <p>{eyebrow}</p>
          <p>{explanation ?? themeText.promptExplanation}</p>
        </div>
      </cds-ai-label>
    </cds-tile>
  );
};
