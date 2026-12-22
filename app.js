// Screenshot gallery: Previous/Next buttons and a spoken position.
const gallery = document.querySelector('.gallery');
const track = gallery.querySelector('.track');
const slides = [...track.children];
const status = gallery.querySelector('[role=status]');

const nearest = () => {
  const left = track.getBoundingClientRect().left;
  let best = 0;
  slides.forEach((s, i) => {
    if (Math.abs(s.getBoundingClientRect().left - left) <
        Math.abs(slides[best].getBoundingClientRect().left - left)) best = i;
  });
  return best;
};

let target = null; // slide a button click is scrolling to, so quick clicks add up
for (const b of gallery.querySelectorAll('[data-direction]')) {
  b.addEventListener('click', () => {
    const from = target ?? nearest();
    target = Math.min(slides.length - 1, Math.max(0, from + Number(b.dataset.direction)));
    track.scrollBy({
      left: slides[target].getBoundingClientRect().left - track.getBoundingClientRect().left,
    });
  });
}

let spoken = 0;
const settled = () => {
  target = null;
  const i = nearest();
  if (i !== spoken) status.textContent = `Screenshot ${i + 1} of ${slides.length}`;
  spoken = i;
};
if ('onscrollend' in window) {
  track.addEventListener('scrollend', settled);
} else {
  let timer;
  track.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(settled, 150);
  });
}

// Releases: replace the built-in list with GitHub's, when GitHub answers.
const repo = document.documentElement.dataset.repo;
const mb = (bytes) => `${Math.round(bytes / 1e6)} MB`;

async function loadReleases() {
  const res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=30`, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) return;
  const found = (await res.json())
    .filter((r) => !r.draft && !r.prerelease)
    .map((r) => ({ r, apk: r.assets.find((a) => a.name.endsWith('.apk')) }))
    .filter((x) => x.apk);
  if (!found.length) return;

  const template = document.querySelector('#release-template');
  const cards = found.map(({ r, apk }, i) => {
    const card = template.content.cloneNode(true);
    const body = r.body ?? '';
    const sha = apk.digest?.replace(/^sha256:/, '') ?? body.match(/\b[0-9a-f]{64}\b/i)?.[0];
    const date = new Date(r.published_at).toLocaleDateString(undefined, {
      day: 'numeric', month: 'short', year: 'numeric',
    });
    card.querySelector('[data-name]').textContent = r.name || r.tag_name;
    if (i > 0) card.querySelector('[data-latest-tag]').remove();
    card.querySelector('[data-meta]').textContent = `${date} · ${mb(apk.size)}`;
    card.querySelector('[data-notes]').textContent =
      body.split('\n').filter((l) => !/sha-?256/i.test(l)).join('\n').trim();
    const link = card.querySelector('[data-apk]');
    link.href = apk.browser_download_url;
    link.textContent = 'Download APK';
    if (sha) card.querySelector('[data-sha]').textContent = sha;
    else card.querySelector('[data-sha-line]').remove();
    return card;
  });
  document.querySelector('#releases').replaceChildren(...cards);

  const { r, apk } = found[0];
  for (const a of document.querySelectorAll('[data-latest]')) a.href = apk.browser_download_url;
  const version = r.tag_name.replace(/^v/, '');
  for (const p of document.querySelectorAll('[data-latest-info]')) {
    p.textContent = `Version ${version} · ${mb(apk.size)} · Android 7.0 or newer · Free, no ads`;
  }
}
loadReleases().catch(() => {}); // offline or rate-limited: the built-in list stays
