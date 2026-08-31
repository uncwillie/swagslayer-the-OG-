import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  User,
  MapPin,
  MessageSquare,
  Briefcase,
  ArrowRight,
  Smile,
  Building2,
  Lock,
  Loader2,
  AudioLines,
  Mail,
  Crown,
  Shirt,
  Footprints,
  Gem
} from "lucide-react";
import neonBg from "../assets/images/neon_swag_bg_1788084943282.jpg";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [shoeBrand, setShoeBrand] = useState("");
  const [clothingBrand, setClothingBrand] = useState("");
  const [accessoryBrand, setAccessoryBrand] = useState("");
  const [vibe, setVibe] = useState<"slang" | "pro">("slang");
  const { signIn, signUp, loading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isLogin) {
        await signIn(email, password);
        toast({ title: "Welcome back 🎉", description: "Ready to slay some outfits?" });
      } else {
        await signUp(email, password, "US", city, username, {
          shoes: shoeBrand,
          clothes: clothingBrand,
          accessories: accessoryBrand,
        });
        toast({ title: "You're in 🎉", description: "Welcome to the fam!" });
      }
      navigate("/home");
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Something went wrong",
        variant: "destructive",
      });
    }
  };

  const handleGoogle = async () => {
    toast({ title: "Google Login initiated" });
  };

  return (
    <div 
      className="min-h-screen font-sans flex flex-col items-center justify-center p-4 relative overflow-hidden bg-[#061114]"
    >
      <div className="w-full max-w-[420px] z-10 my-8">
        
        {/* Glassmorphism Card */}
        <div className="bg-[#061114]/80 backdrop-blur-md border border-[#29484b]/60 rounded-[2.5rem] p-6 sm:p-8 shadow-[0_0_80px_rgba(143,224,211,0.05)] relative overflow-hidden">
          
          {/* Subtle inner glows */}
          <div className="absolute -top-20 -left-20 w-40 h-40 bg-[#9bc8bb] opacity-10 blur-[60px] rounded-full pointer-events-none" />
          <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-[#9bc8bb] opacity-10 blur-[60px] rounded-full pointer-events-none" />

          {/* Logo & Headers */}
          <div className="text-center mb-8 relative z-10">
            <div className="flex justify-center mb-4">
              <div className="relative inline-block text-center flex flex-col items-center">
                <Crown size={24} className="text-[#9bc8bb] mb-1" strokeWidth={1.5} />
                <h1 
                  className="text-4xl md:text-5xl font-normal text-[#dce8e1]"
                  style={{ fontFamily: "'Instrument Serif', serif" }}
                >
                  SwagSlayer
                </h1>
              </div>
            </div>

            <h2 
              className="text-3xl font-normal leading-none mb-1 text-[#dce8e1] uppercase mt-6"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              {isLogin ? "WELCOME BACK." : "JOIN THE FAM."}
            </h2>
            <h2 
              className="text-3xl font-normal leading-none mb-4 uppercase text-[#91a3a3]"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              UNLOCK YOUR DRIP.
            </h2>

            <p className="text-xs text-[#91a3a3] mt-4 leading-relaxed font-medium">
              Step in. Stand out. Stay legendary.<br />
              This isn't just an app — <span className="text-[#9bc8bb]">it's a movement.</span>
            </p>
          </div>

          {/* Form */}
          <form className="space-y-5 relative z-10" onSubmit={handleSubmit}>
            
            {/* Username */}
            {!isLogin && (
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] uppercase text-[#9bc8bb] ml-1">
                  <User size={14} /> USERNAME
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your username"
                    required={!isLogin}
                    className="w-full bg-[#061114] border border-[#29484b] rounded-2xl py-4 px-5 text-[#dce8e1] font-mono text-sm placeholder:text-[#91a3a3]/50 focus:outline-none focus:ring-1 focus:ring-[#9bc8bb] transition-all"
                  />
                  <Smile size={18} className="absolute right-5 top-1/2 -translate-y-1/2 text-[#91a3a3]" />
                </div>
              </div>
            )}

            {/* Email */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] uppercase text-[#9bc8bb] ml-1">
                <Mail size={14} /> EMAIL
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="w-full bg-[#061114] border border-[#29484b] rounded-2xl py-4 px-5 text-[#dce8e1] font-mono text-sm placeholder:text-[#91a3a3]/50 focus:outline-none focus:ring-1 focus:ring-[#9bc8bb] transition-all"
                />
                <Mail size={18} className="absolute right-5 top-1/2 -translate-y-1/2 text-[#91a3a3]" />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] uppercase text-[#9bc8bb] ml-1">
                <Lock size={14} /> PASSWORD
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full bg-[#061114] border border-[#29484b] rounded-2xl py-4 px-5 text-[#dce8e1] font-mono text-sm placeholder:text-[#91a3a3]/50 focus:outline-none focus:ring-1 focus:ring-[#9bc8bb] transition-all"
                />
                <Lock size={18} className="absolute right-5 top-1/2 -translate-y-1/2 text-[#91a3a3]" />
              </div>
            </div>

            {/* City */}
            {!isLogin && (
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] uppercase text-[#9bc8bb] ml-1">
                  <MapPin size={14} /> CITY
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Where you reppin' from?"
                    required={!isLogin}
                    className="w-full bg-[#061114] border border-[#29484b] rounded-2xl py-4 px-5 text-[#dce8e1] font-mono text-sm placeholder:text-[#91a3a3]/50 focus:outline-none focus:ring-1 focus:ring-[#9bc8bb] transition-all"
                  />
                  <Building2 size={18} className="absolute right-5 top-1/2 -translate-y-1/2 text-[#91a3a3]" />
                </div>
              </div>
            )}

            {!isLogin && (
              <>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] uppercase text-[#9bc8bb] ml-1">
                    <Footprints size={14} /> FAVORITE SHOE BRAND
                  </label>
                  <input
                    type="text"
                    value={shoeBrand}
                    onChange={(e) => setShoeBrand(e.target.value)}
                    placeholder="Nike, Adidas, Asics…"
                    required={!isLogin}
                    className="w-full bg-[#061114] border border-[#29484b] rounded-2xl py-4 px-5 text-[#dce8e1] font-mono text-sm placeholder:text-[#91a3a3]/50 focus:outline-none focus:ring-1 focus:ring-[#9bc8bb] transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] uppercase text-[#9bc8bb] ml-1">
                    <Shirt size={14} /> FAVORITE CLOTHING BRAND
                  </label>
                  <input
                    type="text"
                    value={clothingBrand}
                    onChange={(e) => setClothingBrand(e.target.value)}
                    placeholder="Zara, Stüssy, Fear of God…"
                    required={!isLogin}
                    className="w-full bg-[#061114] border border-[#29484b] rounded-2xl py-4 px-5 text-[#dce8e1] font-mono text-sm placeholder:text-[#91a3a3]/50 focus:outline-none focus:ring-1 focus:ring-[#9bc8bb] transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] uppercase text-[#9bc8bb] ml-1">
                    <Gem size={14} /> FAVORITE ACCESSORY BRAND
                  </label>
                  <input
                    type="text"
                    value={accessoryBrand}
                    onChange={(e) => setAccessoryBrand(e.target.value)}
                    placeholder="Casio, Chrome Hearts…"
                    required={!isLogin}
                    className="w-full bg-[#061114] border border-[#29484b] rounded-2xl py-4 px-5 text-[#dce8e1] font-mono text-sm placeholder:text-[#91a3a3]/50 focus:outline-none focus:ring-1 focus:ring-[#9bc8bb] transition-all"
                  />
                </div>
              </>
            )}

            {/* Vibe Check */}
            {!isLogin && (
              <div className="space-y-2 pt-2">
                <label className="flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] uppercase text-[#9bc8bb] ml-1">
                  <AudioLines size={14} /> VIBE CHECK
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setVibe("slang")}
                    className={`flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 border ${
                      vibe === "slang"
                        ? "bg-[#9bc8bb] border-[#9bc8bb] text-[#061114] shadow-[0_0_15px_rgba(155,200,187,0.2)]"
                        : "bg-[#061114] border-[#29484b] text-[#91a3a3] hover:border-[#9bc8bb]/50"
                    }`}
                  >
                    <MessageSquare size={18} className={vibe === "slang" ? "text-[#061114]" : "text-[#91a3a3]"} />
                    <div className="text-left">
                      <p className="text-[12px] font-mono tracking-widest leading-none mb-1">SLANG</p>
                      <p className={`text-[10px] font-mono leading-tight ${vibe === "slang" ? "text-[#061114]/90" : "text-[#91a3a3]/70"}`}>Street smart, lingo sharp</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVibe("pro")}
                    className={`flex items-center gap-3 py-3 px-4 rounded-xl transition-all duration-300 border ${
                      vibe === "pro"
                        ? "bg-[#9bc8bb] border-[#9bc8bb] text-[#061114] shadow-[0_0_15px_rgba(155,200,187,0.2)]"
                        : "bg-[#061114] border-[#29484b] text-[#91a3a3] hover:border-[#9bc8bb]/50"
                    }`}
                  >
                    <Briefcase size={18} className={vibe === "pro" ? "text-[#061114]" : "text-[#91a3a3]"} />
                    <div className="text-left">
                      <p className="text-[12px] font-mono tracking-widest leading-none mb-1">PRO</p>
                      <p className={`text-[10px] font-mono leading-tight ${vibe === "pro" ? "text-[#061114]/90" : "text-[#91a3a3]/70"}`}>Smooth, sharp, & elite</p>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Location Access Info */}
            {!isLogin && (
              <div className="space-y-2 pt-2">
                <div className="p-3 bg-[#111c1d] border border-[#29484b] rounded-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                    <MapPin size={48} />
                  </div>
                  <div className="flex items-start gap-3 relative z-10">
                    <MapPin size={16} className="text-[#9bc8bb] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[12px] font-mono text-[#dce8e1] mb-1 leading-tight tracking-wide">LOCATION ACCESS</p>
                      <p className="text-[10px] text-[#91a3a3] leading-relaxed">
                        We will ask for your location to generate accurate weather-based fits. 
                        If blocked, we'll use a random weather fallback. Once allowed, it's remembered unless changed in your browser settings.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#dce8e1] hover:bg-white py-4 mt-6 rounded-xl text-2xl text-[#061114] flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(220,232,225,0.1)]"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>{isLogin ? "SIGN IN" : "JOIN THE FAM"} <ArrowRight size={18} /></>
              )}
            </button>

            <div className="flex items-center gap-4 my-6">
              <div className="h-[1px] flex-1 bg-[#29484b]" />
              <span className="text-[10px] text-[#91a3a3]">OR</span>
              <div className="h-[1px] flex-1 bg-[#29484b]" />
            </div>

            {/* Google Auth */}
            <button
              type="button"
              onClick={handleGoogle}
              className="w-full bg-transparent border border-[#29484b] hover:bg-[#29484b]/30 py-4 rounded-xl font-bold text-xs text-[#dce8e1] flex items-center justify-center gap-3 transition-all"
            >
              <img
                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/action/google.svg"
                className="w-4 h-4 bg-white rounded-full p-0.5"
                alt="Google"
              />
              CONTINUE WITH GOOGLE
            </button>
          </form>

          <div className="mt-8 text-center relative z-10">
            <p className="text-[12px] text-[#91a3a3]">
              {isLogin ? "Don't have an account? " : "Already got an account? "}
              <span
                onClick={() => setIsLogin(!isLogin)}
                className="text-[#9bc8bb] hover:underline cursor-pointer font-bold"
              >
                {isLogin ? "SIGN UP" : "SIGN IN"}
              </span>
            </p>
          </div>
        </div>

        {/* Footer Features */}
        <div className="grid grid-cols-3 gap-2 mt-8 text-center relative z-10 px-4">
          <div>
            <div className="mx-auto w-8 h-8 rounded-full border border-[#9bc8bb] flex items-center justify-center mb-2 shadow-[0_0_10px_rgba(155,200,187,0.1)]">
              <User size={14} className="text-[#9bc8bb]" />
            </div>
            <p className="text-[9px] font-bold text-[#dce8e1] mb-1">REAL ONES ONLY</p>
            <p className="text-[8px] text-[#91a3a3] leading-tight">Exclusive drops.<br/>Exclusive people.</p>
          </div>
          <div>
            <div className="mx-auto w-8 h-8 rounded-full border border-[#9bc8bb] flex items-center justify-center mb-2 shadow-[0_0_10px_rgba(155,200,187,0.1)]">
              <Lock size={14} className="text-[#9bc8bb]" />
            </div>
            <p className="text-[9px] font-bold text-[#dce8e1] mb-1">UNLOCK DRIP</p>
            <p className="text-[8px] text-[#91a3a3] leading-tight">Access limited<br/>gear & collabs.</p>
          </div>
          <div>
            <div className="mx-auto w-8 h-8 rounded-full border border-[#9bc8bb] flex items-center justify-center mb-2 shadow-[0_0_10px_rgba(155,200,187,0.1)]">
              <Crown size={14} className="text-[#9bc8bb]" />
            </div>
            <p className="text-[9px] font-bold text-[#dce8e1] mb-1">STAY LIT</p>
            <p className="text-[8px] text-[#91a3a3] leading-tight">Updates. Events.<br/>Energy. Always.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
