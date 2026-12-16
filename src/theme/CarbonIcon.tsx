import { createElement, type ReactElement } from 'react';

/** The shape of a module in `@carbon/icons/es`. */
export type IconDescriptor = {
  elem: string;
  attrs: Record<string, string | number>;
  content?: IconDescriptor[];
};

const renderNode = (node: IconDescriptor, key: number): ReactElement => {
  const { elem, attrs, content = [] } = node;
  return createElement(
    elem,
    { key, ...attrs },
    ...content.map((child, index) => renderNode(child, index))
  );
};

/**
 * Draws an icon from `@carbon/icons` as inline SVG, so it can sit in a Carbon Web
 * Component's `icon` slot without loading Carbon's lit-based icon helpers.
 */
export const CarbonIcon = ({
  icon,
  slot,
  ...rest
}: {
  icon: IconDescriptor;
  slot?: string;
  'data-appearance'?: string;
}): ReactElement => {
  const { attrs, content = [] } = icon;
  return (
    <svg {...attrs} slot={slot} aria-hidden="true" focusable="false" {...rest}>
      {content.map((child, index) => renderNode(child, index))}
    </svg>
  );
};
