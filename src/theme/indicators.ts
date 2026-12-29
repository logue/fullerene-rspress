type Side = 'top' | 'bottom' | 'left' | 'right';

/** Where the tooltip of a compact indicator opens, as Carbon's popovers name it. */
export type IndicatorAlignment = Side | `${Side}-start` | `${Side}-end`;

/**
 * Returns a ref that sets attributes. In the browser, React sets `kind` and `size` as properties,
 * which Carbon doesn't reflect, but Carbon's styles, such as the color, select the attributes.
 */
export const setAttributes =
  (attributes: Record<string, string | number | undefined>) =>
  (element: HTMLElement | null): void => {
    for (const [name, value] of Object.entries(attributes)) {
      if (value === undefined) {
        element?.removeAttribute(name);
      } else {
        element?.setAttribute(name, String(value));
      }
    }
  };
