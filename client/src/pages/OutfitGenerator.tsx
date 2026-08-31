import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Wand2, Sparkles, CloudRain, Sun, Wind, Share2, ThermometerSun, ShoppingBag, Shuffle, Globe, AlertCircle, ExternalLink, Image as ImageIcon, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

type WardrobeItem = {
  id: string;
  image_url: string;
  item_type: string;
  color?: string;
  brand?: string;
  material?: string;
  style?: string;
};

type WeatherData = { temp: number; description: string; humidity: number; feels_like: number; city: string };
type Outfit = { items: string[]; name: string; tips: string; weather_note?: string; vibe_score?: number; preview_prompt?: string };
type ShoppingItem = {
  item_type: string;
  description: string;
  why: string;
  search_query: string;
  links: { name: string; url: string }[];
};
type InternetOutfit = {
  outfit_name: string;
  description: string;
  styling_tips: string;
  shopping_items: ShoppingItem[];
  preview_prompt?: string;
};

const VIBE_PRESETS = ["Sassy", "Chill", "Bold", "Minimal", "Sporty", "Elegant", "Streetwear", "Romantic"];
const EVENT_PRESETS = ["Date Night", "Owambe", "Office", "Brunch", "Club", "Wedding Guest", "Casual Outing", "Church"];

