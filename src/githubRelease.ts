import { classify, type Release, type ReleaseInfo, sortDownloads } from './theme/release';

/** The fields used from GitHub's REST API. */
interface ReleaseResponse {
  tag_name: string;
  html_url: string;
  assets: { name: string; size: number; browser_download_url: string }[];
}

type Environment = Partial<Record<string, string>>;

const toRelease = ({ tag_name, html_url, assets }: ReleaseResponse): Release => ({
  tag: tag_name,
  url: html_url,
  downloads: sortDownloads(
    assets.flatMap(({ name, size, browser_download_url }) => {
      const kind = classify(name);
      return kind ? [{ name, size, url: browser_download_url, ...kind }] : [];
    })
  )
});

/**
 * What `ReleaseDownload` shows. Only a build for a tag in GitHub Actions asks GitHub: other
 * builds, and readers' browsers, never do. Without the files, the component links to the
 * latest release's page.
 *
 * The build fails if the release isn't there. It would otherwise deploy a page without the
 * files, and nothing would build it again until the next tag.
 */
export const loadRelease = async (
  repository: string,
  environment: Environment = process.env
): Promise<ReleaseInfo> => {
  const { GITHUB_REF_TYPE, GITHUB_REF_NAME, GITHUB_REPOSITORY, GITHUB_TOKEN } = environment;
  if (GITHUB_REF_TYPE !== 'tag' || !GITHUB_REF_NAME) {
    return { repository };
  }
  // The tag belongs to the repository that is built. A site in a repository of its own gets
  // the app's latest release.
  const isOwn = repository.toLowerCase() === GITHUB_REPOSITORY?.toLowerCase();
  const path = isOwn ? `tags/${encodeURIComponent(GITHUB_REF_NAME)}` : 'latest';
  const response = await fetch(`https://api.github.com/repos/${repository}/releases/${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      ...(GITHUB_TOKEN ? { Authorization: `Bearer ${GITHUB_TOKEN}` } : {})
    }
  });
  if (!response.ok) {
    throw new Error(
      `[@c60/rspress] GitHub answered ${String(response.status)} for the release ` +
        `${isOwn ? GITHUB_REF_NAME : 'latest'} of ${repository}. ` +
        'Build the site after the release is published with all its files.'
    );
  }
  return { repository, release: toRelease((await response.json()) as ReleaseResponse) };
};
