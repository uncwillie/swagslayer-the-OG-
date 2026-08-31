import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import heroImage from '../assets/images/swagslayer_hero_confused_to_confident.png';

export default function Home() {
  const [toastText, setToastText] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (toastText) {
      const timer = setTimeout(() => setToastText(null), 2800);
      return () => clearTimeout(timer);
    }
  }, [toastText]);

  const showToast = (text: string) => setToastText(text);

  return (
    <>
      <header className="topbar">
        <div>
          <p className="eyebrow">Your daily style companion</p>
          <h1>Good morning, Alex.</h1>
          <p className="lead">Let’s find your fit for today.</p>
        </div>
        <div className="context-actions">
          <div className="context-card" aria-label="Current weather">
            <svg className="weather-icon" viewBox="0 0 32 32"><path d="M8 20.5h14.5a4.5 4.5 0 0 0 .4-9 6.4 6.4 0 0 0-12.1-1.2A4.8 4.8 0 0 0 8 20.5Z"/><path d="m11 24-1 2M17 24l-1 2M23 24l-1 2"/></svg>
            <div><div className="context-main">62°F · Light rain</div><div className="context-sub">Feels like 59°F</div></div>
          </div>
          <label className="select-wrap" aria-label="Choose occasion">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>
            <select>
              <option>Everyday</option><option>Work</option><option>Date night</option><option>Weekend</option>
            </select>
            <svg className="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m6 9 6 6 6-6"/></svg>
          </label>
          <button className="primary-btn" onClick={() => showToast('Your personalized fit is being prepared.')}>
            <svg viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/><circle cx="12" cy="12" r="3"/></svg>
            Get my first fit
          </button>
        </div>
      </header>

      <section className="hero-grid" aria-label="Today’s recommended outfit">
        <article className="panel fit-card" id="outfits">
          <div className="fit-copy">
            <div className="recommendation"><svg className="spark" viewBox="0 0 24 24"><path d="m12 3 1.6 6.4L20 11l-6.4 1.6L12 19l-1.6-6.4L4 11l6.4-1.6Z"/></svg>Recommended for you</div>
            <h2>Your fit for today</h2>
            <div className="teal-rule"></div>
            <div className="fit-title">Rain-ready layers</div>
            <p className="fit-subtitle">Built from your wardrobe</p>
            <div className="fit-facts">
              <div className="fact"><svg viewBox="0 0 24 24"><path d="M12 3c2.5 3.1 5 5.7 5 9a5 5 0 1 1-10 0c0-3.3 2.5-5.9 5-9Z"/></svg>Light rain ready</div>
              <div className="fact"><svg viewBox="0 0 24 24"><path d="m12 3 8 4-8 4-8-4 8-4ZM4 12l8 4 8-4M4 17l8 4 8-4"/></svg>Perfect for 62°F</div>
              <div className="fact"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>All-day comfort</div>
            </div>
            <button className="outline-btn wear-btn" onClick={() => showToast('This outfit was saved to your day.')}>
              <svg viewBox="0 0 24 24"><path d="M8 4a4 4 0 0 0 8 0"/><path d="M6 7h12l3 3-4 3v7H7v-7l-4-3 3-3Z"/></svg>Wear this fit
            </button>
          </div>
          <div className="fit-image"><img src={heroImage} alt="Elevated streetwear outfit with a dark utility jacket and cream trousers" /></div>
        </article>

        <aside className="panel why-card" aria-label="Outfit analysis">
          <div className="card-heading"><svg viewBox="0 0 24 24"><path d="m12 3 1.6 6.4L20 11l-6.4 1.6L12 19l-1.6-6.4L4 11l6.4-1.6Z"/></svg><h3>Why it works</h3></div>
          <div className="score-label">Fit score</div><div className="score">9.4 / 10</div>
          <div className="metric"><div className="metric-top"><strong>Color harmony</strong><span>92%</span></div><div className="progress"><i style={{width: '92%'}}></i></div><p className="metric-note">Neutral base with balanced contrast keeps the look clean and timeless.</p></div>
          <div className="metric"><div className="metric-top"><strong>Proportions</strong><span>88%</span></div><div className="progress"><i style={{width: '88%'}}></i></div><p className="metric-note">Relaxed top with tailored volume below creates the right balance.</p></div>
          <div className="metric"><div className="metric-top"><strong>Weather match</strong><span>96%</span></div><div className="progress"><i style={{width: '96%'}}></i></div><p className="metric-note">Layers and fabrics suited for light rain and cool temperatures.</p></div>
        </aside>
      </section>

      <section className="lower-grid" aria-label="Style tools and summaries">
        <article className="action-card" onClick={() => navigate('/rate-swag')}>
          <div className="action-icon"><svg viewBox="0 0 24 24"><path d="M8 4H5a1 1 0 0 0-1 1v3M16 4h3a1 1 0 0 1 1 1v3M8 20H5a1 1 0 0 1-1-1v-3M16 20h3a1 1 0 0 0 1-1v-3"/></svg></div>
          <h3>Scan an outfit</h3><p>Snap a photo and get instant style feedback.</p><Link className="arrow-link" to="/rate-swag" aria-label="Scan an outfit">→</Link>
        </article>
        <article className="action-card" onClick={() => navigate('/outfit-generator')}>
          <div className="action-icon"><svg viewBox="0 0 24 24"><path d="M8 4a4 4 0 0 0 8 0"/><path d="M6 7h12l3 3-4 3v7H7v-7l-4-3 3-3Z"/></svg></div>
          <h3>Build a look</h3><p>Create outfits from your wardrobe pieces.</p><Link className="arrow-link" to="/outfit-generator" aria-label="Build a look">→</Link>
        </article>
        <article className="action-card" onClick={() => navigate('/wardrobe')}>
          <div className="action-icon"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/></svg></div>
          <h3>Add to wardrobe</h3><p>Save new items and keep your closet organized.</p><Link className="arrow-link" to="/wardrobe" aria-label="Add to wardrobe">→</Link>
        </article>

        <article className="summary-card" onClick={() => navigate('/wardrobe')}>
          <div className="summary-head"><h3><svg viewBox="0 0 24 24"><path d="M6 8h12l2 3v9H4v-9Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2M4 12h16"/></svg>Your wardrobe</h3><Link className="view-link" to="/wardrobe">View all&nbsp; →</Link></div>
          <div className="summary-stats"><div className="summary-stat"><svg viewBox="0 0 24 24"><path d="M8 4a4 4 0 0 0 8 0"/><path d="M6 7h12l3 3-4 3v7H7v-7l-4-3 3-3Z"/></svg><div><strong>128</strong><span>items indexed</span></div></div><div className="summary-stat"><svg viewBox="0 0 24 24"><path d="m12 3 1.6 6.4L20 11l-6.4 1.6L12 19l-1.6-6.4L4 11l6.4-1.6Z"/></svg><div><strong>12</strong><span>new combinations</span></div></div></div>
          <div className="wardrobe-items"><div className="item-thumb"><img src={heroImage} alt="Jacket item" /></div><div className="item-thumb"><img src={heroImage} alt="Black shirt item" /></div><div className="item-thumb"><img src={heroImage} alt="Trousers item" /></div><div className="item-thumb"><img src={heroImage} alt="Sneakers item" /></div><div className="item-thumb"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></div></div>
        </article>

        <article className="summary-card" onClick={() => navigate('/trend-explorer')}>
          <div className="summary-head"><h3><svg viewBox="0 0 24 24"><path d="m4 17 5-5 3 3 7-8"/><path d="M15 7h4v4"/></svg>Style pulse</h3><Link className="view-link" to="/trend-explorer">View trends&nbsp; →</Link></div>
          <p className="score-label">Your current direction</p>
          <div className="pulse-tags"><span className="tag">Relaxed</span><span className="tag">Layered</span><span className="tag">Neutral tones</span></div>
          <p className="pulse-copy">You’re leaning into effortless layers and versatile neutrals. Keep it up.</p>
        </article>
      </section>
      
      <div className={`toast ${toastText ? 'show' : ''}`} role="status" aria-live="polite">
        {toastText}
      </div>
    </>
  );
}
