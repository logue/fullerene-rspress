/**
 * Sorts the files of a GitHub release by platform. The file names are all there is to go
 * by, so this knows the names that the common release tools give (Tauri, electron-builder,
 * GoReleaser, cargo-dist, …).
 *
 * The plugin imports this file in Node.js, so it must not import Rspress's runtime.
 */

export const PLATFORMS = ['macos', 'windows', 'linux'] as const;
export type Platform = (typeof PLATFORMS)[number];
export type Arch = 'universal' | 'arm64' | 'x64' | 'x86' | 'arm';

/** What is known of the reader's computer. Browsers often don't tell the processor. */
export interface Device {
  platform?: Platform;
  arch?: Arch;
}

export interface Download {
  name: string;
  url: string;
  size: number;
  platform: Platform;
  arch?: Arch;
  /** File extension, such as `.dmg` or `.tar.gz`. */
  format: string;
}

export interface Release {
  tag: string;
  url: string;
  downloads: Download[];
}

/** What the plugin passes to the theme, as `import.meta.env.FULLERENE_RELEASE`. */
export interface ReleaseInfo {
  /** The GitHub repository, as `owner/name`. */
  repository: string;
  /** Only known in a build for a tag. */
  release?: Release;
}

/** Formats that belong to one platform, the one to prefer first. */
const FORMATS: Record<Platform, string[]> = {
  macos: ['.dmg', '.pkg'],
  windows: ['.exe', '.msi', '.msix', '.msixbundle', '.appx'],
  linux: ['.appimage', '.deb', '.rpm', '.flatpak', '.snap']
};

/** Formats for any platform, which the file name has to tell. */
const ARCHIVES = ['.zip', '.7z', '.tar.gz', '.tgz', '.tar.xz', '.tar.bz2', '.tar.zst'];

/** Archives for an app's own updater, not for people. */
const UPDATER = /\.(?:app|appimage|msi|nsis|exe)\.(?:zip|tar\.gz)$/;

// A word stands between separators, so that `darwin` isn't taken for `win`.
const word = (pattern: string): RegExp => new RegExp(`(?:^|[^a-z0-9])(?:${pattern})(?![a-z0-9])`);

const PLATFORM_NAMES: [Platform, RegExp][] = [
  ['macos', word('mac|macos|osx|darwin|apple')],
  ['windows', word('win|windows|win32|win64')],
  ['linux', word('linux|linux32|linux64')]
];

const ARCH_NAMES: [Arch, RegExp][] = [
  ['universal', word('universal|universal2')],
  ['arm64', word('arm64|aarch64|armv8')],
  ['x64', word('x64|x86[_-]64|amd64|win64|linux64')],
  ['arm', word('arm|armhf|armv6l?|armv7l?|armv7hf')],
  ['x86', word('x86|i[36]86|ia32|win32|linux32')]
];

const find = <T>(names: [T, RegExp][], name: string): T | undefined =>
  names.find(([, pattern]) => pattern.test(name))?.[0];

/** The platform, processor and format of a file, or `undefined` if it isn't a download. */
export const classify = (
  fileName: string
): Pick<Download, 'platform' | 'arch' | 'format'> | undefined => {
  const name = fileName.toLowerCase();
  if (UPDATER.test(name)) {
    return undefined;
  }
  const arch = find(ARCH_NAMES, name);
  for (const platform of PLATFORMS) {
    const format = FORMATS[platform].find(extension => name.endsWith(extension));
    if (format) {
      // Keeps the case of `.AppImage`.
      return { platform, arch, format: fileName.slice(-format.length) };
    }
  }
  const format = ARCHIVES.find(extension => name.endsWith(extension));
  const platform = format && find(PLATFORM_NAMES, name);
  return platform ? { platform, arch, format } : undefined;
};

const formatRank = ({ platform, format }: Download): number => {
  const rank = FORMATS[platform].indexOf(format.toLowerCase());
  return rank === -1 ? FORMATS[platform].length : rank;
};

const ARCH_ORDER: (Arch | undefined)[] = ['universal', 'x64', 'arm64', undefined, 'x86', 'arm'];

/** Puts the files in the order in which to list them. */
export const sortDownloads = (downloads: Download[]): Download[] => {
  const sorted = Array.from(downloads);
  sorted.sort(
    (a, b) =>
      formatRank(a) - formatRank(b) || ARCH_ORDER.indexOf(a.arch) - ARCH_ORDER.indexOf(b.arch)
  );
  return sorted;
};

/**
 * Processors whose files run on a computer, the best first. `undefined` is a file that
 * doesn't name one. Macs with Apple silicon and Windows on Arm also run x64 files.
 */
const runnable = ({ platform, arch }: Device): (Arch | undefined)[] => {
  if (platform === 'macos') {
    return arch === 'x64'
      ? ['universal', 'x64', undefined]
      : ['universal', 'arm64', undefined, 'x64'];
  }
  if (arch === 'arm64') {
    return platform === 'windows'
      ? ['arm64', 'universal', undefined, 'x64']
      : ['arm64', 'universal', undefined];
  }
  return ['x64', 'universal', undefined, 'x86'];
};

/** The file to offer first on a computer. */
export const recommend = (downloads: Download[], device: Device): Download | undefined => {
  const archs = runnable(device);
  const rank = (download: Download): number =>
    archs.indexOf(download.arch) * 100 + formatRank(download);
  let best: Download | undefined;
  for (const download of downloads) {
    if (
      download.platform === device.platform &&
      archs.includes(download.arch) &&
      (!best || rank(download) < rank(best))
    ) {
      best = download;
    }
  }
  return best;
};

type NavigatorUAData = {
  platform: string;
  getHighEntropyValues: (hints: string[]) => Promise<{ architecture?: string; bitness?: string }>;
};

/** The platform from the user agent. Phones and tablets have none of the three. */
export const platformOf = (userAgent: string, touchPoints = 0): Platform | undefined => {
  if (/android|iphone|ipad|ipod|cros/i.test(userAgent)) {
    return undefined;
  }
  if (/macintosh|mac os x/i.test(userAgent)) {
    // An iPad asks for desktop sites as a Mac, but no Mac has a touch screen.
    return touchPoints > 1 ? undefined : 'macos';
  }
  if (/windows/i.test(userAgent)) {
    return 'windows';
  }
  return /linux|x11/i.test(userAgent) ? 'linux' : undefined;
};

/** Finds out the reader's platform, and the processor where the browser tells it. */
export const detectDevice = async (): Promise<Device> => {
  const { userAgent, maxTouchPoints } = navigator;
  const platform = platformOf(userAgent, maxTouchPoints);
  const { userAgentData } = navigator as Navigator & { userAgentData?: NavigatorUAData };
  try {
    const hints = await userAgentData?.getHighEntropyValues(['architecture', 'bitness']);
    if (hints?.architecture === 'arm') {
      return { platform, arch: 'arm64' };
    }
    if (hints?.architecture === 'x86') {
      return { platform, arch: hints.bitness === '32' ? 'x86' : 'x64' };
    }
  } catch {
    // The browser keeps it to itself.
  }
  // Firefox on Linux names the processor in its user agent.
  return { platform, arch: /aarch64|arm64/i.test(userAgent) ? 'arm64' : undefined };
};
