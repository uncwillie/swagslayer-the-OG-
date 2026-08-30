import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  Camera, 
  Shirt, 
  Wand2, 
  TrendingUp, 
  Newspaper, 
  Calendar, 
  Brain, 
  MessageCircle, 
  Menu, 
  X,
  ChevronDown,
  Sparkles
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";

const Navigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, signOut } = useAuth();

  if (location.pathname === "/auth") return null;

  const scrollToSection = (id: string) => {
    if (location.pathname !== "/") {
      navigate(`/#${id}`);
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const outfitTools = [
    { path: "/rate-swag", icon: Camera, label: "Outfit Rating (AI Scan)" },
    { path: "/outfit-generator", icon: Wand2, label: "Outfit Generator" },
  ];

  const wardrobeTools = [
    { path: "/wardrobe-intelligence", icon: Brain, label: "Wardrobe IQ" },
    { path: "/wardrobe", icon: Shirt, label: "Digital Wardrobe" },
    { path: "/swag-calendar", icon: Calendar, label: "Swag Calendar" },
  ];

  const trendTools = [
    { path: "/trend-explorer", icon: TrendingUp, label: "Trend Analyzer" },
    { path: "/trend-news", icon: Newspaper, label: "Trend News" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-black/80 border-b border-white/15 shadow-[0_4px_24px_rgba(0,0,0,0.8)] transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        {/* Logo */}
        <div 
          className="flex items-center gap-2.5 cursor-pointer group" 
          onClick={() => navigate("/")}
        >
          <div className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center font-serif font-bold text-sm shadow-[0_0_12px_rgba(255,255,255,0.4)]">
            👑
          </div>
          <span className="font-serif text-2xl sm:text-3xl font-normal text-white tracking-tight group-hover:opacity-90 transition-opacity drop-shadow-[0_2px_8px_rgba(0,0,0,1)]">
            SwagSlayer<sup className="text-xs font-sans tracking-normal font-light ml-0.5 opacity-80">®</sup>
          </span>
        </div>

        {/* Desktop Navigation Links - Organized into Categories */}
        <div className="hidden lg:flex items-center gap-6">
          {/* Outfits Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1.5 text-sm font-medium text-white/80 hover:text-white transition-colors cursor-pointer outline-none">
                <Wand2 className="h-4 w-4 text-white/60" />
                <span>Outfits</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 bg-black/95 backdrop-blur-xl border border-white/15 text-white p-1.5 shadow-2xl">
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/40">
                Outfits
              </div>
              {outfitTools.map((tool) => (
                <DropdownMenuItem 
                  key={tool.path}
                  onClick={() => navigate(tool.path)}
                  className="flex items-center gap-3 px-3 py-2.5 text-sm cursor-pointer rounded-md focus:bg-white/10 focus:text-white text-white/80 hover:text-white"
                >
                  <tool.icon className="h-4 w-4 text-white/70" />
                  <span>{tool.label}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Wardrobe Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1.5 text-sm font-medium text-white/80 hover:text-white transition-colors cursor-pointer outline-none">
                <Shirt className="h-4 w-4 text-white/60" />
                <span>Wardrobe</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 bg-black/95 backdrop-blur-xl border border-white/15 text-white p-1.5 shadow-2xl">
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/40">
                Wardrobe
              </div>
              {wardrobeTools.map((tool) => (
                <DropdownMenuItem 
                  key={tool.path}
                  onClick={() => navigate(tool.path)}
                  className="flex items-center gap-3 px-3 py-2.5 text-sm cursor-pointer rounded-md focus:bg-white/10 focus:text-white text-white/80 hover:text-white"
                >
                  <tool.icon className="h-4 w-4 text-white/70" />
                  <span>{tool.label}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Trends Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1.5 text-sm font-medium text-white/80 hover:text-white transition-colors cursor-pointer outline-none">
                <TrendingUp className="h-4 w-4 text-white/60" />
                <span>Trends</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 bg-black/95 backdrop-blur-xl border border-white/15 text-white p-1.5 shadow-2xl">
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/40">
                Trends
              </div>
              {trendTools.map((tool) => (
                <DropdownMenuItem 
                  key={tool.path}
                  onClick={() => navigate(tool.path)}
                  className="flex items-center gap-3 px-3 py-2.5 text-sm cursor-pointer rounded-md focus:bg-white/10 focus:text-white text-white/80 hover:text-white"
                >
                  <tool.icon className="h-4 w-4 text-white/70" />
                  <span>{tool.label}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Separate Dedicated Link: Swag Calendar */}
          <button
            onClick={() => navigate("/swag-calendar")}
            className="flex items-center gap-1.5 text-sm font-medium text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <Calendar className="h-4 w-4 text-purple-400" />
            <span>Swag Calendar</span>
          </button>

          {/* Dedicated AI Assistant Link: AI Style Buddy */}
          <button
            onClick={() => navigate("/fashion-buddy")}
            className="group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-400/30 hover:border-purple-400/60 text-white text-sm font-medium transition-all duration-300 hover:scale-105 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-pink-400 group-hover:rotate-12 transition-transform" />
            <span>AI Style Buddy</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <Button
              variant="ghost"
              onClick={async () => {
                await signOut();
                navigate("/");
              }}
              className="text-white/80 hover:text-white hover:bg-white/10 text-sm font-medium px-4 py-2 rounded-full transition-all cursor-pointer"
            >
              Log Out
            </Button>
          ) : (
            <>
              <Button
                variant="ghost"
                onClick={() => navigate("/auth")}
                className="text-white/80 hover:text-white hover:bg-white/10 text-sm font-medium px-4 py-2 rounded-full transition-all cursor-pointer"
              >
                Log In
              </Button>
              <Button
                onClick={() => navigate("/auth")}
                className="bg-white hover:bg-white/90 text-black font-medium text-sm px-5 py-2.5 rounded-full transition-all duration-300 hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.25)] cursor-pointer"
              >
                Sign Up
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="lg:hidden p-2.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-black/95 backdrop-blur-2xl px-4 sm:px-6 py-5 space-y-5 max-h-[85vh] overflow-y-auto">
          {/* Outfits Category */}
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40 font-semibold">Outfits</p>
            <div className="grid grid-cols-1 gap-1">
              {outfitTools.map((tool) => (
                <button
                  key={tool.path}
                  onClick={() => { navigate(tool.path); setMobileMenuOpen(false); }}
                  className="flex items-center gap-3 py-2 px-3 text-sm text-white/80 hover:text-white hover:bg-white/5 rounded-lg text-left"
                >
                  <tool.icon className="h-4 w-4 text-white/60" />
                  <span>{tool.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Wardrobe Category */}
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40 font-semibold">Wardrobe</p>
            <div className="grid grid-cols-1 gap-1">
              {wardrobeTools.map((tool) => (
                <button
                  key={tool.path}
                  onClick={() => { navigate(tool.path); setMobileMenuOpen(false); }}
                  className="flex items-center gap-3 py-2 px-3 text-sm text-white/80 hover:text-white hover:bg-white/5 rounded-lg text-left"
                >
                  <tool.icon className="h-4 w-4 text-white/60" />
                  <span>{tool.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Trends Category */}
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-white/40 font-semibold">Trends</p>
            <div className="grid grid-cols-1 gap-1">
              {trendTools.map((tool) => (
                <button
                  key={tool.path}
                  onClick={() => { navigate(tool.path); setMobileMenuOpen(false); }}
                  className="flex items-center gap-3 py-2 px-3 text-sm text-white/80 hover:text-white hover:bg-white/5 rounded-lg text-left"
                >
                  <tool.icon className="h-4 w-4 text-white/60" />
                  <span>{tool.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Dedicated Quick Access */}
          <div className="space-y-2 pt-3 border-t border-white/10">
            <p className="text-xs uppercase tracking-widest text-white/40 font-semibold">AI Assistant & Calendar</p>
            <button
              onClick={() => { navigate("/swag-calendar"); setMobileMenuOpen(false); }}
              className="w-full flex items-center gap-3 py-2.5 px-3 text-sm text-white hover:bg-white/10 rounded-lg text-left border border-purple-500/30"
            >
              <Calendar className="h-4 w-4 text-purple-400" />
              <span className="font-medium">Swag Calendar</span>
            </button>
            <button
              onClick={() => { navigate("/fashion-buddy"); setMobileMenuOpen(false); }}
              className="w-full flex items-center gap-3 py-2.5 px-3 text-sm text-white hover:bg-white/10 rounded-lg text-left bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-pink-500/30"
            >
              <Sparkles className="h-4 w-4 text-pink-400" />
              <span className="font-medium">AI Style Buddy</span>
            </button>
          </div>

          <div className="pt-4 flex flex-col gap-2.5 border-t border-white/10">
            {user ? (
              <Button
                variant="outline"
                onClick={async () => { 
                  await signOut(); 
                  setMobileMenuOpen(false); 
                  navigate("/");
                }}
                className="w-full border-white/20 text-white bg-white/5 hover:bg-white/10 font-medium py-3 rounded-full text-base"
              >
                Log Out
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={() => { navigate("/auth"); setMobileMenuOpen(false); }}
                  className="w-full border-white/20 text-white bg-white/5 hover:bg-white/10 font-medium py-3 rounded-full text-base"
                >
                  Log In
                </Button>
                <Button
                  onClick={() => { navigate("/auth"); setMobileMenuOpen(false); }}
                  className="w-full bg-white hover:bg-white/90 text-black font-medium py-3 rounded-full text-base shadow-xl"
                >
                  Sign Up
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;
