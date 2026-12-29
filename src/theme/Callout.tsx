import {
  createContext,
  type ComponentProps,
  type ComponentType,
  type ReactElement,
  type ReactNode,
  useContext
} from 'react';

export const CalloutContext = createContext(false);

type CalloutParagraphProps = ComponentProps<'p'> & {
  original: ComponentType<ComponentProps<'p'>>;
};

export function CalloutParagraph({
  original: OriginalParagraph,
  ...props
}: CalloutParagraphProps): ReactElement {
  return useContext(CalloutContext) ? <div {...props} /> : <OriginalParagraph {...props} />;
}

/** Container types that Rspress's `:::` syntax produces. */
export interface CalloutProps {
  type: 'tip' | 'note' | 'important' | 'warning' | 'caution' | 'danger' | 'info' | 'details';
  title?: string;
  children: ReactNode;
}

/**
 * Carbon's callout has only the informational and warning statuses, so every container
 * maps to one of the two.
 *
 * @see {@link https://www.carbondesignsystem.com/building-blocks/core/components/notification/guidelines#callout | Carbon: Callout}
 */
const WARNING_TYPES: ReadonlySet<CalloutProps['type']> = new Set([
  'warning',
  'caution',
  'danger',
  'important'
]);

const capitalize = (type: string): string => type.charAt(0).toUpperCase() + type.slice(1);

/**
 * Renders Rspress containers (`::: tip` and the like) with Carbon Web Components.
 *
 * - `::: details` becomes `cds-accordion`, which opens and closes on its own.
 * - Every other type becomes `cds-callout-notification` with `kind="info"` or `kind="warning"`.
 *
 * The callout is low contrast, which keeps the colors of the page's theme. Carbon's default
 * inverts them and expects only text and links inside, so code blocks, inline code and tags
 * in a container would mix the colors of both themes.
 *
 * The callout's title is part of its content. Carbon renders its `title` slot only when the
 * `title` attribute is set too, and the browser would show that attribute as a tooltip on
 * the whole box.
 */
export function Callout({ type, title, children }: CalloutProps): ReactNode {
  const label = title ?? capitalize(type);

  // Markdown output for llms.txt: keep Rspress's plain structure.
  if (import.meta.env.SSG_MD) {
    return (
      <blockquote>
        <p>
          <strong>{label}</strong>
        </p>
        {children}
      </blockquote>
    );
  }

  if (type === 'details') {
    return (
      <cds-accordion>
        <cds-accordion-item>
          <span slot="title">{label}</span>
          <CalloutContext.Provider value>{children}</CalloutContext.Provider>
        </cds-accordion-item>
      </cds-accordion>
    );
  }

  return (
    <cds-callout-notification kind={WARNING_TYPES.has(type) ? 'warning' : 'info'} low-contrast>
      <strong>{label}</strong>
      <CalloutContext.Provider value>{children}</CalloutContext.Provider>
    </cds-callout-notification>
  );
}

export default Callout;
