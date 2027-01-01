import { afterEach, beforeEach, describe, expect, it, rs } from 'rstack/test';

import { loadRelease } from '@/githubRelease';
import { pluginFullerene } from '@/index';

const TAG_BUILD = {
  GITHUB_REF_TYPE: 'tag',
  GITHUB_REF_NAME: 'v1.0.0',
  GITHUB_REPOSITORY: 'o/app'
};

const request = rs.fn();

beforeEach(() => {
  request.mockReset();
  request.mockResolvedValue({
    ok: true,
    json: () =>
      Promise.resolve({
        tag_name: 'v1.0.0',
        html_url: 'https://github.com/o/app/releases/tag/v1.0.0',
        assets: [
          { name: 'app.dmg', size: 1, browser_download_url: 'https://x/app.dmg' },
          { name: 'app.dmg.sig', size: 1, browser_download_url: 'https://x/app.dmg.sig' }
        ]
      })
  });
  rs.stubGlobal('fetch', request);
});

afterEach(() => {
  rs.unstubAllGlobals();
  rs.unstubAllEnvs();
});

describe('loadRelease', () => {
  it('does not ask GitHub unless the build is for a tag', async () => {
    const branch = { ...TAG_BUILD, GITHUB_REF_TYPE: 'branch', GITHUB_REF_NAME: 'main' };
    expect(await loadRelease('o/app', {})).toEqual({ repository: 'o/app' });
    expect(await loadRelease('o/app', branch)).toEqual({ repository: 'o/app' });
    expect(request).not.toHaveBeenCalled();
  });

  it('reads the release of the tag', async () => {
    const info = await loadRelease('o/app', { ...TAG_BUILD, GITHUB_TOKEN: 'secret' });
    expect(info.release?.tag).toBe('v1.0.0');
    expect(info.release?.downloads.map(({ name }) => name)).toEqual(['app.dmg']);
    expect(JSON.stringify(info)).not.toContain('secret');
    expect(request.mock.calls).toEqual([
      [
        'https://api.github.com/repos/o/app/releases/tags/v1.0.0',
        { headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer secret' } }
      ]
    ]);
  });

  it('reads the latest release of another repository', async () => {
    await loadRelease('o/other', TAG_BUILD);
    expect(request.mock.calls[0]?.[0]).toBe('https://api.github.com/repos/o/other/releases/latest');
  });

  it('fails the build when the release is not there', async () => {
    request.mockResolvedValue({ ok: false, status: 404 });
    await expect(loadRelease('o/app', TAG_BUILD)).rejects.toThrow('404 for the release v1.0.0');
  });
});

describe('the release option', () => {
  const definitions = async (release?: string) => {
    const config = await pluginFullerene({ release }).config?.(
      { builderConfig: { source: { define: { A: '1' } } } },
      {} as never,
      true
    );
    return config?.builderConfig?.source?.define;
  };

  it('passes the release to the theme, and keeps the definitions of the site', async () => {
    rs.stubEnv('GITHUB_REF_TYPE', 'branch');
    expect(await definitions('o/app')).toEqual({
      A: '1',
      'import.meta.env.FULLERENE_RELEASE': '({"repository":"o/app"})'
    });
  });

  it('changes nothing without it', async () => {
    expect(await definitions()).toEqual({ A: '1' });
  });
});