const OutfitGenerator = () => {
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
  const [vibe, setVibe] = useState("");
  const [event, setEvent] = useState("");
  const [customDescription, setCustomDescription] = useState("");
  const [generating, setGenerating] = useState(false);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [internetOutfit, setInternetOutfit] = useState<InternetOutfit | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [userCity, setUserCity] = useState("Lagos");
  const [unfulfilled, setUnfulfilled] = useState<{ reason: string; missing: string[] } | null>(null);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [previewLoading, setPreviewLoading] = useState<Record<string, boolean>>({});
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => { fetchUserData(); }, []);

  const fetchUserData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate("/auth"); return; }
    const [itemsRes, profileRes] = await Promise.all([
      supabase.from("wardrobe_items").select("*"),
      supabase.from("user_profiles").select("city").eq("user_id", user.id).maybeSingle(),
    ]);
    if (itemsRes.data) setWardrobeItems(itemsRes.data);
    if (profileRes.data?.city) setUserCity(profileRes.data.city);
  };

  const callGenerate = async (mode: "wardrobe" | "alternative" | "internet") => {
    if (!vibe && !event && !customDescription.trim()) {
      toast({ title: "Fill at least one field!", description: "Pick a vibe, event, or describe your outfit.", variant: "destructive" });
      return;
    }
    setGenerating(true);
    setUnfulfilled(null);
    if (mode !== "internet") setInternetOutfit(null);
    if (mode === "internet") setOutfits([]);

    try {
      const { data, error } = await supabase.functions.invoke("generate-outfit", {
        body: {
          wardrobeItems, vibe, event, customDescription, mode,
          city: userCity, slangEnabled: true, countryCode: "NG",
        },
      });
      if (error) throw error;
      if (data.weather) setWeather(data.weather);

      if (mode === "internet") {
        setInternetOutfit(data.internet_outfit || null);
        toast({ title: "Shopping list ready! 🛍️" });
      } else if (data.canFulfill === false) {
        setOutfits([]);
        setUnfulfilled({ reason: data.reason || "Wardrobe can't satisfy this request.", missing: data.missing_items || [] });
      } else {
        setOutfits(data.outfits || []);
        toast({ title: "Outfits generated! 🔥" });
      }
    } catch (err: any) {
      console.error(err);
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

  const getItemById = (id: string) => wardrobeItems.find((item) => item.id === id);

  const getWeatherIcon = () => {
    if (!weather) return <Sun className="h-5 w-5" />;
    const desc = weather.description.toLowerCase();
    if (desc.includes("rain") || desc.includes("drizzle")) return <CloudRain className="h-5 w-5" />;
    if (desc.includes("wind")) return <Wind className="h-5 w-5" />;
    return <Sun className="h-5 w-5" />;
  };

  const handleShare = (outfit: Outfit) => {
    const text = `Check my SwagSlayer fit: "${outfit.name}" 🔥\n${outfit.tips}`;
    if (navigator.share) navigator.share({ title: "SwagSlayer Outfit", text });
    else { navigator.clipboard.writeText(text); toast({ title: "Copied! 📋" }); }
  };

  const visualize = async (key: string, prompt?: string) => {
    if (!prompt || previews[key] || previewLoading[key]) return;
    setPreviewLoading((p) => ({ ...p, [key]: true }));
    try {
      const { data, error } = await supabase.functions.invoke("visualize-outfit", { body: { prompt } });
      if (error) throw error;
      if (data?.image_url) setPreviews((p) => ({ ...p, [key]: data.image_url }));
      else throw new Error(data?.error || "No image returned");
    } catch (err: any) {
      toast({ title: "Couldn't generate preview", description: err.message, variant: "destructive" });
    } finally {
      setPreviewLoading((p) => ({ ...p, [key]: false }));
    }
  };

  return (
    <div className="flex-1 w-full min-h-[calc(100vh-80px)] bg-[#060b0c] text-[#f4f8f6] p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-[#f4f8f6] mb-2 flex items-center justify-center gap-3">
            <Wand2 className="h-10 w-10 text-[#86e6d8]" /> Outfit Generator
          </h1>
          <p className="text-[#879493] text-lg">Pick a vibe, event, or describe your dream fit</p>
        </div>

        {weather && (
          <Card className="bg-[#0b1213] border-[#29484b] p-4 mb-6 flex items-center gap-4">
            <div className="flex items-center gap-2 text-[#86e6d8]">{getWeatherIcon()}<ThermometerSun className="h-5 w-5" /></div>
            <div>
              <p className="text-[#f4f8f6] font-semibold">{weather.city} — {weather.temp}°C, {weather.description}</p>
              <p className="text-[#879493] text-sm">Feels like {weather.feels_like}°C • Humidity {weather.humidity}%</p>
            </div>
          </Card>
        )}

        {/* Three Input Outlets */}
        <Card className="bg-[#0b1213] border-[#29484b] p-4 md:p-6 mb-6 space-y-6 shadow-2xl">
          {/* Vibe */}
          <div>
            <label className="text-sm font-bold text-[#f4f8f6] mb-3 block flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#86e6d8]" /> 1. Vibe
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {VIBE_PRESETS.map((v) => (
                <button key={v} onClick={() => setVibe(vibe === v ? "" : v)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    vibe === v ? "bg-[#86e6d8] text-[#060b0c] border-[#86e6d8]" : "bg-[#111c1d] text-[#f4f8f6] border-[#29484b] hover:border-[#86e6d8]"
                  }`}>{v}</button>
              ))}
            </div>
            <Input value={vibe} onChange={(e) => setVibe(e.target.value)} placeholder="Or type your own vibe..." className="bg-[#111c1d] border-[#29484b] text-white focus-visible:ring-[#86e6d8] focus-visible:border-[#86e6d8] placeholder:text-[#879493] py-5" />
          </div>

          {/* Event */}
          <div>
            <label className="text-sm font-bold text-[#f4f8f6] mb-3 block flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-[#86e6d8]" /> 2. Event / Occasion
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {EVENT_PRESETS.map((e) => (
                <button key={e} onClick={() => setEvent(event === e ? "" : e)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    event === e ? "bg-[#86e6d8] text-[#060b0c] border-[#86e6d8]" : "bg-[#111c1d] text-[#f4f8f6] border-[#29484b] hover:border-[#86e6d8]"
                  }`}>{e}</button>
              ))}
            </div>
            <Input value={event} onChange={(e) => setEvent(e.target.value)} placeholder="Or type the event..." className="bg-[#111c1d] border-[#29484b] text-white focus-visible:ring-[#86e6d8] focus-visible:border-[#86e6d8] placeholder:text-[#879493] py-5" />
          </div>

          {/* Custom description */}
          <div>
            <label className="text-sm font-bold text-[#f4f8f6] mb-3 block flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-[#86e6d8]" /> 3. Describe in Detail (optional)
            </label>
            <Textarea
              value={customDescription}
              onChange={(e) => setCustomDescription(e.target.value)}
              placeholder="e.g., I want a beige two-piece linen set with white sneakers, gold chain, and a small cross-body bag for a beach brunch..."
              rows={3}
              className="bg-[#111c1d] border-[#29484b] text-white focus-visible:ring-[#86e6d8] focus-visible:border-[#86e6d8] placeholder:text-[#879493] resize-none"
            />
          </div>

          <p className="text-xs text-[#879493]">Fill any one — or combine all three for the best results.</p>

          <Button onClick={() => callGenerate("wardrobe")} disabled={generating}
            className="w-full bg-[#86e6d8] text-[#060b0c] hover:bg-[#61d6c7] py-6 text-base font-bold transition-all">
            <Sparkles className="mr-2 h-5 w-5" />
            {generating ? "Cooking..." : "Generate Drip"}
          </Button>
        </Card>

        {/* Unfulfilled fallback */}
        {unfulfilled && (
          <Card className="bg-card border-2 border-destructive/40 p-5 mb-6">
            <div className="flex items-start gap-3 mb-4">
              <AlertCircle className="h-6 w-6 text-destructive flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-foreground mb-1">Wardrobe can't fully match this request</h3>
                <p className="text-muted-foreground text-sm">{unfulfilled.reason}</p>
                {unfulfilled.missing.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm text-foreground font-semibold">Missing pieces:</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {unfulfilled.missing.map((m, i) => (
                        <span key={i} className="bg-muted text-foreground px-2 py-1 rounded text-xs">{m}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button onClick={() => callGenerate("alternative")} disabled={generating} variant="outline" className="border-primary text-primary hover:bg-primary/10">
                <Shuffle className="mr-2 h-4 w-4" /> Generate Closest Alternative
              </Button>
              <Button onClick={() => callGenerate("internet")} disabled={generating} className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                <Globe className="mr-2 h-4 w-4" /> Find From the Internet
              </Button>
            </div>
          </Card>
        )}

        {/* Wardrobe outfits */}
        <div className="space-y-6">
          {outfits.map((outfit, index) => (
            <Card key={index} className="bg-[#0b1213] border-[#29484b] p-4 md:p-6 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl md:text-2xl font-bold text-[#f4f8f6]">{outfit.name}</h3>
                <div className="flex items-center gap-2">
                  {outfit.vibe_score && (
                    <span className="bg-[#86e6d8]/10 text-[#86e6d8] px-3 py-1 rounded-full text-sm font-bold border border-[#86e6d8]/30">{outfit.vibe_score}/100</span>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => handleShare(outfit)} className="text-[#879493] hover:text-[#86e6d8]">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                {outfit.items.map((itemId) => {
                  const item = getItemById(itemId);
                  if (!item) return null;
                  return (
                    <div key={itemId} className="rounded-lg overflow-hidden bg-[#111c1d] border border-[#29484b]">
                      <img src={item.image_url} alt={item.item_type} className="w-full aspect-square object-cover" referrerPolicy="no-referrer" />
                      <div className="p-2 text-center">
                        <p className="text-[#f4f8f6] font-semibold text-sm">{item.item_type}</p>
                        {item.color && <p className="text-[#879493] text-xs">{item.color}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
              {outfit.weather_note && (
                <div className="bg-[#86e6d8]/10 border border-[#86e6d8]/20 p-3 rounded-lg mb-3">
                  <p className="text-[#86e6d8] text-sm font-semibold flex items-center gap-2">{getWeatherIcon()} Weather Match</p>
                  <p className="text-[#f4f8f6] text-sm mt-1">{outfit.weather_note}</p>
                </div>
              )}
              <div className="bg-[#111c1d] border border-[#29484b] p-3 rounded-lg">
                <p className="text-[#86e6d8] font-semibold mb-1 text-sm">💡 Styling Tips</p>
                <p className="text-[#f4f8f6] text-sm">{outfit.tips}</p>
              </div>

              {/* End-product visual preview */}
              <div className="mt-4">
                {previews[`w-${index}`] ? (
                  <div className="rounded-lg overflow-hidden border border-[#86e6d8]/30">
                    <img src={previews[`w-${index}`]} alt={`${outfit.name} preview`} className="w-full object-cover" referrerPolicy="no-referrer" />
                    <p className="text-xs text-[#879493] p-2 text-center bg-[#111c1d]">AI-generated visual of the end look</p>
                  </div>
                ) : (
                  <Button
                    onClick={() => visualize(`w-${index}`, outfit.preview_prompt)}
                    disabled={!outfit.preview_prompt || previewLoading[`w-${index}`]}
                    variant="outline"
                    className="w-full bg-[#111c1d] border-[#29484b] text-[#86e6d8] hover:bg-[#86e6d8]/10 hover:border-[#86e6d8]/50"
                  >
                    {previewLoading[`w-${index}`] ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Visualizing the look...</>
                    ) : (
                      <><ImageIcon className="mr-2 h-4 w-4" /> See End Product</>
                    )}
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>

        {/* Internet outfit (shopping suggestions) */}
        {internetOutfit && (
          <Card className="bg-card border-border p-4 md:p-6 mt-6">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="h-6 w-6 text-secondary" />
              <h3 className="text-2xl font-bold text-primary">{internetOutfit.outfit_name}</h3>
            </div>
            <p className="text-muted-foreground mb-4">{internetOutfit.description}</p>
            <p className="text-sm font-bold text-foreground mb-3">🛍️ Items to buy:</p>
            <div className="space-y-4">
              {internetOutfit.shopping_items.map((item, i) => (
                <div key={i} className="border border-border rounded-lg p-4 bg-muted/30">
                  <h4 className="font-bold text-foreground">{item.item_type}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                  <p className="text-sm text-primary mt-2"><span className="font-semibold">Why:</span> {item.why}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {item.links.map((link, j) => (
                      <a key={j} href={link.url} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded-full text-xs font-medium hover:bg-primary/20 transition">
                        {link.name} <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-secondary/20 border border-secondary/30 p-3 rounded-lg mt-4">
              <p className="text-secondary font-semibold mb-1 text-sm">💡 How to wear it</p>
              <p className="text-foreground text-sm">{internetOutfit.styling_tips}</p>
            </div>

            {/* End-product visual preview */}
            <div className="mt-4">
              {previews["internet"] ? (
                <div className="rounded-lg overflow-hidden border border-primary/30">
                  <img src={previews["internet"]} alt={`${internetOutfit.outfit_name} preview`} className="w-full object-cover" referrerPolicy="no-referrer" />
                  <p className="text-xs text-muted-foreground p-2 text-center bg-muted/40">AI-generated visual of the end look</p>
                </div>
              ) : (
                <Button
                  onClick={() => visualize("internet", internetOutfit.preview_prompt)}
                  disabled={!internetOutfit.preview_prompt || previewLoading["internet"]}
                  variant="outline"
                  className="w-full border-primary/40 text-primary hover:bg-primary/10"
                >
                  {previewLoading["internet"] ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Visualizing the look...</>
                  ) : (
                    <><ImageIcon className="mr-2 h-4 w-4" /> See End Product</>
                  )}
                </Button>
              )}
            </div>
          </Card>
        )}

        {outfits.length === 0 && !internetOutfit && !unfulfilled && !generating && (
          <div className="text-center text-muted-foreground py-16">
            <Wand2 className="h-16 w-16 mx-auto mb-4 text-primary/40" />
            <p className="text-lg">Pick a vibe, event, or describe your fit! 🍳</p>
          </div>
        )}

        {generating && (
          <div className="text-center text-primary py-16 animate-pulse">
            <Sparkles className="h-16 w-16 mx-auto mb-4" />
            <p className="text-lg font-bold">SwagSlayer dey cook... 🔥</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OutfitGenerator;
