// The GitHub repo whose Releases hold the APKs. Change this line if the repo moves.
export const REPO = 'sonalsai/Xpenflo-site';

// Shown until GitHub answers, or if it can't be reached.
export const fallback = [{
  version: '1.1.3',
  date: '2027-01-02T13:48:05Z',
  size: 59_477_221,
  notes: 'Pay credit card bills, and a calmer Add page.',
  url: `https://github.com/${REPO}/releases/download/v1.1.3/Xpenflo-1.1.3.apk`,
  sha: '26142fbfb665cad86b70e9af46af718c39ad2fddc5080f31c744b43dc463f5df',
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

/** Release notes as lines; the ones that start with "- " are list items. */
export const noteLines = (notes) =>
  notes.split('\n').map((l) => l.trim()).filter(Boolean)
    .map((l) => ({ item: l.startsWith('- '), text: l.replace(/^- /, '') }));

export const mb = (bytes) => `${Math.round(bytes / 1e6)} MB`;
