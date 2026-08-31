import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import heroImage from '../assets/images/swagslayer_hero_confused_to_confident.png';
import { useAuth } from '@/contexts/AuthContext';

export default function Navigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut, profile } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({
    outfits: false,
    wardrobe: false,
    trends: false,
  });

  const displayName = user?.username || user?.email?.split('@')[0] || 'Alex';

  const toggleDropdown = (key: string) => {
    setOpenDropdowns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isPathActive = (path: string) => location.pathname === path;

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const handleLogout = async () => {
    setProfileOpen(false);
    await signOut();
    navigate('/auth');
  };

  return (
    <>
      <aside className={`sidebar ${menuOpen ? 'mobile-open' : ''}`} aria-label="Primary navigation">
        <Link className="brand" to="/home" aria-label="SwagSlayer home">SwagSlayer<sup>®</sup></Link>
        <nav className="nav">
          <Link className={`nav-link ${isPathActive('/home') ? 'active' : ''}`} to="/home">
            <svg className="nav-icon" viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/><path d="M9 21v-7h6v7"/></svg>
            <span>Home</span>
          </Link>

          <div className="nav-group">
            <button 
              className="nav-link w-full text-left flex items-center justify-between" 
              onClick={() => toggleDropdown('outfits')}
            >
              <div className="flex items-center gap-[14px]">
                <svg className="nav-icon" viewBox="0 0 24 24"><path d="M8 4a4 4 0 0 0 8 0"/><path d="M6 7h12l3 3-4 3v7H7v-7l-4-3 3-3Z"/></svg>
                <span>Outfits</span>
              </div>
              <svg className={`w-4 h-4 transition-transform ${openDropdowns.outfits ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </button>
            {openDropdowns.outfits && (
              <div className="flex flex-col ml-[39px] mt-1 gap-1">
                <Link className={`sub-nav-link ${isPathActive('/rate-swag') ? 'text-teal-400' : 'text-[#879493]'} hover:text-white py-1.5 px-2 text-[13px]`} to="/rate-swag">Rate Swag</Link>
                <Link className={`sub-nav-link ${isPathActive('/outfit-generator') ? 'text-teal-400' : 'text-[#879493]'} hover:text-white py-1.5 px-2 text-[13px]`} to="/outfit-generator">Outfit Generator</Link>
                <Link className={`sub-nav-link ${isPathActive('/store-snap') ? 'text-teal-400' : 'text-[#879493]'} hover:text-white py-1.5 px-2 text-[13px]`} to="/store-snap">Store Snap</Link>
              </div>
            )}
          </div>

          <div className="nav-group">
            <button 
              className="nav-link w-full text-left flex items-center justify-between" 
              onClick={() => toggleDropdown('wardrobe')}
            >
              <div className="flex items-center gap-[14px]">
                <svg className="nav-icon" viewBox="0 0 24 24"><path d="M6 8h12l2 3v9H4v-9Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2M4 12h16"/></svg>
                <span>Wardrobe</span>
              </div>
              <svg className={`w-4 h-4 transition-transform ${openDropdowns.wardrobe ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </button>
            {openDropdowns.wardrobe && (
              <div className="flex flex-col ml-[39px] mt-1 gap-1">
                <Link className={`sub-nav-link ${isPathActive('/wardrobe') ? 'text-teal-400' : 'text-[#879493]'} hover:text-white py-1.5 px-2 text-[13px]`} to="/wardrobe">My Wardrobe</Link>
                <Link className={`sub-nav-link ${isPathActive('/swag-calendar') ? 'text-teal-400' : 'text-[#879493]'} hover:text-white py-1.5 px-2 text-[13px]`} to="/swag-calendar">Swag Calendar</Link>
                <Link className={`sub-nav-link ${isPathActive('/wardrobe-intelligence') ? 'text-teal-400' : 'text-[#879493]'} hover:text-white py-1.5 px-2 text-[13px]`} to="/wardrobe-intelligence">Intelligence</Link>
              </div>
            )}
          </div>

          <div className="nav-group">
            <button 
              className="nav-link w-full text-left flex items-center justify-between" 
              onClick={() => toggleDropdown('trends')}
            >
              <div className="flex items-center gap-[14px]">
                <svg className="nav-icon" viewBox="0 0 24 24"><path d="m4 17 5-5 3 3 7-8"/><path d="M15 7h4v4"/></svg>
                <span>Trends</span>
              </div>
              <svg className={`w-4 h-4 transition-transform ${openDropdowns.trends ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </button>
            {openDropdowns.trends && (
              <div className="flex flex-col ml-[39px] mt-1 gap-1">
                <Link className={`sub-nav-link ${isPathActive('/trend-explorer') ? 'text-teal-400' : 'text-[#879493]'} hover:text-white py-1.5 px-2 text-[13px]`} to="/trend-explorer">Trend Analyzer</Link>
                <Link className={`sub-nav-link ${isPathActive('/trend-news') ? 'text-teal-400' : 'text-[#879493]'} hover:text-white py-1.5 px-2 text-[13px]`} to="/trend-news">Trend News</Link>
              </div>
            )}
          </div>

          <Link className={`nav-link ${isPathActive('/fashion-buddy') ? 'active' : ''}`} to="/fashion-buddy">
            <svg className="nav-icon" viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/><circle cx="12" cy="12" r="3"/></svg>
            <span>AI Buddy</span>
          </Link>
        </nav>
        <div className="profile-wrap" ref={profileRef}>
          {profileOpen && (
            <div className="profile-menu" role="menu">
              <button type="button" onClick={() => { setProfileOpen(false); navigate('/settings'); }} role="menuitem">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>
                Settings
              </button>
              <button type="button" onClick={handleLogout} role="menuitem">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>
                Log out
              </button>
            </div>
          )}
          <button
            className="profile"
            onClick={() => setProfileOpen((open) => !open)}
            aria-expanded={profileOpen}
            aria-haspopup="menu"
          >
            <img className="avatar" src={heroImage} alt={`${displayName} profile`} />
            <div className="profile-copy">
              <div className="profile-name">{displayName}</div>
              <div className="profile-sub">{profile?.city || 'View profile'}</div>
            </div>
            <span className={`profile-toggle ${profileOpen ? 'open' : ''}`} aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m6 9 6 6 6-6"/></svg>
            </span>
          </button>
        </div>
      </aside>
      
      <div className="mobile-bar lg:hidden px-4 pt-4 pb-2">
        <Link className="mobile-brand" to="/home">SwagSlayer</Link>
        <button className="mobile-menu" aria-label="Open navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          <svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
    </>
  );
}
