type Side = 'top' | 'bottom' | 'left' | 'right';

/** Where the tooltip of a compact indicator opens, as Carbon's popovers name it. */
export type IndicatorAlignment = Side | `${Side}-start` | `${Side}-end`;
