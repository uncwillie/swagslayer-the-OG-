import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import heroImage from '../assets/images/swagslayer_hero_confused_to_confident.png';
import { useAuth } from '@/contexts/AuthContext';

const DEFAULT_PLACEHOLDER_OUTFIT = {
  name: "Rain-ready layers",
  is_placeholder: true,
  items: ["Light rain ready", "Perfect for 16°C", "All-day comfort"],
  vibe_score: 94,
  weather_note: "Lightweight layering keeps you comfortable in changing weather.",
  tips: "Roll the cuffs slightly and pair with minimal silver accessories to elevate the look.",
  image_url: heroImage
};

const DEFAULT_WEATHER = { temp: 16, description: "Light rain", feels_like: 15 };

export default function Home() {
  const { user } = useAuth();
  const displayName = user?.username || user?.email?.split('@')[0] || 'Alex';
  const [toastText, setToastText] = useState<string | null>(null);
  const [outfitLoading, setOutfitLoading] = useState(false);
  
  // Instant initial load from cache or placeholder so user never waits upon login
  const [dailyOutfit, setDailyOutfit] = useState<any>(() => {
    try {
      const cached = localStorage.getItem('swag_daily_outfit');
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    return DEFAULT_PLACEHOLDER_OUTFIT;
  });

  const [weatherData, setWeatherData] = useState<{ temp: number; description: string; feels_like: number }>(() => {
    try {
      const cached = localStorage.getItem('swag_daily_weather');
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    return DEFAULT_WEATHER;
  });

  const [occasion, setOccasion] = useState('Everyday');
  const navigate = useNavigate();

  useEffect(() => {
    if (toastText) {
      const timer = setTimeout(() => setToastText(null), 2800);
      return () => clearTimeout(timer);
    }
  }, [toastText]);

  const showToast = (text: string) => setToastText(text);

  const fetchRealWeather = async (): Promise<any> => {
    if (!navigator.geolocation) return null;
    return Promise.race([
      new Promise<any>((resolve) => {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            try {
              const lat = position.coords.latitude;
              const lon = position.coords.longitude;
              const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,apparent_temperature`);
              const data = await res.json();
              
              const wmoCodeMap: Record<number, string> = {
                0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
                45: "Fog", 48: "Depositing rime fog", 51: "Light drizzle", 53: "Moderate drizzle", 
                55: "Dense drizzle", 61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
                71: "Slight snow", 73: "Moderate snow", 75: "Heavy snow", 95: "Thunderstorm"
              };
              const condition = wmoCodeMap[data?.current?.weather_code] || "Clear";
              
              resolve({
                temp: Math.round(data.current.temperature_2m),
                feels_like: Math.round(data.current.apparent_temperature),
                description: condition
              });
            } catch (e) {
              resolve(null);
            }
          },
          () => resolve(null),
          { timeout: 1200 }
        );
      }),
      new Promise<any>((resolve) => setTimeout(() => resolve(null), 1200))
    ]);
  };

  const fetchDailyOutfit = async (isManual = false) => {
    setOutfitLoading(true);
    if (isManual) {
      showToast('Checking weather & refreshing your fit...');
    }
    
    try {
      let realWeather = await fetchRealWeather();
      let fallbackUsed = false;
      
      // Fallback if permission denied or failed
      if (!realWeather) {
        fallbackUsed = true;
        realWeather = {
          temp: 16,
          description: "Light rain",
          feels_like: 15
        };
      }
      
      const res = await fetch('/api/functions/generate-outfit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vibe: "Stylish",
          event: occasion,
          customDescription: `Need a great outfit for ${realWeather.description} weather, around ${realWeather.temp} degrees.`,
          wardrobeItems: [], // Wardrobe placeholder
          realWeather: fallbackUsed ? null : realWeather
        })
      });
      
      const data = await res.json();
      if (data && data.outfits && data.outfits.length > 0) {
        const fit = data.outfits[0];
        setDailyOutfit(fit);
        try {
          localStorage.setItem('swag_daily_outfit', JSON.stringify(fit));
        } catch (e) {}

        if (data.weather) {
          const w = {
            temp: data.weather.temp,
            description: data.weather.description,
            feels_like: data.weather.feels_like
          };
          setWeatherData(w);
          try {
            localStorage.setItem('swag_daily_weather', JSON.stringify(w));
          } catch (e) {}
        }
      }
    } catch (err) {
      console.error("Failed to fetch outfit:", err);
      if (isManual) {
        showToast('Could not refresh outfit. Using saved fit.');
      }
    } finally {
      setOutfitLoading(false);
    }
  };

  // Fetch / refresh outfit gently in background
  useEffect(() => {
    fetchDailyOutfit(false);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" as const }
    }
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={containerVariants}>
      <motion.header className="topbar" variants={itemVariants}>
        <div>
          <p className="eyebrow">Your daily style companion</p>
          <h1>Good morning, {displayName}.</h1>
          <p className="lead">Let’s find your fit for today.</p>
        </div>
        <div className="context-actions">
          <div className="context-card" aria-label="Current weather">
            <svg className="weather-icon" viewBox="0 0 32 32"><path d="M8 20.5h14.5a4.5 4.5 0 0 0 .4-9 6.4 6.4 0 0 0-12.1-1.2A4.8 4.8 0 0 0 8 20.5Z"/><path d="m11 24-1 2M17 24l-1 2M23 24l-1 2"/></svg>
            <div><div className="context-main">{weatherData.temp}°C · {weatherData.description}</div><div className="context-sub">Feels like {weatherData.feels_like}°C</div></div>
          </div>
          <label className="select-wrap" aria-label="Choose occasion">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>
            <select value={occasion} onChange={(e) => setOccasion(e.target.value)}>
              <option>Everyday</option><option>Work</option><option>Date night</option><option>Weekend</option>
            </select>
            <svg className="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m6 9 6 6 6-6"/></svg>
          </label>
          <motion.button 
            whileHover={{ scale: 1.02 }} 
            whileTap={{ scale: 0.98 }} 
            className="primary-btn" 
            onClick={() => fetchDailyOutfit(true)}
            disabled={outfitLoading}
          >
            {outfitLoading ? (
              <svg className="animate-spin" viewBox="0 0 24 24"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
            ) : (
              <svg viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/><circle cx="12" cy="12" r="3"/></svg>
            )}
            Get my fit
          </motion.button>
        </div>
      </motion.header>

      <motion.section className="hero-grid" aria-label="Today’s recommended outfit" variants={containerVariants}>
        <motion.article className="panel fit-card" id="outfits" variants={itemVariants}>
          <div className="fit-copy">
            <div className="recommendation"><svg className="spark" viewBox="0 0 24 24"><path d="m12 3 1.6 6.4L20 11l-6.4 1.6L12 19l-1.6-6.4L4 11l6.4-1.6Z"/></svg>Recommended for you</div>
            <h2>Your fit for today</h2>
            <div className="teal-rule"></div>
            <div className="fit-title">{dailyOutfit?.name || "Rain-ready layers"}</div>
            <p className="fit-subtitle">Built from your wardrobe</p>
            <div className="fit-facts">
              <div className="fact"><svg viewBox="0 0 24 24"><path d="M12 3c2.5 3.1 5 5.7 5 9a5 5 0 1 1-10 0c0-3.3 2.5-5.9 5-9Z"/></svg>{dailyOutfit?.items?.[0] || "Light rain ready"}</div>
              <div className="fact"><svg viewBox="0 0 24 24"><path d="m12 3 8 4-8 4-8-4 8-4ZM4 12l8 4 8-4M4 17l8 4 8-4"/></svg>{dailyOutfit?.items?.[1] || `Perfect for ${weatherData.temp}°C`}</div>
              <div className="fact"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>{dailyOutfit?.items?.[2] || "All-day comfort"}</div>
            </div>
            {dailyOutfit?.weather_note && (
                <p className="text-sm text-[#879493] mt-2 italic border-l-2 border-[#86e6d8] pl-3">{dailyOutfit.weather_note}</p>
            )}
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="outline-btn wear-btn" onClick={() => showToast('This outfit was saved to your day.')}>
              <svg viewBox="0 0 24 24"><path d="M8 4a4 4 0 0 0 8 0"/><path d="M6 7h12l3 3-4 3v7H7v-7l-4-3 3-3Z"/></svg>Wear this fit
            </motion.button>
          </div>
          <div className="fit-image relative">
            {dailyOutfit?.is_placeholder && (
              <div className="absolute top-4 right-4 left-4 z-10 bg-[#111c1d]/90 backdrop-blur-md border border-[#29484b] p-3 rounded-xl flex items-start gap-3 shadow-xl">
                <svg className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
                <div>
                  <h4 className="text-sm font-medium text-[#f4f8f6]">Placeholder Fit</h4>
                  <p className="text-xs text-[#879493] mt-1 leading-relaxed">Your wardrobe is currently empty! We've generated a generic streetwear look for now. Add items to your digital wardrobe for personalized fits.</p>
                </div>
              </div>
            )}
            <img 
              src={dailyOutfit?.image_url || heroImage} 
              alt="Elevated streetwear outfit" 
              className="w-full h-full object-cover"
            />
          </div>
        </motion.article>

        <motion.aside className="panel why-card" aria-label="Outfit analysis" variants={itemVariants}>
          <div className="card-heading"><svg viewBox="0 0 24 24"><path d="m12 3 1.6 6.4L20 11l-6.4 1.6L12 19l-1.6-6.4L4 11l6.4-1.6Z"/></svg><h3>Why it works</h3></div>
          <div className="score-label">Fit score</div><div className="score">{dailyOutfit?.vibe_score ? (dailyOutfit.vibe_score / 10).toFixed(1) : "9.4"} / 10</div>
          <div className="metric"><div className="metric-top"><strong>Color harmony</strong><span>92%</span></div><div className="progress"><motion.i initial={{ width: 0 }} animate={{ width: '92%' }} transition={{ duration: 1, delay: 0.5 }}></motion.i></div><p className="metric-note">Neutral base with balanced contrast keeps the look clean and timeless.</p></div>
          <div className="metric"><div className="metric-top"><strong>Proportions</strong><span>88%</span></div><div className="progress"><motion.i initial={{ width: 0 }} animate={{ width: '88%' }} transition={{ duration: 1, delay: 0.6 }}></motion.i></div><p className="metric-note">Relaxed top with tailored volume below creates the right balance.</p></div>
          <div className="metric"><div className="metric-top"><strong>Weather match</strong><span>96%</span></div><div className="progress"><motion.i initial={{ width: 0 }} animate={{ width: '96%' }} transition={{ duration: 1, delay: 0.7 }}></motion.i></div><p className="metric-note">{dailyOutfit?.tips || "Layers and fabrics suited for light rain and cool temperatures."}</p></div>
        </motion.aside>
      </motion.section>

      <motion.section className="lower-grid" aria-label="Style tools and summaries" variants={containerVariants}>
        <motion.article className="action-card" onClick={() => navigate('/rate-swag')} variants={itemVariants} whileHover={{ y: -4, boxShadow: "0 10px 30px rgba(0,0,0,0.15)" }}>
          <div className="action-icon"><svg viewBox="0 0 24 24"><path d="M8 4H5a1 1 0 0 0-1 1v3M16 4h3a1 1 0 0 1 1 1v3M8 20H5a1 1 0 0 1-1-1v-3M16 20h3a1 1 0 0 0 1-1v-3"/></svg></div>
          <h3>Scan an outfit</h3><p>Snap a photo and get instant style feedback.</p><Link className="arrow-link" to="/rate-swag" aria-label="Scan an outfit">→</Link>
        </motion.article>
        <motion.article className="action-card" onClick={() => navigate('/outfit-generator')} variants={itemVariants} whileHover={{ y: -4, boxShadow: "0 10px 30px rgba(0,0,0,0.15)" }}>
          <div className="action-icon"><svg viewBox="0 0 24 24"><path d="M8 4a4 4 0 0 0 8 0"/><path d="M6 7h12l3 3-4 3v7H7v-7l-4-3 3-3Z"/></svg></div>
          <h3>Build a look</h3><p>Create outfits from your wardrobe pieces.</p><Link className="arrow-link" to="/outfit-generator" aria-label="Build a look">→</Link>
        </motion.article>
        <motion.article className="action-card" onClick={() => navigate('/wardrobe')} variants={itemVariants} whileHover={{ y: -4, boxShadow: "0 10px 30px rgba(0,0,0,0.15)" }}>
          <div className="action-icon"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/></svg></div>
          <h3>Add to wardrobe</h3><p>Save new items and keep your closet organized.</p><Link className="arrow-link" to="/wardrobe" aria-label="Add to wardrobe">→</Link>
        </motion.article>

        <motion.article className="summary-card" onClick={() => navigate('/wardrobe')} variants={itemVariants} whileHover={{ y: -4, boxShadow: "0 10px 30px rgba(0,0,0,0.15)" }}>
          <div className="summary-head"><h3><svg viewBox="0 0 24 24"><path d="M6 8h12l2 3v9H4v-9Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2M4 12h16"/></svg>Your wardrobe</h3><Link className="view-link" to="/wardrobe">View all&nbsp; →</Link></div>
          <div className="summary-stats"><div className="summary-stat"><svg viewBox="0 0 24 24"><path d="M8 4a4 4 0 0 0 8 0"/><path d="M6 7h12l3 3-4 3v7H7v-7l-4-3 3-3Z"/></svg><div><strong>128</strong><span>items indexed</span></div></div><div className="summary-stat"><svg viewBox="0 0 24 24"><path d="m12 3 1.6 6.4L20 11l-6.4 1.6L12 19l-1.6-6.4L4 11l6.4-1.6Z"/></svg><div><strong>12</strong><span>new combinations</span></div></div></div>
          <div className="wardrobe-items"><div className="item-thumb"><img src={heroImage} alt="Jacket item" /></div><div className="item-thumb"><img src={heroImage} alt="Black shirt item" /></div><div className="item-thumb"><img src={heroImage} alt="Trousers item" /></div><div className="item-thumb"><img src={heroImage} alt="Sneakers item" /></div><div className="item-thumb"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></div></div>
        </motion.article>

        <motion.article className="summary-card" onClick={() => navigate('/trend-explorer')} variants={itemVariants} whileHover={{ y: -4, boxShadow: "0 10px 30px rgba(0,0,0,0.15)" }}>
          <div className="summary-head"><h3><svg viewBox="0 0 24 24"><path d="m4 17 5-5 3 3 7-8"/><path d="M15 7h4v4"/></svg>Style pulse</h3><Link className="view-link" to="/trend-explorer">View trends&nbsp; →</Link></div>
          <p className="score-label">Your current direction</p>
          <div className="pulse-tags"><span className="tag">Relaxed</span><span className="tag">Layered</span><span className="tag">Neutral tones</span></div>
          <p className="pulse-copy">You’re leaning into effortless layers and versatile neutrals. Keep it up.</p>
        </motion.article>
      </motion.section>
      
      <div className={`toast ${toastText ? 'show' : ''}`} role="status" aria-live="polite">
        {toastText}
      </div>
    </motion.div>
  );
}

