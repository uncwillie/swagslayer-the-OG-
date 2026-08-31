import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import heroImage from '../assets/images/swagslayer_hero_confused_to_confident.png';
import './Landing.css';

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as any } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  return (
    <div className="landing-page">
      <main id="top">
        {/* 1. HEADER */}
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
              <button onClick={() => navigate('/auth')} className="text-[#b2bfbd] hover:text-white transition-colors cursor-pointer text-sm font-semibold">Log in</button>
              <button className="pill font-semibold cursor-pointer" onClick={() => navigate('/auth')} style={{background: 'var(--cyan)', color: 'var(--ink)', borderColor: 'var(--cyan)'}}>Get my first fit</button>
            </div>
          </div>
          <div className="nav-actions hidden md:flex">
            <button onClick={() => navigate('/auth')} className="text-[#b2bfbd] hover:text-white transition-colors cursor-pointer text-sm font-semibold">Log in</button>
            <button className="pill font-semibold cursor-pointer" onClick={() => navigate('/auth')} style={{background: 'var(--cyan)', color: 'var(--ink)', borderColor: 'var(--cyan)'}}>Get my first fit</button>
          </div>
          <button className="menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">☰</button>
        </nav>
        
        {/* 2. HERO SECTION */}
        <section className="relative w-full min-h-[95vh] flex items-center pt-24 pb-20 overflow-hidden bg-[var(--ink)]">
          {/* Background Image Container (Desktop: Right Side, Mobile: Full with overlay) */}
          <div className="absolute inset-0 w-full h-full z-0 flex justify-end">
             {/* Gradient Overlay for Text Contrast */}
             <div className="absolute inset-0 bg-gradient-to-r from-[var(--ink)] via-[var(--ink)] to-transparent z-10 w-full md:w-3/4"></div>
             <div className="absolute inset-0 bg-gradient-to-t from-[var(--ink)] via-[var(--ink)]/90 to-transparent z-10 block md:hidden"></div>
             
             <img 
               src={heroImage} 
               alt="SwagSlayer Transformation: Confused to Confident" 
               className="w-full md:w-3/4 lg:w-2/3 h-full object-cover object-center md:object-right opacity-80 md:opacity-100"
             />
          </div>

          <div className="wrap relative z-20 flex flex-col items-start w-full">
            <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="max-w-2xl mt-20 md:mt-0 xl:-ml-12 2xl:-ml-24">
              <motion.div variants={fadeInUp} className="eyebrow mb-6 text-[11px] tracking-[0.2em] uppercase text-[var(--cyan)] font-mono font-bold">
                AI STYLE INTELLIGENCE FOR YOUR EVERYDAY FITS
              </motion.div>
              
              <motion.h1 
                variants={fadeInUp}
                className="text-5xl sm:text-6xl md:text-[5.25rem] leading-[0.95] tracking-tight font-normal text-white mb-6"
                style={{ fontFamily: "'Instrument Serif', serif" }}
              >
                Don’t know <br className="hidden sm:block" />
                what to wear?
              </motion.h1>
              
              <motion.div 
                variants={fadeInUp}
                className="inline-block px-4 py-2 bg-[#0c2024]/80 backdrop-blur-md border border-[#29484b] rounded-full mb-8"
              >
                <span className="text-white font-medium text-sm md:text-base">Let SwagSlayer build your next fit.</span>
              </motion.div>
              
              <motion.p variants={fadeInUp} className="text-[#91a3a3] text-lg md:text-xl leading-relaxed font-sans mb-10 max-w-lg">
                Upload the clothes you own, tell us where you’re going, and get a personalized outfit that makes you feel confident.
              </motion.p>
              
              <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                <button 
                  className="button pill w-full sm:w-auto justify-center font-bold transition-all hover:scale-[1.02] hover:brightness-110 shadow-[0_0_30px_rgba(143,224,211,0.2)]" 
                  style={{background: 'var(--cyan)', color: 'var(--ink)', borderColor: 'var(--cyan)', padding: '16px 36px', fontSize: '15px'}} 
                  onClick={() => navigate('/auth')}
                >
                  Get my first fit
                </button>
                <button 
                  className="outline w-full sm:w-auto justify-center transition-colors hover:bg-white/5 hover:text-white" 
                  style={{padding: '16px 36px', fontSize: '15px', borderColor: 'rgba(255,255,255,0.2)'}} 
                  onClick={() => document.getElementById('how-it-works')?.scrollIntoView({behavior:'smooth'})}
                >
                  See how it works
                </button>
              </motion.div>
              
              <motion.div variants={fadeInUp} className="text-[13.5px] text-[var(--muted)] mt-8 font-sans flex items-center justify-center sm:justify-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--cyan)] block shadow-[0_0_8px_rgba(143,224,211,0.8)]"></span>
                Your wardrobe. Your style. Better combinations.
              </motion.div>
            </motion.div>
          </div>
          
          {/* Optional small visual labels floating over the image side */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.2, duration: 0.8 }} className="absolute right-[55%] md:right-[40%] top-[25%] z-20 hidden lg:flex flex-col gap-3">
             <div className="bg-black/60 backdrop-blur-md border border-white/10 text-white/80 text-[10px] tracking-wider uppercase px-3 py-1.5 rounded-full shadow-2xl">
               Stuck on what to wear
             </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5, duration: 0.8 }} className="absolute right-[28%] md:right-[20%] top-[55%] z-20 hidden lg:flex flex-col gap-3">
             <div className="bg-[var(--cyan)]/20 backdrop-blur-md border border-[var(--cyan)]/40 text-[var(--cyan)] font-bold text-[10px] tracking-wider uppercase px-4 py-2 rounded-full shadow-[0_0_20px_rgba(143,224,211,0.2)]">
               SwagSlayer AI
             </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.8, duration: 0.8 }} className="absolute right-[5%] md:right-[8%] bottom-[35%] z-20 hidden lg:flex flex-col gap-3">
             <div className="bg-black/60 backdrop-blur-md border border-white/10 text-white/80 text-[10px] tracking-wider uppercase px-3 py-1.5 rounded-full shadow-2xl">
               Ready to step out
             </div>
          </motion.div>
        </section>

        {/* 3. TRUST / PROOF STRIP */}
        <section className="wrap py-12 mb-20 border-y border-[#29484b]/40 flex flex-col md:flex-row justify-center gap-10 md:gap-24 text-center items-center bg-[#061114]/50 backdrop-blur-md relative z-20">
          <div className="flex flex-col items-center">
            <div className="text-xl sm:text-2xl font-serif text-white mb-2">Rate any outfit in seconds.</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--cyan)] font-mono">Instant AI Feedback</div>
          </div>
          <div className="hidden md:block w-px h-12 bg-[#29484b]/60"></div>
          <div className="flex flex-col items-center">
            <div className="text-xl sm:text-2xl font-serif text-white mb-2">Build looks from what you own.</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--cyan)] font-mono">Digital Wardrobe Sync</div>
          </div>
          <div className="hidden md:block w-px h-12 bg-[#29484b]/60"></div>
          <div className="flex flex-col items-center">
            <div className="text-xl sm:text-2xl font-serif text-white mb-2">Match weather and occasion.</div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--cyan)] font-mono">Contextual Fits</div>
          </div>
        </section>

        {/* 4. SECTION 01 — OUTFITS */}
        <section className="features wrap" id="outfits">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeInUp} className="intro">
            <div>
              <div className="eyebrow">01 / Outfits</div>
              <h2>Your next fit,<br /><em>figured out.</em></h2>
            </div>
            <p>Get honest feedback, better combinations, and outfit ideas that match the day ahead.</p>
          </motion.div>
          <div className="grid">
            <motion.article initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeInUp} className="card large flex flex-col">
              <div className="cardtop"><span className="idx">01</span><span>⌁</span></div>
              <h3>Outfit<br /><em>rating.</em></h3>
              <p>Upload a fit. Our AI scans your look, rates it, and gives you actionable advice. We check color harmony, proportion balance, and silhouette to explain exactly why an outfit works or how to fix it.</p>
              
              <div className="preview mt-8 rounded-xl overflow-hidden border border-[#4b8b89] relative flex-grow min-h-[220px]">
                <img src="https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=900&q=85" alt="Outfit rating preview" className="w-full h-full object-cover opacity-60 filter saturate-50" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#061114] via-[#061114]/40 to-transparent"></div>
                <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
                   <div>
                     <div className="text-xs text-[var(--cyan)] font-bold mb-2">Color harmony: 99%</div>
                     <div className="text-xs text-[var(--cyan)] font-bold">Proportion balance: 94%</div>
                   </div>
                   <div className="text-5xl font-serif text-[var(--lime)]">9.8</div>
                </div>
              </div>
              
              <button className="cardlink mt-6 justify-center bg-[var(--cyan)] text-[var(--ink)] font-bold border-none hover:opacity-90 py-4 text-sm" onClick={() => navigate('/rate')}>Try an outfit scan <span>→</span></button>
            </motion.article>

            <motion.article initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeInUp} className="card">
              <div className="cardtop"><span className="idx">02</span><span>✧</span></div>
              <h3>Outfit<br /><em>generator.</em></h3>
              <p>Tell the AI what vibe you want today. We'll cross-reference the weather, your event, and your wardrobe to build the exact fit.</p>
              <div className="chat mt-6">
                <div className="chathead flex justify-between gap-4"><b>✦</b> <span className="text-right">Streetwear vibe for a 60°F rainy afternoon.</span></div>
                <div className="bubble answer mt-4 p-3 bg-[#132b2e]/50 rounded-lg"><b style={{color:'var(--cyan)'}}>V</b>&nbsp; Recommendation: Gore-Tex shell, black cargos, and chunky boots from your wardrobe.</div>
              </div>
            </motion.article>
            
            <motion.article initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeInUp} className="card">
              <div className="cardtop"><span className="idx">03</span><span>📷</span></div>
              <h3>Store<br /><em>snap.</em></h3>
              <p>Shopping IRL? Snap a pic of an item. We'll tell you if it works with your existing wardrobe before you buy.</p>
            </motion.article>
          </div>
        </section>

        {/* 5. SECTION 02 — WARDROBE */}
        <section className="features wrap" id="wardrobe" style={{ paddingTop: '20px' }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeInUp} className="intro">
            <div>
              <div className="eyebrow">02 / Wardrobe</div>
              <h2>Make every item<br /><em>work harder.</em></h2>
            </div>
            <p>Build a searchable digital closet so SwagSlayer can recommend more of what you already own.</p>
          </motion.div>
          <div className="grid">
            <motion.article initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeInUp} className="card large flex flex-col">
              <div className="cardtop"><span className="idx">01</span><span>⊞</span></div>
              <h3>Digital<br /><em>wardrobe.</em></h3>
              <p>Upload clothes individually. We group by category and algorithmically pair them into capsule wardrobes so you never feel like you have "nothing to wear."</p>
              
              <div className="wardrobe mt-8">
                <div className="piece one"><img src="https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=500&q=85" alt="Red knit" /><span>Red knit</span></div>
                <div className="piece two"><img src="https://images.unsplash.com/photo-1614252235316-8c857d3b4e8b?auto=format&fit=crop&w=500&q=85" alt="Black loafers" /><span>Black loafers</span></div>
                <div className="piece three"><img src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=500&q=85" alt="White tee" /><span>White tee</span></div>
              </div>
              <div className="wardrobe-meta mt-10"><span><b>128</b> items indexed</span></div>
              <button className="cardlink mt-6 justify-center bg-[var(--cyan)] text-[var(--ink)] font-bold border-none hover:opacity-90 py-4 text-sm" onClick={() => navigate('/wardrobe')}>Build my wardrobe <span>→</span></button>
            </motion.article>

            <motion.article initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeInUp} className="card">
              <div className="cardtop"><span className="idx">02</span><span>IQ</span></div>
              <h3>Smart<br /><em>categories.</em></h3>
              <p>Your items are automatically tagged by color, season, and formality to power smarter outfit generation.</p>
              <div className="tags mt-6"><span>Outerwear</span><span>Heavy Knits</span><span>Sneakers</span><span>Accessories</span></div>
            </motion.article>
            
            <motion.article initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeInUp} className="card">
              <div className="cardtop"><span className="idx">03</span><span>💼</span></div>
              <h3>Capsule<br /><em>creation.</em></h3>
              <p>Traveling? Let SwagSlayer pack for you. We generate 10 outfits from just 5 items based on your destination's weather.</p>
            </motion.article>
          </div>
        </section>

        {/* 6. SECTION 03 — TRENDS */}
        <section className="features wrap" id="trends" style={{ paddingTop: '20px' }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeInUp} className="intro">
            <div>
              <div className="eyebrow">03 / Trends</div>
              <h2>Know what is trending.<br /><em>Keep your own taste.</em></h2>
            </div>
            <p>Understand silhouettes, colors, textures, and cultural signals without losing your personal style.</p>
          </motion.div>
          <div className="grid">
            <motion.article initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeInUp} className="card large flex flex-col">
              <div className="cardtop"><span className="idx">01</span><span>↗</span></div>
              <h3>Trend<br /><em>analyzer.</em></h3>
              <p>Pick a style and city. We scan your outfit and explain how it aligns with current streetwear movements, ensuring you stay sharp.</p>
              
              <div className="trend flex-grow">
                <div className="axis"><span>ELEMENT</span><span>ALIGNMENT</span></div>
                <div className="trendrow"><span>Silhouette</span><b>92%</b><div className="bars"><i style={{width:'92%'}}></i></div></div>
                <div className="trendrow"><span>Color Palette</span><b>45%</b><div className="bars"><i style={{width:'45%'}}></i></div></div>
                <div className="trendrow"><span>Texture Mix</span><b>78%</b><div className="bars"><i style={{width:'78%'}}></i></div></div>
              </div>
              <button className="cardlink mt-6 justify-center bg-[var(--cyan)] text-[var(--ink)] font-bold border-none hover:opacity-90 py-4 text-sm" onClick={() => navigate('/trends')}>Explore your style <span>→</span></button>
            </motion.article>

            <motion.article initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeInUp} className="card">
              <div className="cardtop"><span className="idx">02</span><span>📰</span></div>
              <h3>Trend<br /><em>news.</em></h3>
              <p>Updates on your favorite brands, exclusive drops, and runway shows. Discover the macro cultural overview.</p>
              <div className="tags mt-6" style={{ flexWrap: 'wrap' }}><span>Drops</span><span>Runway</span><span>Culture</span></div>
            </motion.article>
            
            <motion.article initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeInUp} className="card" id="assistant">
              <div className="cardtop"><span className="idx">03</span><span>◉</span></div>
              <h3>Fashion<br /><em>buddy.</em></h3>
              <p>Chat anytime to ask for style advice, styling tips, or just to talk fashion.</p>
              <div className="chat mt-6">
                <div className="bubble" style={{ marginTop: '0px', padding: '12px' }}>Should I wear a tie?</div>
                <div className="bubble answer" style={{ marginTop: '8px', padding: '8px' }}><b style={{color:'var(--cyan)'}}>V</b>&nbsp; Skip the tie. Go for a crisp camp collar shirt.</div>
              </div>
            </motion.article>
          </div>
        </section>

        {/* 7. HOW IT WORKS */}
        <section className="wrap py-32 border-t border-[#29484b]/40" id="how-it-works">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeInUp} className="text-center mb-16">
            <div className="eyebrow mb-6">How It Works</div>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-serif text-white max-w-2xl mx-auto leading-tight">Three steps to better fits.</h2>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeInUp} className="bg-[#0c2024]/60 border border-[#29484b]/40 rounded-[2rem] p-8 lg:p-10 text-center relative overflow-hidden group hover:border-[#5b9898] transition-colors">
              <div className="text-[8rem] font-serif text-[#1b3d40] absolute -top-8 -right-4 font-bold opacity-30 group-hover:opacity-50 transition-opacity leading-none">1</div>
              <div className="w-16 h-16 rounded-full bg-[#132b2e] border border-[#234447] flex items-center justify-center mx-auto mb-8 text-2xl relative z-10 shadow-lg">📸</div>
              <h3 className="text-2xl text-white font-serif mb-4 relative z-10">Upload or catalog what you own</h3>
              <p className="text-[#91a3a3] text-sm leading-relaxed relative z-10">Snap a photo of an outfit or digitize your closet piece by piece.</p>
            </motion.div>
            
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeInUp} className="bg-[#0c2024]/60 border border-[#29484b]/40 rounded-[2rem] p-8 lg:p-10 text-center relative overflow-hidden group hover:border-[#5b9898] transition-colors">
              <div className="text-[8rem] font-serif text-[#1b3d40] absolute -top-8 -right-4 font-bold opacity-30 group-hover:opacity-50 transition-opacity leading-none">2</div>
              <div className="w-16 h-16 rounded-full bg-[#132b2e] border border-[#234447] flex items-center justify-center mx-auto mb-8 text-2xl relative z-10 shadow-lg">⛅</div>
              <h3 className="text-2xl text-white font-serif mb-4 relative z-10">Tell us the weather, occasion, or vibe</h3>
              <p className="text-[#91a3a3] text-sm leading-relaxed relative z-10">Give SwagSlayer a little context so it can match your exact needs.</p>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeInUp} className="bg-[#0c2024]/60 border border-[#29484b]/40 rounded-[2rem] p-8 lg:p-10 text-center relative overflow-hidden group hover:border-[#5b9898] transition-colors">
              <div className="text-[8rem] font-serif text-[#1b3d40] absolute -top-8 -right-4 font-bold opacity-30 group-hover:opacity-50 transition-opacity leading-none">3</div>
              <div className="w-16 h-16 rounded-full bg-[#132b2e] border border-[#234447] flex items-center justify-center mx-auto mb-8 text-2xl relative z-10 shadow-lg">✨</div>
              <h3 className="text-2xl text-white font-serif mb-4 relative z-10">Get a personalized fit with feedback</h3>
              <p className="text-[#91a3a3] text-sm leading-relaxed relative z-10">Receive a definitive outfit rating, actionable styling tips, and new combinations.</p>
            </motion.div>
          </div>
        </section>

        {/* 8. SOCIAL PROOF / CREDIBILITY */}
        <section className="wrap py-28 border-t border-[#29484b]/40 text-center relative">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeInUp} className="max-w-4xl mx-auto relative z-10">
            <div className="eyebrow mb-8">Our Philosophy</div>
            <p className="text-3xl sm:text-4xl md:text-5xl font-serif text-white leading-tight mb-10 italic">
              "Great style isn't about buying endless new clothes. It's about knowing how to wear what you already have."
            </p>
            <div className="text-[var(--cyan)] text-xs font-mono uppercase tracking-[0.2em]">
              SwagSlayer Intelligence
            </div>
          </motion.div>
          {/* Subtle background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-[var(--cyan)]/5 rounded-full blur-[100px] pointer-events-none"></div>
        </section>

        {/* 9. FINAL CTA */}
        <section className="cta" id="tools">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeInUp}>
            <div className="eyebrow">Ready to start?</div>
            <h2>Ready to stop<br /><em>guessing?</em></h2>
            <p className="text-lg">Get your first personalized fit and see what your wardrobe can do.</p>
            <div className="actions mt-12 flex flex-col sm:flex-row justify-center gap-4">
              <button className="button pill font-bold justify-center" style={{background: 'var(--cyan)', color: 'var(--ink)', borderColor: 'var(--cyan)', padding: '16px 36px', fontSize: '15px'}} onClick={() => navigate('/auth')}>Get my first fit</button>
              <button className="outline justify-center" style={{padding: '16px 36px', fontSize: '15px'}} onClick={() => navigate('/auth')}>Log in</button>
            </div>
          </motion.div>
        </section>

        <footer className="footer wrap">
          <a className="brand" href="#top">
            SwagSlayer<sup className="text-xs font-sans">®</sup>
          </a>
          <span>PRECISION AI STYLE INTELLIGENCE</span>
          <small>© 2026 SwagSlayer Inc.</small>
        </footer>
      </main>
    </div>
  );
}

