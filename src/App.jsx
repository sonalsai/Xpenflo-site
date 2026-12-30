import { useEffect, useRef, useState } from 'react';
import Gallery, { daily } from './Gallery.jsx';
import { REPO, fallback, fetchReleases, mb } from './releases.js';

const features = [
  ['Every day at a glance', "Today's income, expenses and transfers with your running balance. Switch to weekly, monthly or yearly views."],
  ['Bank, card and cash', "Move money between accounts, and see how much of each card's limit is left, even when two share one. Your total takes off what you owe on cards."],
  ['Money you lend', "Note who you lent to and what they've paid back. See what each person still owes, without it counting as spending."],
  ['Insights and PDF reports', 'Spending by day and by category, compared with the period before. Export a PDF to save or share.'],
  ['Backup and restore', 'Save a backup file wherever you like, such as Google Drive, and restore it on a new phone.'],
  ['Quick, and easy to fix', 'Searchable categories, one-tap dates, and Undo when you delete something by mistake. Light and dark themes.'],
];

const day = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export default function App() {
  const [releases, setReleases] = useState(fallback);
  // A link like site/#install: the browser looked for the section before React drew it.
  // Jump again when the release list changes length above it, unless the visitor scrolled away.
  const jumpedTo = useRef(null);
  useEffect(() => {
    const section = location.hash && document.getElementById(location.hash.slice(1));
    if (!section || (jumpedTo.current !== null && Math.abs(scrollY - jumpedTo.current) > 2)) return;
    section.scrollIntoView({ behavior: 'instant' }); // not smooth: scrollY must be final here
    jumpedTo.current = scrollY;
  }, [releases]);
  useEffect(() => {
    const ctrl = new AbortController();
    fetchReleases(ctrl.signal)
      .then((list) => list.length && setReleases(list))
      .catch(() => {}); // offline or rate-limited: the built-in list stays
    return () => ctrl.abort();
  }, []);
  const latest = releases[0];

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>

      <header className="top">
        <div className="wrap top-row">
          <a className="brand" href="#main"><img src="icon.svg" alt="" width="32" height="32" /> Xpenflo</a>
          <nav aria-label="Sections">
            <a href="#features">Features</a>
            <a href="#screens">Screens</a>
            <a href="#download">Download</a>
            <a href="#privacy">Privacy</a>
          </nav>
        </div>
      </header>

      <main id="main">
        <section className="wrap hero">
          <div className="hero-text">
            <h1>Know where <span className="accent">your money goes</span></h1>
            <p className="lede">
              Xpenflo is a simple expense tracker for Android. Add what you spend and earn in a few taps,
              see your balance every day, and keep your bank accounts, cards and cash in one place.
              Everything stays on your phone.
            </p>
            <p className="cta">
              <a className="button" href={latest.url}>Download for Android</a>
              <a className="link" href="#install">How to install</a>
            </p>
            <p className="small">
              Version {latest.version} · {mb(latest.size)} · Android 7.0 or newer · Free, no ads
            </p>
          </div>
          <div className="phone-wrap">
            <img
              className="phone" src={daily} width="560" height="1164" fetchPriority="high"
              alt="Xpenflo's daily view: today's expenses with categories and accounts, and the balance at the top"
            />
          </div>
        </section>

        <section id="features" className="wrap">
          <h2>What it does</h2>
          <div className="cards">
            {features.map(([title, text]) => (
              <article className="card" key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <Gallery />

        <section id="download" className="wrap">
          <h2>Download</h2>
          <p>
            Each release is an APK file you install yourself. The SHA-256 lets you check that the file you
            downloaded is the one published here.
          </p>
          <div className="releases">
            {releases.map((r, i) => (
              <article className="release" key={r.version}>
                <h3>Version {r.version} {i === 0 && <span className="tag">Latest</span>}</h3>
                <p className="small">{day(r.date)} · {mb(r.size)}</p>
                {r.notes && <p className="notes">{r.notes}</p>}
                <p><a className="button" href={r.url}>Download APK</a></p>
                {r.sha && <p className="small">SHA-256 <code>{r.sha}</code></p>}
              </article>
            ))}
          </div>
          <p className="small"><a href={`https://github.com/${REPO}/releases`}>All releases on GitHub</a></p>
        </section>

        <section id="install" className="wrap">
          <h2>How to install</h2>
          <ol className="steps">
            <li><strong>Download the APK</strong> on your Android phone.</li>
            <li>
              <strong>Open the file</strong> from your notifications or the Files app. If Android asks, allow
              your browser or Files app to install unknown apps.
            </li>
            <li>
              <strong>Tap Install.</strong> Google Play Protect may warn you because the app doesn't come from
              the Play Store. Tap <em>More details</em>, then <em>Install anyway</em>. The exact words differ
              between phones.
            </li>
            <li><strong>Updating later?</strong> Install the new APK over the old one. Your entries stay.</li>
          </ol>
          <p className="small">There's no iPhone version yet.</p>
        </section>

        <section id="privacy" className="wrap">
          <h2>Your data stays on your phone</h2>
          <ul className="checks">
            <li>The app has no internet permission, so it can't send your data anywhere.</li>
            <li>No account, no sign-in, no ads and no tracking.</li>
            <li>
              From version 1.0.1, Android's Google backup is off for Xpenflo, so your entries aren't copied to
              your Google account.
            </li>
            <li>
              Backups are files you save yourself, in a place you choose. Save one now and then: it's the only
              way to get your entries back if you lose your phone.
            </li>
          </ul>
          <p className="small">This website has no cookies or analytics. It gets the list of releases from GitHub.</p>
        </section>
      </main>

      <footer className="wrap foot">
        <p>© 2026 Xpenflo. All rights reserved.</p>
        <p>Made with Flutter</p>
      </footer>
    </>
  );
}
