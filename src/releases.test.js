import { test } from 'node:test';
import assert from 'node:assert/strict';
import { noteLines, parseReleases } from './releases.js';

const sha = 'ab'.repeat(32);
const release = (over = {}) => ({
  name: 'Xpenflo 1.1.0',
  tag_name: 'v1.1.0',
  draft: false,
  prerelease: false,
  published_at: '2027-01-10T08:00:00Z',
  body: 'Faster insights.',
  assets: [{ name: 'Xpenflo-1.1.0.apk', size: 60_000_000, browser_download_url: 'https://x/a.apk', digest: `sha256:${sha}` }],
  ...over,
});

test('turns a GitHub release into what the page shows', () => {
  assert.deepEqual(parseReleases([release()]), [{
    version: '1.1.0',
    date: '2027-01-10T08:00:00Z',
    size: 60_000_000,
    notes: 'Faster insights.',
    url: 'https://x/a.apk',
    sha,
  }]);
});

test('skips drafts, pre-releases and releases without an APK', () => {
  const kept = parseReleases([
    release({ draft: true }),
    release({ prerelease: true }),
    release({ assets: [{ name: 'notes.txt', size: 1, browser_download_url: 'u' }] }),
    release({ tag_name: 'v1.0.0' }),
  ]);
  assert.deepEqual(kept.map((r) => r.version), ['1.0.0']);
});

test('reads the SHA-256 from the notes when GitHub has none, and hides that line', () => {
  const [r] = parseReleases([release({
    body: `Fixes.\n\nSHA-256: ${sha}`,
    assets: [{ name: 'Xpenflo-1.1.0.apk', size: 1, browser_download_url: 'u' }],
  })]);
  assert.equal(r.sha, sha);
  assert.equal(r.notes, 'Fixes.');
});

test('splits notes into list items and sentences', () => {
  assert.deepEqual(noteLines('New look.\r\n- Groups\n\n- Split-it - shared\nAndroid 7.0'), [
    { item: false, text: 'New look.' },
    { item: true, text: 'Groups' },
    { item: true, text: 'Split-it - shared' },
    { item: false, text: 'Android 7.0' },
  ]);
});
