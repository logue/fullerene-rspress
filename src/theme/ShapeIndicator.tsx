import { setAttributes } from './indicators';

import type { IndicatorAlignment } from './indicators';
import type { ReactElement } from 'react';

export interface ShapeIndicatorProps {
  kind:
    | 'failed'
    | 'critical'
    | 'high'
    | 'medium'
    | 'low'
    | 'cautious'
    | 'undefined'
    | 'stable'
    | 'informative'
    | 'incomplete'
    | 'draft';
  label: string;
  /** The size of the label in pixels. @default 12 */
  textSize?: 12 | 14;
  /** Shows only the shape, with the label in a tooltip. @default false */
  compact?: boolean;
  /** What screen readers announce when `compact`. Defaults to the label. */
  shapeDescription?: string;
  /** Where the tooltip opens when `compact`. @default 'right' */
  align?: IndicatorAlignment;
  /** Moves the tooltip to where it fits when `compact`. */
  autoalign?: boolean;
}

/** A status as a small shape and a label: Carbon's `cds-shape-indicator`, with the same options. */
export const ShapeIndicator = ({
  kind,
  label,
  textSize,
  compact,
  shapeDescription,
  align,
  autoalign
}: ShapeIndicatorProps): ReactElement => {
  if (import.meta.env.SSG_MD) {
    return <>{label}</>;
  }
  return (
    <cds-shape-indicator
      ref={setAttributes({ kind })}
      kind={kind}
      label={label}
      text-size={textSize}
      compact={compact}
      shape-description={shapeDescription}
      align={align}
      autoalign={autoalign}
    />
  );
};
