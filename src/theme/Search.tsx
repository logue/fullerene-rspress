import { useI18n, useLang, useSearchHooks } from '@rspress/core/runtime';
import {
  type DefaultMatchResult,
  type DefaultMatchResultItem,
  type HighlightInfo,
  type MatchResult,
  useFullTextSearch
} from '@rspress/core/theme-original';
import { type ReactNode, useEffect, useRef, useState } from 'react';

import { toHref, useRouterLinks } from './links';

/** Carbon's search fires this on every change of its value. */
const SEARCH_INPUT_EVENT = 'cds-search-input';
/** Carbon's modal fires this once it has closed, whatever closed it. */
const MODAL_CLOSED_EVENT = 'cds-modal-closed';

/** How long the query has to stay unchanged before it is searched, as Rspress waits. */
const DEBOUNCE_MS = 150;

/**
 * Rspress measures highlights in bytes, counting any character above U+00FF as three.
 * This turns a highlight into the matching part of the text, as Rspress's own panel does.
 */
const sliceByBytes = (text: string, start: number, length: number): string => {
  let bytes = 0;
  let result = '';
  for (const char of text.slice(start)) {
    bytes += (char.codePointAt(0) ?? 0) > 0xff ? 3 : 1;
    if (bytes > length) {
      break;
    }
    result += char;
  }
  return result;
};

const Highlighted = ({
  text,
  highlights
}: {
  text: string;
  highlights: HighlightInfo[];
}): ReactNode => {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const { start, length } of highlights) {
    const match = sliceByBytes(text, start, length);
    parts.push(text.slice(last, start), <mark key={start}>{match}</mark>);
    last = start + match.length;
  }
  parts.push(text.slice(last));
  return parts;
};

/** The line an item shows: the heading it matched, or the sentence that holds the match. */
const ItemText = ({ item }: { item: DefaultMatchResultItem }): ReactNode =>
  item.type === 'content' ? (
    <Highlighted text={item.statement} highlights={item.highlightInfoList} />
  ) : (
    <Highlighted text={item.header} highlights={item.highlightInfoList} />
  );

/** Matches of one search group, with one contained list for each page. */
const DefaultResults = ({ result }: { result: DefaultMatchResult }): ReactNode => {
  const pages: Map<string, DefaultMatchResultItem[]> = new Map();
  for (const item of result.result) {
    const items = pages.get(item.title) ?? [];
    items.push(item);
    pages.set(item.title, items);
  }
  return [...pages].map(([title, items]) => (
    <cds-contained-list key={title} label={title}>
      {items.map(item => (
        <cds-contained-list-item key={`${item.link}-${item.type}`}>
          <a href={toHref(item.link)}>
            <ItemText item={item} />
          </a>
        </cds-contained-list-item>
      ))}
    </cds-contained-list>
  ));
};

/** Rspress's `RenderType` is a const enum, which an isolated module cannot read. */
const isDefaultResult = (group: MatchResult[number]): group is DefaultMatchResult =>
  (group.renderType as string) === 'default';

/**
 * Runs the search and lists what it finds. It is mounted only once the modal has been
 * opened, because the search index is downloaded as soon as it mounts.
 */
const SearchResults = ({ query }: { query: string }): ReactNode => {
  const t = useI18n();
  const hooks = useSearchHooks();
  const { initialized, search } = useFullTextSearch();
  const [result, setResult] = useState<MatchResult>();
  // `search` is a new function on every render, and the hooks object may be too, so the
  // effect reads them from refs and runs only when the query or readiness changes.
  const searchReference = useRef(search);
  searchReference.current = search;
  const hooksReference = useRef(hooks);
  hooksReference.current = hooks;

  useEffect(() => {
    if (!initialized || !query) {
      setResult(undefined);
      return;
    }
    let current = true;
    const timer = setTimeout(() => {
      void (async () => {
        const searchHooks = hooksReference.current;
        const transformed = (await searchHooks.beforeSearch?.(query)) ?? query;
        const matches: MatchResult = [...(await searchReference.current(transformed))];
        const extra = await searchHooks.onSearch?.(
          transformed,
          matches.filter(group => isDefaultResult(group))
        );
        const extraGroups = extra ?? [];
        for (const group of extraGroups) {
          matches.push({ renderType: 'custom', ...group } as unknown as MatchResult[number]);
        }
        await searchHooks.afterSearch?.(transformed, matches);
        if (current) {
          setResult(matches);
        }
      })();
    }, DEBOUNCE_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [initialized, query]);

  if (!query) {
    return undefined;
  }
  if (!initialized || !result) {
    return <p>…</p>;
  }
  const groups = result.filter(group => !isDefaultResult(group) || group.result.length > 0);
  if (groups.length === 0) {
    return <p>{`${t('searchNoResultsText')} "${query}"`}</p>;
  }
  return groups.map(group =>
    isDefaultResult(group) ? (
      <DefaultResults key={group.group} result={group} />
    ) : (
      <section key={group.group}>{hooks.render?.(group.result)}</section>
    )
  );
};

/**
 * Rspress's search as Carbon's modal: `cds-search` for the query and a
 * `cds-contained-list` for each page that matches. Opening and closing, Escape and the
 * close button are Carbon's. Choosing a result closes the modal and goes to the page.
 */
export const SearchModal = ({
  open,
  onClose
}: {
  open: boolean;
  onClose: () => void;
}): ReactNode => {
  const t = useI18n();
  const lang = useLang();
  const modal = useRouterLinks<HTMLElement>();
  const [query, setQuery] = useState('');
  const [opened, setOpened] = useState(false);
  const closeReference = useRef(onClose);
  closeReference.current = onClose;

  useEffect(() => {
    if (open) {
      setOpened(true);
    }
  }, [open]);

  useEffect(() => {
    const root = modal.current;
    if (!root) {
      return;
    }
    const handleInput = (event: Event): void => {
      setQuery((event as CustomEvent<{ value: string }>).detail.value.trim());
    };
    const handleClosed = (): void => {
      closeReference.current();
    };
    const handleClick = (event: MouseEvent): void => {
      if (event.composedPath().some(node => node instanceof HTMLAnchorElement)) {
        closeReference.current();
      }
    };
    root.addEventListener(SEARCH_INPUT_EVENT, handleInput);
    root.addEventListener(MODAL_CLOSED_EVENT, handleClosed);
    root.addEventListener('click', handleClick);
    return () => {
      root.removeEventListener(SEARCH_INPUT_EVENT, handleInput);
      root.removeEventListener(MODAL_CLOSED_EVENT, handleClosed);
      root.removeEventListener('click', handleClick);
    };
  }, [modal]);

  return (
    <cds-modal
      ref={modal}
      open={open || undefined}
      size="md"
      aria-label={t('searchPlaceholderText')}
    >
      <cds-modal-header>
        <cds-modal-close-button />
        <cds-modal-heading>{t('searchPlaceholderText')}</cds-modal-heading>
      </cds-modal-header>
      <cds-modal-body>
        <cds-search
          data-modal-primary-focus=""
          size="lg"
          label-text={t('searchPlaceholderText')}
          placeholder={t('searchPlaceholderText')}
          close-button-label-text={t('searchPanelCancelText')}
        />
        {/* Keyed by language: the search index is loaded once per mount, for one language. */}
        {opened ? <SearchResults key={lang} query={query} /> : undefined}
      </cds-modal-body>
    </cds-modal>
  );
};
