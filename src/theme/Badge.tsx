import type { BadgeProps } from '@rspress/core/theme-original';
import type { ReactElement } from 'react';

/**
 * Rspress's badge types as Carbon tag colours. Carbon's tags have no yellow, so a
 * warning uses magenta, the tag colour closest to an alert that is not red.
 */
const TAG_TYPES: Record<NonNullable<BadgeProps['type']>, string> = {
  tip: 'green',
  info: 'blue',
  warning: 'magenta',
  danger: 'red'
};

/**
 * A badge as Carbon's `cds-tag`, with the same props as Rspress's `Badge`.
 * `outline` uses Carbon's outline tag, which has no colour of its own.
 */
export const Badge = ({
  children,
  type = 'tip',
  text,
  outline = false
}: BadgeProps): ReactElement => {
  const content = children ?? text;
  if (import.meta.env.SSG_MD) {
    return <>{content}</>;
  }
  return (
    <cds-tag type={outline ? 'outline' : TAG_TYPES[type]} size="sm">
      {content}
    </cds-tag>
  );
};
