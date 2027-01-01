import { useEffect, useRef, useState } from 'react';
import { REPO, fallback, fetchReleases, mb, noteLines } from './releases.js';
import today from './screens/today.webp';
import accounts from './screens/accounts.webp';
import friends from './screens/friends.webp';
import groups from './screens/groups.webp';
import insights from './screens/insights.webp';

// The app's four notes. Amounts are the made-up ones in the screenshots: change them together.
const notes = [
  {
    id: 'accounts', name: 'Accounts', amount: '₹33,688', src: accounts,
    alt: 'Accounts: cash and bank balances, and a credit card with what is left of its limit',
    title: 'Bank, card and cash in one place',
    text: "Move money between accounts, and see how much of each card's limit is left, even when two cards share one. Your total takes off what you owe on cards.",
  },
  {
    id: 'friends', name: 'Friends', amount: '₹3,225', src: friends,
    alt: 'Friends: what Ravi and Anu owe you, and what you owe Meera',
    title: 'Split it, lend it, get it back',
    text: "Pay for friends, or let a friend pay, and see who owes what. Only your own share counts as spending, and money you lend doesn't count at all.",
  },
  {
    id: 'groups', name: 'Goa trip', amount: '₹9,765', src: groups,
    alt: 'A group called Goa trip, with its total and its spending by category',
    title: 'See what the whole trip cost',
    text: 'Put the entries of a trip or an event in a group. It gets its own total and categories, and the entries still count in your month.',
  },
  {
    id: 'insights', name: 'Spent in December', amount: '₹35,032.50', src: insights,
    alt: 'Insights: total spent this month, a bar chart by day, and spending by category',
    title: 'Every day, every category',
    text: 'Spending by day and by category, compared with the period before. Save or share it as a PDF.',
  },
];

const day = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

/** One to four raised lines, like the ones on the edge of a rupee note. */
const Lines = ({ count }) => (
  <svg className="lines" viewBox={`0 0 34 ${count * 13 + 9}`} aria-hidden="true">
    {Array.from({ length: count }, (_, i) => <path key={i} d={`M4 ${13 * i + 17}L30 ${13 * i + 5}`} />)}
  </svg>
);

const NoteFace = ({ note, lines }) => (
  <><b>{note.name}</b> <span>{note.amount}</span><Lines count={lines} /></>
);

const Notes = ({ text }) => {
  const lines = noteLines(text);
  const isItem = (l) => l.item;
  const para = (l) => <p key={l.text}>{l.text}</p>;
  const first = lines.findIndex(isItem);
  if (first < 0) return lines.map(para);
  return (
    <>
      {lines.slice(0, first).map(para)}
      <ul>{lines.filter(isItem).map((l) => <li key={l.text}>{l.text}</li>)}</ul>
      {lines.slice(first).filter((l) => !l.item).map(para)}
    </>
  );
};

const Sha = ({ value }) => value && <p className="small">SHA-256 <code>{value}</code></p>;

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
  const [latest, ...earlier] = releases;

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>

      <header className="top">
        <a className="brand" href="#main"><img src="icon.svg" alt="" width="36" height="36" /> Xpenflo</a>
        <nav aria-label="Sections">
          <a href="#features">Features</a>
          <a href="#download">Download</a>
          <a href="#install">Install</a>
          <a href="#privacy">Privacy</a>
        </nav>
      </header>

      <main id="main">
        <section className="hero">
          <div className="hero-text">
            <h1>Know where your money goes</h1>
            <p className="lede">
              Xpenflo is a simple expense tracker for Android. Add what you spend and earn in a few taps,
              and see what you have every day. Everything stays on your phone.
            </p>
            <p className="cta">
              <a className="button" href={latest.url}>Download for Android</a>
              <a className="link" href="#install">How to install</a>
            </p>
            <p className="small">
              Version {latest.version}. {mb(latest.size)}. Android 7.0 or newer. Free, no ads.
            </p>
          </div>
          <div className="phone">
            <img
              src={today} width="720" height="1600" fetchPriority="high"
              alt="Today in Xpenflo: what you have at the top, then the day's expenses with their categories and accounts"
            />
          </div>
          <nav className="stack" aria-label="What the app shows">
            {notes.map((n, i) => (
              <a key={n.id} className={`note ${n.id}`} style={{ '--i': i }} href={`#${n.id}`}>
                <NoteFace note={n} lines={i + 1} />
              </a>
            ))}
          </nav>
        </section>

        <div id="features">
          <div id="screens">{/* older links point here */}
            {notes.map((n, i) => (
              <section key={n.id} id={n.id} className={`band ${n.id}`} style={{ '--i': i }}>
                <div className="face" aria-hidden="true"><NoteFace note={n} lines={i + 1} /></div>
                <div className="band-in">
                  <div><h2>{n.title}</h2><p>{n.text}</p></div>
                  <div className="phone"><img src={n.src} width="720" height="1600" loading="lazy" alt={n.alt} /></div>
                </div>
              </section>
            ))}
          </div>
        </div>

        <div className="rest">
          <section className="also">
            <h2>And the small things</h2>
            <div><h3>Type a sum</h3><p>Write 1200+250 as the amount and the app adds it up.</p></div>
            <div><h3>Undo</h3><p>Deleted an entry by mistake? Bring it back right after.</p></div>
            <div><h3>Backup and restore</h3><p>Save a backup file wherever you like, such as Google Drive, and restore it on a new phone.</p></div>
            <div><h3>Light and dark</h3><p>The app follows your phone, or you choose.</p></div>
            <p className="small">The names and amounts on this page are made up.</p>
          </section>

          <section id="download" className="download">
            <div>
              <h2>Get version {latest.version}</h2>
              <p><a className="button" href={latest.url}>Download for Android</a></p>
              <p className="small">
                {day(latest.date)}. {mb(latest.size)}. Android 7.0 or newer. There's no iPhone version yet.
              </p>
              <p>
                Each release is an APK file you install yourself. The SHA-256 lets you check that the file you
                downloaded is the one published here.
              </p>
              <Sha value={latest.sha} />
            </div>
            <div>
              {latest.notes && <><h3>What's new</h3><Notes text={latest.notes} /></>}
              {earlier.length > 0 && <h3>Earlier versions</h3>}
              {earlier.map((r) => (
                <details key={r.version}>
                  <summary>Version {r.version} <span>{day(r.date)}</span></summary>
                  {r.notes && <Notes text={r.notes} />}
                  <p><a href={r.url}>Download version {r.version}</a>, {mb(r.size)}</p>
                  <Sha value={r.sha} />
                </details>
              ))}
              <p><a className="link" href={`https://github.com/${REPO}/releases`}>All releases on GitHub</a></p>
            </div>
          </section>

          <section id="install" className="install">
            <h2>How to install</h2>
            <ol>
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
          </section>

          <section id="privacy" className="privacy">
            <h2>Your data stays on your phone</h2>
            <p className="big">The app has no internet permission, so it can't send your data anywhere.</p>
            <ul>
              <li>No account, no sign-in, no ads and no tracking.</li>
              <li>
                From version 1.0.1, Android's Google backup is off for Xpenflo, so your entries aren't copied to
                your Google account.
              </li>
              <li>
                Backups are files you save yourself, in a place you choose. Save one now and then: it's the only
                way to get your entries back if you lose your phone.
              </li>
              <li>This website has no cookies or analytics. It gets the list of releases from GitHub.</li>
            </ul>
          </section>
        </div>
      </main>

      <footer className="foot">
        <p>© 2026 Xpenflo. All rights reserved.</p>
        <p>Made with Flutter</p>
      </footer>
    </>
  );
}
