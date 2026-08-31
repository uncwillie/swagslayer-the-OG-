import { useState, useEffect } from "react";
import { MapPin, Shirt, Footprints, Gem, Save, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/use-toast";

const Settings = () => {
  const { profile, updateProfile, loading } = useAuth();
  const { toast } = useToast();
  const [city, setCity] = useState(profile?.city || "");
  const [shoes, setShoes] = useState(profile?.favorite_shoe_brand || "");
  const [clothes, setClothes] = useState(profile?.favorite_clothing_brand || "");
  const [accessories, setAccessories] = useState(profile?.favorite_accessory_brand || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setCity(profile?.city || "");
    setShoes(profile?.favorite_shoe_brand || "");
    setClothes(profile?.favorite_clothing_brand || "");
    setAccessories(profile?.favorite_accessory_brand || "");
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim()) {
      toast({ title: "City required", description: "We use your city for trends, fits, and shopping.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        city: city.trim(),
        favorite_shoe_brand: shoes.trim(),
        favorite_clothing_brand: clothes.trim(),
        favorite_accessory_brand: accessories.trim(),
      });
      toast({ title: "Saved", description: "City and brands now feed Trend News, Analyzer, Outfit Generator, and Smart Matches." });
    } finally {
      setSaving(false);
    }
  };

  const fieldClass =
    "w-full bg-[#0a1518] border border-[#29484b] rounded-2xl py-3.5 px-4 text-[#dce8e1] text-sm placeholder:text-[#91a3a3]/50 focus:outline-none focus:ring-1 focus:ring-[#86e6d8]";

  return (
    <div className="min-h-screen bg-[#061114] text-[#dce8e1] p-4 lg:p-8">
      <div className="max-w-xl mx-auto">
        <h1 className="text-4xl font-serif text-white mb-2">Settings</h1>
        <p className="text-[#91a3a3] mb-8">
          Change these if you travel or switch brands. Everywhere else in the app reads them automatically.
        </p>

        <form onSubmit={handleSave} className="bg-[#0a1518] border border-[#29484b] rounded-3xl p-6 md:p-8 space-y-5">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] uppercase text-[#86e6d8]">
              <MapPin size={14} /> City you repping
            </label>
            <input className={fieldClass} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Lagos, London, New York…" required />
            <p className="text-xs text-[#91a3a3]">Used by Trend Analyzer, Trend News, Outfit Generator, and Smart Matches.</p>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] uppercase text-[#86e6d8]">
              <Footprints size={14} /> Favorite shoe brand
            </label>
            <input className={fieldClass} value={shoes} onChange={(e) => setShoes(e.target.value)} placeholder="Nike, Adidas, Asics…" />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] uppercase text-[#86e6d8]">
              <Shirt size={14} /> Favorite clothing brand
            </label>
            <input className={fieldClass} value={clothes} onChange={(e) => setClothes(e.target.value)} placeholder="Zara, Stüssy, Fear of God…" />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] uppercase text-[#86e6d8]">
              <Gem size={14} /> Favorite accessory brand
            </label>
            <input className={fieldClass} value={accessories} onChange={(e) => setAccessories(e.target.value)} placeholder="Casio, Chrome Hearts, Polaroid…" />
          </div>

          <button
            type="submit"
            disabled={saving || loading}
            className="w-full h-12 rounded-xl bg-[#86e6d8] text-[#061114] font-medium flex items-center justify-center gap-2 hover:bg-white transition-colors disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save preferences
          </button>
        </form>
      </div>
    </div>
  );
};

export default Settings;
