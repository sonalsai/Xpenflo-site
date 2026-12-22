import { useEffect, useRef, useState } from 'react';
import daily from './screens/daily.jpg';
import monthly from './screens/monthly.jpg';
import accounts from './screens/accounts.jpg';
import insights from './screens/insights.jpg';
import add from './screens/add.jpg';
import settings from './screens/settings.jpg';

export { daily };

const screens = [
  { src: daily, caption: 'Your day', alt: "Daily view with today's expenses and transfers" },
  { src: monthly, caption: 'Your month, day by day', alt: "Monthly view listing each day's entries with day totals and balance" },
  { src: accounts, caption: 'Accounts and card limits', alt: 'Accounts: cash and bank balances, and two credit cards sharing one limit' },
  { src: insights, caption: 'Insights', alt: 'Insights: total spent this month, a bar chart by day, and spending by category' },
  { src: add, caption: 'Add an entry', alt: 'Add entry: expense, income or transfer, with amount, title, category, date and account' },
  { src: settings, caption: 'Theme and backup', alt: 'Settings: theme choice, back up now, and restore from file' },
];

/** Swipeable screenshots, with Previous/Next buttons and a spoken position. */
export default function Gallery() {
  const track = useRef(null);
  const target = useRef(null); // slide a button is scrolling to, so quick clicks add up
  const [status, setStatus] = useState('');

  // Where the gallery must scroll to line up each slide. Layout positions, not on-screen
  // ones: slides near the edges are drawn smaller, which would throw the numbers off.
  const starts = () => [...track.current.children].map((s, _, all) => s.offsetLeft - all[0].offsetLeft);

  const nearest = () => {
    const gaps = starts().map((x) => Math.abs(x - track.current.scrollLeft));
    return gaps.indexOf(Math.min(...gaps));
  };

  const go = (step) => {
    const from = target.current ?? nearest();
    target.current = Math.min(screens.length - 1, Math.max(0, from + step));
    track.current.scrollTo({ left: starts()[target.current] });
  };

  useEffect(() => {
    const el = track.current;
    let shown = 0;
    let timer;
    const settled = () => {
      target.current = null;
      const i = nearest();
      if (i !== shown) setStatus(`Screenshot ${i + 1} of ${screens.length}`);
      shown = i;
    };
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(settled, 150);
    };
    const event = 'onscrollend' in window ? 'scrollend' : 'scroll';
    const handler = event === 'scrollend' ? settled : onScroll;
    el.addEventListener(event, handler);
    return () => {
      el.removeEventListener(event, handler);
      clearTimeout(timer);
    };
  }, []);

  return (
    <section id="screens" className="wrap gallery" aria-roledescription="carousel" aria-label="Screenshots">
      <div className="gallery-head">
        <h2>Screens</h2>
        <div className="gallery-buttons">
          <button type="button" onClick={() => go(-1)} aria-label="Previous screenshot">‹</button>
          <button type="button" onClick={() => go(1)} aria-label="Next screenshot">›</button>
        </div>
      </div>
      <div className="track" ref={track} tabIndex={0} role="group" aria-label="Screenshots, scroll sideways">
        {screens.map((s, i) => (
          <figure key={s.caption} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${screens.length}`}>
            <img src={s.src} alt={s.alt} width="560" height="1164" loading="lazy" />
            <figcaption>{s.caption}</figcaption>
          </figure>
        ))}
      </div>
      <p className="visually-hidden" role="status" aria-live="polite">{status}</p>
    </section>
  );
}
