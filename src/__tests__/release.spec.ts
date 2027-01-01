import { describe, expect, it } from 'rstack/test';

import { classify, platformOf, recommend, sortDownloads } from '@/theme/release';

const release = (...names: string[]) =>
  sortDownloads(
    names.flatMap(name => {
      const kind = classify(name);
      return kind ? [{ name, size: 1, url: `https://x/${name}`, ...kind }] : [];
    })
  );

describe('classify', () => {
  it('reads the platform, processor and format from the file name', () => {
    const kinds = (name: string) => {
      const kind = classify(name);
      return kind && [kind.platform, kind.arch, kind.format];
    };
    expect(kinds('app_3.5.0_universal.dmg')).toEqual(['macos', 'universal', '.dmg']);
    expect(kinds('app_3.5.0_x64_en-US.msi')).toEqual(['windows', 'x64', '.msi']);
    expect(kinds('app-3.5.0-1.x86_64.rpm')).toEqual(['linux', 'x64', '.rpm']);
    expect(kinds('app_3.5.0_arm64.deb')).toEqual(['linux', 'arm64', '.deb']);
    expect(kinds('App-1.0.0.AppImage')).toEqual(['linux', undefined, '.AppImage']);
    expect(kinds('app-aarch64-apple-darwin.tar.gz')).toEqual(['macos', 'arm64', '.tar.gz']);
    expect(kinds('app-i686-pc-windows-msvc.zip')).toEqual(['windows', 'x86', '.zip']);
    expect(kinds('app_linux_amd64.tar.gz')).toEqual(['linux', 'x64', '.tar.gz']);
    expect(kinds('app-win32-x64.zip')).toEqual(['windows', 'x64', '.zip']);
  });

  it('leaves out what is not for people to download', () => {
    for (const name of [
      'latest.json',
      'app.dmg.sig',
      'app.exe.blockmap',
      'SHA256SUMS',
      'source.zip',
      'app_macos.app.tar.gz',
      'app_amd64.AppImage.tar.gz'
    ]) {
      expect(classify(name), name).toBeUndefined();
    }
  });
});

describe('sortDownloads', () => {
  it('lists the files by format, then by processor', () => {
    const names = ['a_arm64.rpm', 'a_arm64.deb', 'a_amd64.rpm', 'latest.json', 'a_amd64.deb'];
    expect(release(...names).map(({ name }) => name)).toEqual([
      'a_amd64.deb',
      'a_arm64.deb',
      'a_amd64.rpm',
      'a_arm64.rpm'
    ]);
  });
});

describe('recommend', () => {
  const pick = (names: string[], ...[platform, arch]: Parameters<typeof device>) =>
    recommend(release(...names), device(platform, arch))?.name;
  const device = (platform?: 'macos' | 'windows' | 'linux', arch?: 'arm64' | 'x64') => ({
    platform,
    arch
  });

  it('prefers a universal Mac app, then the processor, then Apple silicon', () => {
    expect(pick(['a_x64.dmg', 'a_universal.dmg'], 'macos', 'x64')).toBe('a_universal.dmg');
    expect(pick(['a_arm64.dmg', 'a_x64.dmg'], 'macos', 'x64')).toBe('a_x64.dmg');
    expect(pick(['a_x64.dmg', 'a_arm64.dmg'], 'macos')).toBe('a_arm64.dmg');
  });

  it('takes x64 when the processor is unknown, and the best format', () => {
    const linux = ['a_arm64.deb', 'a_x86_64.rpm', 'a_amd64.deb'];
    expect(pick(linux, 'linux')).toBe('a_amd64.deb');
    expect(pick(linux, 'linux', 'arm64')).toBe('a_arm64.deb');
    expect(pick([...linux, 'a_amd64.AppImage'], 'linux')).toBe('a_amd64.AppImage');
  });

  it('offers nothing that would not run', () => {
    expect(pick(['a_arm64.deb'], 'linux', 'x64')).toBeUndefined();
    expect(pick(['a_arm64.dmg'], 'macos', 'x64')).toBeUndefined();
    expect(pick(['a_x64.msi'], 'windows', 'arm64')).toBe('a_x64.msi');
    expect(pick(['a.dmg'])).toBeUndefined();
  });
});

describe('platformOf', () => {
  it('knows the three platforms, and no phones or tablets', () => {
    const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)';
    expect(platformOf(mac)).toBe('macos');
    expect(platformOf(mac, 5)).toBeUndefined();
    expect(platformOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows');
    expect(platformOf('Mozilla/5.0 (X11; Linux x86_64)')).toBe('linux');
    expect(platformOf('Mozilla/5.0 (Linux; Android 15)')).toBeUndefined();
    expect(platformOf('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)')).toBeUndefined();
    expect(platformOf('Mozilla/5.0 (X11; CrOS x86_64 1)')).toBeUndefined();
  });
});
