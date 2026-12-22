// The GitHub repo whose Releases hold the APKs. Change this line if the repo moves.
export const REPO = 'sonalsai/Xpenflo-site';

// Shown until GitHub answers, or if it can't be reached.
export const fallback = [{
  version: '1.0.1',
  date: '2026-12-22T09:21:41Z',
  size: 58_437_193,
  notes: 'Fixes and better privacy.',
  url: `https://github.com/${REPO}/releases/download/v1.0.1/Xpenflo-1.0.1.apk`,
  sha: '4ef52616a41fee04ee85bb2b5b3533a06440444d59fe4bbc0ba73f1351701f06',
}];

/** GitHub's list of releases → the APK releases the page shows, in the same order. */
export function parseReleases(list) {
  return list.flatMap((r) => {
    const apk = r.assets.find((a) => a.name.endsWith('.apk'));
    if (r.draft || r.prerelease || !apk) return [];
    const body = r.body ?? '';
    return [{
      version: r.tag_name.replace(/^v/, ''),
      date: r.published_at,
      size: apk.size,
      notes: body.split('\n').filter((l) => !/sha-?256/i.test(l)).join('\n').trim(),
      url: apk.browser_download_url,
      sha: apk.digest?.replace(/^sha256:/, '') ?? body.match(/\b[0-9a-f]{64}\b/i)?.[0],
    }];
  });
}

export async function fetchReleases(signal) {
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, {
    headers: { Accept: 'application/vnd.github+json' },
    signal,
  });
  return res.ok ? parseReleases(await res.json()) : [];
}

export const mb = (bytes) => `${Math.round(bytes / 1e6)} MB`;
