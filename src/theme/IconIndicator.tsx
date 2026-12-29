import { setAttributes } from './indicators';

import type { IndicatorAlignment } from './indicators';
import type { ReactElement } from 'react';

export interface IconIndicatorProps {
  kind:
    | 'failed'
    | 'caution-major'
    | 'caution-minor'
    | 'undefined'
    | 'succeeded'
    | 'normal'
    | 'in-progress'
    | 'incomplete'
    | 'not-started'
    | 'pending'
    | 'unknown'
    | 'informative';
  label: string;
  /** The size of the icon in pixels. @default 16 */
  size?: 16 | 20;
  /** Shows only the icon, with the label in a tooltip. @default false */
  compact?: boolean;
  /** What screen readers announce when `compact`. Defaults to the label. */
  iconDescription?: string;
  /** Where the tooltip opens when `compact`. @default 'right' */
  align?: IndicatorAlignment;
  /** Moves the tooltip to where it fits when `compact`. */
  autoalign?: boolean;
}

/** A status as an icon and a label: Carbon's `cds-icon-indicator`, with the same options. */
export const IconIndicator = ({
  kind,
  label,
  size,
  compact,
  iconDescription,
  align,
  autoalign
}: IconIndicatorProps): ReactElement => {
  if (import.meta.env.SSG_MD) {
    return <>{label}</>;
  }
  return (
    <cds-icon-indicator
      ref={setAttributes({ kind, size })}
      kind={kind}
      label={label}
      size={size}
      compact={compact}
      icon-description={iconDescription}
      align={align}
      autoalign={autoalign}
    />
  );
};
