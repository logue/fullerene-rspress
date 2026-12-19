import '@carbon/web-components/es/components/toggle/toggle.js';
import '@carbon/web-components/es/components/ui-shell/header.js';
import '@carbon/web-components/es/components/ui-shell/header-global-action.js';
import '@carbon/web-components/es/components/ui-shell/header-name.js';
import '@/styles/index.scss';
import './index.scss';

/** Carbon tokens shown on the token sheet. */
const TOKENS: readonly string[] = [
  'background',
  'layer-01',
  'layer-02',
  'border-subtle-01',
  'border-strong-01',
  'text-primary',
  'text-secondary',
  'link-primary',
  'interactive',
  'support-success',
  'support-info',
  'support-warning',
  'support-error',
  'status-purple'
];

/** Message sent by the docs site (`DemoIframe`) to switch the theme. */
interface SetThemeMessage {
  type: 'set-theme';
  dark: boolean;
}

const isSetThemeMessage = (data: unknown): data is SetThemeMessage =>
  typeof data === 'object' &&
  data !== null &&
  (data as Partial<SetThemeMessage>).type === 'set-theme' &&
  typeof (data as Partial<SetThemeMessage>).dark === 'boolean';

const list = document.querySelector<HTMLUListElement>('#tokens');

if (list) {
  for (const token of TOKENS) {
    const item = document.createElement('li');
    const swatch = document.createElement('span');
    swatch.className = 'swatch';
    swatch.style.background = `var(--cds-${token})`;
    const label = document.createElement('code');
    label.textContent = `--cds-${token}`;
    item.append(swatch, label);
    list.append(item);
  }
}

/** True when the docs site shows the demo in its iframe (see `src-docs/components/DemoIframe.tsx`). */
const embedded = globalThis.self !== globalThis.top;

const toggle = document.querySelector<HTMLElement & { toggled: boolean }>('#theme-toggle');

/** Switches the theme tokens: the theme's dark tokens follow the `rp-dark` class. */
const setDark = (dark: boolean): void => {
  document.documentElement.classList.toggle('rp-dark', dark);
  if (toggle) {
    toggle.toggled = dark;
  }
};

if (embedded) {
  // The docs page owns dark mode: follow its `set-theme` messages only.
  globalThis.addEventListener('message', (event: MessageEvent<unknown>) => {
    if (event.origin !== globalThis.location.origin || !isSetThemeMessage(event.data)) {
      return;
    }
    setDark(event.data.dark);
  });

  // Report the content height so the docs page can size the iframe.
  const postHeight = (): void => {
    globalThis.parent.postMessage(
      { type: 'resize-iframe', height: String(document.documentElement.scrollHeight) },
      globalThis.location.origin
    );
  };
  new ResizeObserver(postHeight).observe(document.body);
} else {
  // On its own, the demo follows the system setting until the header switch is used.
  const media = globalThis.matchMedia('(prefers-color-scheme: dark)');
  setDark(media.matches);
  media.addEventListener('change', event => {
    setDark(event.matches);
  });
  toggle?.addEventListener('cds-toggle-changed', () => {
    setDark(toggle.toggled);
  });
}
