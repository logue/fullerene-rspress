import {
  Children,
  type ForwardedRef,
  forwardRef,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef
} from 'react';

/** A tab given through the `values` prop. */
type TabItem = {
  label: ReactNode;
  value: string;
  disabled?: boolean;
};

type ResolvedTabItem = {
  label?: ReactNode;
  value?: string;
  disabled?: boolean;
  content?: ReactNode;
};

/**
 * Same props as Rspress's `Tabs`, so MDX written for Rspress keeps working.
 *
 * `groupId`, `tabPosition`, `keepDOM` and the class name props are accepted but have no
 * effect: switching is left to `cds-tabs`, which does not share state between groups, and
 * the theme adds no classes.
 */
export interface TabsProps {
  values?: readonly TabItem[];
  /** @default 0 */
  defaultIndex?: number;
  defaultValue?: string;
  onChange?: (index: number) => void;
  children: ReactNode;
  groupId?: string;
  tabPosition?: 'left' | 'center';
  keepDOM?: boolean;
  className?: string;
  labelItemClassName?: string;
  contentItemClassName?: string;
}

export type TabProps = {
  label?: ReactNode;
  value?: string;
  disabled?: boolean;
  children: ReactNode;
};

const resolveTabs = (
  children: ReactElement<TabProps>[],
  values: readonly TabItem[] | undefined
): ResolvedTabItem[] => {
  if (values && values.length > 0) {
    return values.map((item, index) => ({
      ...item,
      content: children.find(child => child.props.value === item.value) ?? children[index]
    }));
  }
  return children.map(child => ({
    label: child.props.label,
    value: child.props.value,
    disabled: child.props.disabled,
    content: child
  }));
};

/** `cds-tabs` reports the selected `cds-tab` in this event. */
const SELECT_EVENT = 'cds-tabs-selected';

/**
 * Tabs rendered with `cds-tabs` and `cds-tab`.
 *
 * Each `cds-tab` names its panel with `target`, and Carbon toggles the panel's `hidden`
 * attribute itself. React writes `hidden` only on the first render and never changes it
 * afterwards, so a re-render does not undo the tab that the reader picked.
 */
export const Tabs = forwardRef(
  (props: TabsProps, forwardedReference: ForwardedRef<HTMLDivElement | null>): ReactElement => {
    const { values, defaultIndex, defaultValue, onChange, children: rawChildren } = props;
    const id = useId();
    const rootElement = useRef<HTMLDivElement>(null);
    useImperativeHandle<HTMLDivElement | null, HTMLDivElement | null>(
      forwardedReference,
      () => rootElement.current
    );

    // Drop the line breaks that MDX leaves between `<Tab>` elements.
    const children = Children.toArray(rawChildren).filter(child =>
      isValidElement(child)
    ) as ReactElement<TabProps>[];

    const tabs = useMemo(() => resolveTabs(children, values), [children, values]);
    const keys = tabs.map((tab, index) => tab.value ?? String(index));

    const valueIndex = defaultValue === undefined ? -1 : keys.indexOf(defaultValue);
    const requested = valueIndex === -1 ? (defaultIndex ?? 0) : valueIndex;
    const initialIndex = tabs[requested] ? requested : 0;

    useEffect(() => {
      const root = rootElement.current;
      if (!root || !onChange) {
        return;
      }
      const handleSelect = (event: Event) => {
        const item = (event as CustomEvent<{ item?: Element }>).detail.item;
        const index = keys.indexOf(item?.getAttribute('value') ?? '');
        if (index !== -1) {
          onChange(index);
        }
      };
      root.addEventListener(SELECT_EVENT, handleSelect);
      return () => {
        root.removeEventListener(SELECT_EVENT, handleSelect);
      };
    }, [keys, onChange]);

    // Markdown output for llms.txt: every panel, one after another.
    if (import.meta.env.SSG_MD) {
      return (
        <>
          {tabs.map(({ label, content }, index) => (
            <div key={index}>
              {label != undefined && (
                <p>
                  <strong>{label}</strong>
                </p>
              )}
              {content}
            </div>
          ))}
        </>
      );
    }

    const panelId = (index: number) => `${id}-panel-${String(index)}`;

    return (
      <div ref={rootElement}>
        <cds-tabs value={keys[initialIndex]}>
          {tabs.map(({ label, disabled }, index) => (
            <cds-tab
              key={keys[index]}
              value={keys[index]}
              target={panelId(index)}
              selected={index === initialIndex ? true : undefined}
              disabled={disabled ? true : undefined}
            >
              {label ?? keys[index]}
            </cds-tab>
          ))}
        </cds-tabs>
        {tabs.map(({ content }, index) => (
          <div
            key={keys[index]}
            id={panelId(index)}
            role="tabpanel"
            hidden={index !== initialIndex}
          >
            {content}
          </div>
        ))}
      </div>
    );
  }
);

Tabs.displayName = 'Tabs';

/** A single tab. Its children are the panel content; `Tabs` reads its props. */
export function Tab({ children }: TabProps): ReactElement {
  return <>{children}</>;
}
