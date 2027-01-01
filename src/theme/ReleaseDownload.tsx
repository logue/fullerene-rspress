import DownloadIcon from '@carbon/icons/es/download/20.js';
import ApplePictogram from '@carbon/pictograms/es/apple/index.js';
import DownloadPictogram from '@carbon/pictograms/es/download--01/index.js';
import LinuxPictogram from '@carbon/pictograms/es/linux/index.js';
import WindowsPictogram from '@carbon/pictograms/es/windows/index.js';
import { useLang } from '@rspress/core/runtime';
import { type ReactElement, useEffect, useState } from 'react';

import { CarbonIcon } from './CarbonIcon';
import {
  detectDevice,
  type Device,
  type Download,
  type Platform,
  PLATFORMS,
  recommend
} from './release';
import { getReleaseInfo } from './releaseInfo';
import { useThemeText } from './useThemeText';

const PLATFORM_LABELS: Record<Platform, string> = {
  macos: 'macOS',
  windows: 'Windows',
  linux: 'Linux'
};

const PICTOGRAMS = {
  macos: ApplePictogram,
  windows: WindowsPictogram,
  linux: LinuxPictogram
};

const formatSize = (bytes: number, lang: string): string => {
  const [value, unit] = bytes < 1e6 ? [bytes / 1e3, 'kilobyte'] : [bytes / 1e6, 'megabyte'];
  return new Intl.NumberFormat(lang, {
    style: 'unit',
    unit,
    maximumFractionDigits: 1
  }).format(value);
};

const archLabel = ({ platform, arch }: Download, universal: string): string | undefined => {
  switch (arch) {
    case 'universal':
      return universal;
    case 'arm64':
      return platform === 'macos' ? 'Apple silicon' : 'Arm64';
    case 'x64':
      return platform === 'macos' ? 'Intel' : 'x64';
    case 'arm':
      return 'Arm';
    default:
      return arch;
  }
};

/** What tells a file from the others of its platform: `x64 · .msi`. */
const describe = (download: Download, universal: string): string =>
  [archLabel(download, universal), download.format].filter(Boolean).join(' · ');

const PlatformDownloads = ({
  platform,
  downloads
}: {
  platform: Platform;
  downloads: Download[];
}): ReactElement => {
  const lang = useLang();
  const { universal } = useThemeText();
  const labels = downloads.map(download => describe(download, universal));
  return (
    <div>
      <CarbonIcon icon={PICTOGRAMS[platform]} />
      <p>{PLATFORM_LABELS[platform]}</p>
      <ul>
        {downloads.map((download, index) => {
          const label = labels[index];
          // An installer and a portable version can look the same but for their names.
          const unique = labels.filter(other => other === label).length === 1;
          return (
            <li key={download.name}>
              <a href={download.url} title={download.name}>
                {unique ? label : download.name}
              </a>{' '}
              <small>{formatSize(download.size, lang)}</small>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/**
 * Download buttons for the files of a GitHub release. The button has the file for the
 * reader's platform, and an accordion has the others.
 *
 * The plugin reads the release in a build for a tag (see `loadRelease`), and the page holds
 * the result, so readers' browsers don't ask GitHub. After any other build, the button leads
 * to the page of the latest release.
 *
 * Carbon keeps brand colors out of its interface, so the platforms have its pictograms in
 * the text color.
 */
export const ReleaseDownload = (): ReactElement => {
  const text = useThemeText();
  const lang = useLang();
  const [device, setDevice] = useState<Device>();

  useEffect(() => {
    void detectDevice().then(setDevice);
  }, []);

  const info = getReleaseInfo();
  if (!info) {
    throw new Error(
      "ReleaseDownload needs the repository: pluginFullerene({ release: 'owner/name' })"
    );
  }
  const { repository, release } = info;
  const page = release?.url ?? `https://github.com/${repository}/releases/latest`;
  const downloads = release?.downloads ?? [];

  // Markdown output for llms.txt: every file, by name.
  if (import.meta.env.SSG_MD) {
    return (
      <>
        <p>
          <a href={page}>{[text.download, release?.tag].filter(Boolean).join(' ')}</a>
        </p>
        <ul>
          {downloads.map(({ name, url, platform }) => (
            <li key={name}>
              {PLATFORM_LABELS[platform]}: <a href={url}>{name}</a>
            </li>
          ))}
        </ul>
      </>
    );
  }

  const primary = device && recommend(downloads, device);
  const others = downloads.filter(download => download !== primary);

  return (
    <cds-tile data-release-download="">
      <header>
        <CarbonIcon icon={primary ? PICTOGRAMS[primary.platform] : DownloadPictogram} />
        <div>
          <p>{primary ? PLATFORM_LABELS[primary.platform] : repository.split('/').pop()}</p>
          <p>
            {[
              release?.tag,
              primary && describe(primary, text.universal),
              primary && formatSize(primary.size, lang)
            ]
              .filter(Boolean)
              .join(' · ') || text.latestRelease}
          </p>
        </div>
        <cds-button kind="primary" size="lg" href={primary?.url ?? page}>
          {primary
            ? text.downloadFor.replace('{{platform}}', () => PLATFORM_LABELS[primary.platform])
            : text.download}
          <CarbonIcon icon={DownloadIcon} slot="icon" />
        </cds-button>
      </header>
      {others.length > 0 && (
        <cds-accordion>
          {/* With nothing for the reader's platform, the list is all there is. */}
          <cds-accordion-item open={device && !primary ? true : undefined}>
            <span slot="title">{primary ? text.otherDownloads : text.allDownloads}</span>
            <div data-platforms="">
              {PLATFORMS.map(platform => {
                const downloads = others.filter(download => download.platform === platform);
                return downloads.length > 0 ? (
                  <PlatformDownloads key={platform} platform={platform} downloads={downloads} />
                ) : undefined;
              })}
            </div>
            <a href={page}>{text.releaseNotes}</a>
          </cds-accordion-item>
        </cds-accordion>
      )}
    </cds-tile>
  );
};
