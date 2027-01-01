import { afterEach, describe, expect, it, rs } from 'rstack/test';

import { renderToStaticMarkup } from 'react-dom/server';

import type { ReleaseInfo } from '@/theme/release';

import { ReleaseDownload } from '@/theme/ReleaseDownload';

// The real module needs Rspress's build-time virtual modules.
rs.mock('@rspress/core/runtime', () => ({ useLang: () => 'ja' }));

let info: ReleaseInfo | undefined;
rs.mock('@/theme/releaseInfo', () => ({ getReleaseInfo: () => info }));

describe('ReleaseDownload', () => {
  afterEach(() => {
    info = undefined;
  });

  it('leads to the latest release after a build that is not for a tag', () => {
    info = { repository: 'o/app' };
    const html = renderToStaticMarkup(<ReleaseDownload />);
    expect(html).toContain('href="https://github.com/o/app/releases/latest">ダウンロード');
    expect(html).toContain('<p>app</p><p>最新リリース</p>');
    expect(html).not.toContain('cds-accordion');
  });

  it('has every file in the prebuilt HTML after a build for a tag', () => {
    info = {
      repository: 'o/app',
      release: {
        tag: 'v1',
        url: 'https://github.com/o/app/releases/tag/v1',
        downloads: [
          {
            name: 'a.dmg',
            url: 'https://x/a.dmg',
            size: 24_890_673,
            platform: 'macos',
            format: '.dmg'
          }
        ]
      }
    };
    const html = renderToStaticMarkup(<ReleaseDownload />);
    expect(html).toContain('<p>app</p><p>v1</p>');
    expect(html).toContain(
      '<a href="https://x/a.dmg" title="a.dmg">.dmg</a> <small>24.9 MB</small>'
    );
  });

  it('asks for the option when it is missing', () => {
    expect(() => renderToStaticMarkup(<ReleaseDownload />)).toThrow('pluginFullerene({ release');
  });
});
