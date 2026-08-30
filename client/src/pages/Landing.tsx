import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import heroImage from '../assets/images/swagslayer_hero_item_labels_fixed.png';
import './Landing.css';

export default function Landing() {
  const [toastText, setToastText] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const navigate = useNavigate();

  const toast = (text: string) => {
    setToastText(text);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setToastText(null), 2400);

    if (text.toLowerCase().includes('login') || text.toLowerCase().includes('welcome')) {
      setTimeout(() => navigate('/auth'), 500);
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="swag-landing">
      <main id="top">
        <nav className="nav wrap">
          <a className="brand" href="#top">
            SwagSlayer<sup className="text-xs font-sans">®</sup>
          </a>
          <div className={`links ${menuOpen ? 'open' : ''}`} id="links">
            <a href="#outfits" onClick={() => setMenuOpen(false)}>Outfits</a>
            <a href="#wardrobe" onClick={() => setMenuOpen(false)}>Wardrobe</a>
            <a href="#trends" onClick={() => setMenuOpen(false)}>Trends</a>
            <a href="#assistant" onClick={() => setMenuOpen(false)}>AI Buddy</a>
            <div className="mobile-nav">
              <button onClick={() => toast('Login flow ready')}>Log in</button>
              <button className="pill" onClick={() => toast('Welcome to SwagSlayer')}>Sign up →</button>
            </div>
          </div>
          <div className="nav-actions">
            <button onClick={() => toast('Login flow ready')}>Log in</button>
            <button className="pill" onClick={() => toast('Welcome to SwagSlayer')}>Sign up →</button>
          </div>
          <button className="menu" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        </nav>
        
        <section className="hero" style={{ paddingTop: '40px' }}>
          <div className="orbit a"></div>
          <div className="orbit b"></div>
          
          <div className="relative w-full max-w-[1400px] mx-auto rounded-[1.5rem] sm:rounded-[2.5rem] overflow-hidden border border-[#29484b]/40 shadow-[0_0_80px_rgba(143,224,211,0.08)] group z-10 mb-16">
            <img 
              src={heroImage} 
              alt="SwagSlayer Aesthetic" 
              className="w-full h-auto object-cover transition-transform duration-1000 group-hover:scale-[1.03]"
            />
          </div>

          <div className="kicker"><span></span>The architecture of style<span></span></div>
          <h1 
            className="text-5xl sm:text-7xl md:text-8xl leading-[0.95] tracking-[-2.46px] max-w-7xl font-normal mt-4"
            style={{ fontFamily: "'Instrument Serif', serif", color: "var(--text)", zIndex: 1 }}
          >
            Slay <br />
            <em className="italic text-[#dce8e1]">Every Outfit.</em>
          </h1>
          <p className="text-[#91a3a3] text-base sm:text-lg max-w-2xl mt-8 leading-relaxed mx-auto z-10">
            Your personal AI stylist for better outfits, smarter wardrobe decisions, and confidence in what you wear.
          </p>
          <div className="actions mt-10 mb-4 z-10">
            <button className="button pill" onClick={() => document.getElementById('features')?.scrollIntoView({behavior:'smooth'})}>Explore the system ↘</button>
            <button className="outline" onClick={() => toast('AI scan complete')}>⌁ Test an AI scan</button>
          </div>

          <div className="note mb-16">Style intelligence for the considered wardrobe</div>
        </section>

        <section className="wrap py-12 mb-20 border-t border-b border-[#29484b]/40 flex flex-wrap justify-center gap-12 sm:gap-32 text-center" style={{ backgroundColor: 'rgba(6, 17, 20, 0.5)', backdropFilter: 'blur(10px)' }}>
          <div>
            <div className="text-4xl sm:text-5xl font-normal" style={{ fontFamily: "'Instrument Serif', serif", color: "var(--cyan)" }}>50k+</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[#91a3a3] mt-3 font-mono">Outfits Rated</div>
          </div>
          <div>
            <div className="text-4xl sm:text-5xl font-normal" style={{ fontFamily: "'Instrument Serif', serif", color: "var(--cyan)" }}>9.8/10</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[#91a3a3] mt-3 font-mono">Avg Fit Score</div>
          </div>
          <div>
            <div className="text-4xl sm:text-5xl font-normal" style={{ fontFamily: "'Instrument Serif', serif", color: "var(--cyan)" }}>24/7</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[#91a3a3] mt-3 font-mono">AI Stylist Access</div>
          </div>
        </section>

        <section className="features wrap" id="outfits">
          <div className="intro">
            <div>
              <div className="eyebrow">01 / Outfits</div>
              <h2>Master<br /><em>your daily looks.</em></h2>
            </div>
            <p>From algorithmic rating to intelligent generation, decode and construct your perfect fit.</p>
          </div>
          <div className="grid">
            <article className="card large">
              <div className="cardtop"><span className="idx">01</span><span>⌁</span></div>
              <h3>Outfit<br /><em>rating.</em></h3>
              <p>Upload a fit. Our AI scans your look, rates it, and generates a visual before & after showing exactly how to improve. We check your digitized wardrobe for pieces that fix the fit before recommending external purchases.</p>
              <div className="preview">
                <img src="https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=900&q=85" alt="Styled outfit" />
                <div className="scan"></div><div className="scanline"></div>
                <div className="score">9.8<small>FIT SCORE</small></div>
              </div>
              <div className="metric"><span>Color harmony</span><b>99%</b><i><u style={{width:'99%'}}></u></i></div>
              <div className="metric"><span>Proportion balance</span><b>94%</b><i><u style={{width:'94%'}}></u></i></div>
              <button className="cardlink" onClick={() => toast('AI scan initiated')}>Test AI Scan <span>→</span></button>
            </article>

            <article className="card">
              <div className="cardtop"><span className="idx">02</span><span>✧</span></div>
              <h3>Outfit<br /><em>generator.</em></h3>
              <p>Tell the AI what vibe you want today. We'll cross-reference the weather, your event, and your wardrobe to build the exact fit. If you're missing a piece, we'll suggest the next best thing.</p>
              <div className="chat mt-6">
                <div className="chathead"><b>✦</b> AI Stylist &nbsp; <span style={{color:'#9bc8bb'}}>online</span></div>
                <div className="bubble">I want a streetwear vibe for a 60°F rainy afternoon.</div>
                <div className="bubble answer"><b style={{color:'#ff6868'}}>V</b>&nbsp; Found a match in your wardrobe: Gore-Tex shell, black cargos, and chunky boots.</div>
              </div>
            </article>
            
            <article className="card">
              <div className="cardtop"><span className="idx">03</span><span>📷</span></div>
              <h3>Store<br /><em>snap.</em></h3>
              <p>Shopping IRL? Snap a pic. We'll instantly tell you the pros and cons, if it fits your vibe, and if it's a smart addition to your wardrobe.</p>
              <button className="cardlink" onClick={() => toast('Camera opened')}>Open Store Snap <span>→</span></button>
            </article>
          </div>
        </section>

        <section className="features wrap" id="wardrobe" style={{ paddingTop: '20px' }}>
          <div className="intro">
            <div>
              <div className="eyebrow">02 / Wardrobe</div>
              <h2>Your digital<br /><em>closet ecosystem.</em></h2>
            </div>
            <p>Build a living index of what you own. Find the combinations hiding in plain sight.</p>
          </div>
          <div className="grid">
            <article className="card large">
              <div className="cardtop"><span className="idx">01</span><span>⊞</span></div>
              <h3>Digital<br /><em>wardrobe.</em></h3>
              <p>Upload clothes individually. We group by category and algorithmically pair them into Formal, Streetwear, and more via Smart Combinations.</p>
              <div className="wardrobe">
                <div className="piece one"><img src="https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=500&q=85" alt="Red knit" /><span>Red knit</span></div>
                <div className="piece two"><img src="https://images.unsplash.com/photo-1614252235316-8c857d3b4e8b?auto=format&fit=crop&w=500&q=85" alt="Black loafers" /><span>Black loafers</span></div>
                <div className="piece three"><img src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=500&q=85" alt="White tee" /><span>White tee</span></div>
              </div>
              <div className="wardrobe-meta mt-6"><span><b>128</b> items indexed</span><button className="cardlink" style={{width:'auto',margin:0}} onClick={() => toast('Wardrobe builder opened')}>Build a capsule →</button></div>
            </article>

            <article className="card">
              <div className="cardtop"><span className="idx">02</span><span>IQ</span></div>
              <h3>Wardrobe<br /><em>intelligence.</em></h3>
              <p>Your Wardrobe IQ gives a definitive score on versatility, trendiness, and the overall vibe of your collection.</p>
              <div className="metric"><span>Versatility Rating</span><b>94%</b><i><u style={{width:'94%'}}></u></i></div>
              <div className="metric"><span>Trend Alignment</span><b>88%</b><i><u style={{width:'88%'}}></u></i></div>
              <div className="tags"><span>Vibe: Quiet Luxury</span></div>
            </article>
            
            <article className="card">
              <div className="cardtop"><span className="idx">03</span><span>📅</span></div>
              <h3>Swag<br /><em>calendar.</em></h3>
              <p>Got a party or trip in 3 days? We’ll check the weather and generate an outfit from your wardrobe—or suggest exactly what to buy.</p>
              <button className="cardlink" onClick={() => toast('Calendar synced')}>Sync Calendar <span>→</span></button>
            </article>
          </div>
        </section>

        <section className="features wrap" id="trends" style={{ paddingTop: '20px' }}>
          <div className="intro">
            <div>
              <div className="eyebrow">03 / Trends</div>
              <h2>Real-time<br /><em>trend radar.</em></h2>
            </div>
            <p>Signals from runways, streets, and the culture shaping what comes next.</p>
          </div>
          <div className="grid">
            <article className="card large">
              <div className="cardtop"><span className="idx">01</span><span>↗</span></div>
              <h3>Trend<br /><em>analyzer.</em></h3>
              <p>Pick a style and city. We scan your outfit and calculate your trend alignment, showing you what works vs what doesn't.</p>
              <div className="trend">
                <div className="axis"><span>ELEMENT</span><span>ALIGNMENT</span></div>
                <div className="trendrow"><span>Silhouette</span><b>92%</b><div className="bars"><i style={{width:'92%'}}></i></div></div>
                <div className="trendrow"><span>Color Palette</span><b>45%</b><div className="bars"><i style={{width:'45%'}}></i></div></div>
                <div className="trendrow"><span>Texture Mix</span><b>78%</b><div className="bars"><i style={{width:'78%'}}></i></div></div>
              </div>
              <button className="cardlink" onClick={() => toast('Trend Analyzer opened')}>Open Trend Analyzer <span>→</span></button>
            </article>

            <article className="card">
              <div className="cardtop"><span className="idx">02</span><span>📰</span></div>
              <h3>Trend<br /><em>news.</em></h3>
              <p>Updates on your favorite brands, exclusive drops, pricing, and runway shows. Filter by brand or get the macro cultural overview.</p>
              <div className="tags mt-6" style={{ flexWrap: 'wrap' }}><span>Drops</span><span>Runway</span><span>Pricing</span><span>Culture</span><span>General</span></div>
            </article>
            
            <article className="card" id="assistant">
              <div className="cardtop"><span className="idx">04</span><span>◉</span></div>
              <h3>Fashion<br /><em>buddy.</em></h3>
              <p>Your personal fashionista friend. Chat anytime to ask for style advice, styling tips, or just to talk fashion.</p>
              <div className="chat mt-4">
                <div className="chathead"><b>✦</b> AI Buddy &nbsp; <span style={{color:'#9bc8bb'}}>online</span></div>
                <div className="bubble" style={{ marginTop: '10px', padding: '8px' }}>Should I wear a tie?</div>
                <div className="bubble answer" style={{ marginTop: '6px', padding: '0' }}><b style={{color:'#ff6868'}}>V</b>&nbsp; Skip the tie. Go for a crisp camp collar shirt.</div>
              </div>
              <button className="cardlink" onClick={() => toast('AI Buddy opened')}>Ask AI Buddy <span>◌</span></button>
            </article>
          </div>
        </section>

        <section className="cta" id="tools">
          <div className="eyebrow">02 / Your next fit</div>
          <h2>Ready to slay<br /><em>your daily fits?</em></h2>
          <p>Build a more considered wardrobe, one decision at a time.</p>
          <div className="actions">
            <button className="button pill" onClick={() => toast('Welcome to SwagSlayer')}>Sign up now →</button>
            <button className="outline" onClick={() => toast('Login flow ready')}>Log in</button>
          </div>
        </section>

        <footer className="footer wrap">
          <a className="brand" href="#top">
            SwagSlayer<sup className="text-xs font-sans">®</sup>
          </a>
          <span>PRECISION AI STYLE INTELLIGENCE</span>
          <small>© 2026 SwagSlayer Inc.</small>
        </footer>
      </main>

      <div id="toast" className="toast" hidden={!toastText}>
        {toastText && ('✓  ' + toastText)}
      </div>
    </div>
  );
}
