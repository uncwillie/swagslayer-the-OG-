import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Brain, Sparkles, TrendingUp, Palette, Layers, Star, Shirt } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CountrySelector from "@/components/CountrySelector";
import { CountryCode, getCountryConfig } from "@/lib/countrySlang";

type WardrobeItem = {
  id: string;
  image_url: string;
  item_type: string;
  color?: string;
  brand?: string;
  category?: string;
  style?: string;
  pattern?: string;
  material?: string;
};

type OutfitCombo = {
  items: { id: string; item_type: string; color: string; name: string }[];
  score: number;
  description: string;
  occasion?: string;
};

type WardrobeStats = {
  versatility: number;
  color_balance: number;
  trend_alignment: number;
  total_outfit_combinations: number;
};

type WardrobeVibe = {
  name: string;
  description: string;
};

type AnalysisResult = {
  top_outfit_combinations: OutfitCombo[];
  total_outfits_generated: number;
  wardrobe_stats: WardrobeStats;
  wardrobe_score: number;
  wardrobe_trend_percentage: number;
  wardrobe_vibe: WardrobeVibe;
};

const WardrobeIntelligence = () => {
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [countryCode, setCountryCode] = useState<CountryCode>("NG");
  const [slangToggle, setSlangToggle] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();
  const countryConfig = getCountryConfig(countryCode);

  useEffect(() => {
    fetchWardrobeItems();
  }, []);

  const fetchWardrobeItems = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/auth");
      return;
    }
    const { data, error } = await supabase.from("wardrobe_items").select("*");
    if (error) {
      console.error("Error fetching items:", error);
      return;
    }
    setWardrobeItems(data || []);
  };

  const handleAnalyze = async () => {
    if (wardrobeItems.length < 2) {
      toast({ title: "Add more items to your wardrobe first", variant: "destructive" });
      return;
    }

    setAnalyzing(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();

      const baseUrl = import.meta.env.VITE_SUPABASE_URL || "";
      const response = await fetch(
        `${baseUrl}/functions/v1/wardrobe-intelligence`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.access_token}`,
          },
          body: JSON.stringify({
            wardrobeItems: wardrobeItems.map((item) => ({
              id: item.id,
              item_type: item.item_type,
              color: item.color,
              brand: item.brand,
              category: item.category,
              style: item.style,
              pattern: item.pattern,
              material: item.material,
            })),
            countryCode,
            slangToggle,
          }),
        }
      );

      if (response.status === 429) {
        toast({ title: "Rate limit hit — try again in a moment", variant: "destructive" });
        return;
      }
      if (response.status === 402) {
        toast({ title: "AI credits exhausted. Please add credits.", variant: "destructive" });
        return;
      }
      if (!response.ok) throw new Error("Analysis failed");

      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
      toast({ title: slangToggle && countryConfig.hasSlang ? "🔥 Analysis don land!" : "Analysis complete!" });
    } catch (error: any) {
      console.error("Error:", error);
      toast({ title: "Error analyzing wardrobe", description: error.message, variant: "destructive" });
    } finally {
      setAnalyzing(false);
    }
  };

  const getItemById = (id: string) => wardrobeItems.find((item) => item.id === id);

  const getScoreColor = (score: number) => {
    if (score >= 8) return "text-green-400";
    if (score >= 6) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <div className="min-h-screen pt-20 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 flex items-center justify-center gap-3">
            <Brain className="h-10 w-10 md:h-12 md:w-12" />
            Wardrobe Intelligence
          </h1>
          <p className="text-purple-200 text-lg">AI-powered wardrobe analysis & outfit engine</p>
        </div>

        {/* Controls */}
        <Card className="bg-white/10 backdrop-blur-lg border-white/20 p-6 mb-8">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <CountrySelector value={countryCode} onChange={setCountryCode} />
            <div className="flex items-center gap-2">
              <span className="text-white text-sm">Slang</span>
              <Switch checked={slangToggle} onCheckedChange={setSlangToggle} />
            </div>
            <div className="flex-1" />
            <div className="text-purple-200 text-sm">{wardrobeItems.length} items in wardrobe</div>
            <Button
              onClick={handleAnalyze}
              disabled={analyzing || wardrobeItems.length < 2}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              {analyzing ? "Analyzing..." : "Analyze Wardrobe"}
            </Button>
          </div>
        </Card>

        {/* Results */}
        {result && (
          <div className="space-y-6">
            {/* Wardrobe Score & Vibe */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="bg-white/10 backdrop-blur-lg border-white/20 p-6">
                <h2 className="text-white text-xl font-bold mb-4 flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-400" />
                  Wardrobe Score
                </h2>
                <div className="text-center">
                  <div className="text-6xl font-black text-white mb-2">{result.wardrobe_score}</div>
                  <div className="text-purple-200 text-sm">out of 100</div>
                </div>
                <div className="mt-6 space-y-3">
                  <StatBar label="Versatility" value={result.wardrobe_stats.versatility} icon={<Layers className="h-4 w-4" />} />
                  <StatBar label="Color Balance" value={result.wardrobe_stats.color_balance} icon={<Palette className="h-4 w-4" />} />
                  <StatBar label="Trend Alignment" value={result.wardrobe_stats.trend_alignment} icon={<TrendingUp className="h-4 w-4" />} />
                </div>
                <div className="mt-4 text-center">
                  <span className="text-purple-200 text-sm">
                    {result.wardrobe_stats.total_outfit_combinations} possible combinations
                  </span>
                </div>
              </Card>

              <Card className="bg-white/10 backdrop-blur-lg border-white/20 p-6 flex flex-col justify-center">
                <h2 className="text-white text-xl font-bold mb-4 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-pink-400" />
                  Wardrobe Vibe
                </h2>
                <div className="text-center">
                  <Badge className="bg-gradient-to-r from-pink-500 to-purple-500 text-white text-2xl px-6 py-3 mb-4">
                    {result.wardrobe_vibe.name}
                  </Badge>
                  <p className="text-purple-100 text-lg italic">"{result.wardrobe_vibe.description}"</p>
                </div>
                <div className="mt-6 text-center">
                  <Badge variant="outline" className="text-purple-200 border-purple-300/30">
                    Trend Score: {result.wardrobe_trend_percentage}%
                  </Badge>
                </div>
              </Card>
            </div>

            {/* Outfit Combinations */}
            <div>
              <h2 className="text-white text-2xl font-bold mb-4 flex items-center gap-2">
                <Shirt className="h-6 w-6" />
                Top Outfit Combinations ({result.total_outfits_generated} generated)
              </h2>
              <div className="space-y-4">
                {result.top_outfit_combinations.map((outfit, index) => (
                  <Card key={index} className="bg-white/10 backdrop-blur-lg border-white/20 p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <span className="text-white font-bold text-lg">#{index + 1}</span>
                        {outfit.occasion && (
                          <Badge className="ml-3 bg-purple-500/30 text-purple-200">{outfit.occasion}</Badge>
                        )}
                      </div>
                      <span className={`text-2xl font-black ${getScoreColor(outfit.score)}`}>
                        {outfit.score}/10
                      </span>
                    </div>
                    <div className="grid grid-cols-3 md:grid-cols-5 gap-3 mb-3">
                      {outfit.items.map((outfitItem, i) => {
                        const fullItem = getItemById(outfitItem.id);
                        return (
                          <div key={i} className="rounded-lg overflow-hidden bg-black/20">
                            {fullItem?.image_url ? (
                              <img
                                src={fullItem.image_url}
                                alt={outfitItem.item_type}
                                className="w-full aspect-square object-cover"
                              />
                            ) : (
                              <div className="w-full aspect-square flex items-center justify-center bg-purple-500/20">
                                <Shirt className="h-8 w-8 text-purple-300" />
                              </div>
                            )}
                            <div className="p-1.5 text-center">
                              <p className="text-white text-xs font-semibold truncate">{outfitItem.name || outfitItem.item_type}</p>
                              {outfitItem.color && <p className="text-purple-300 text-[10px]">{outfitItem.color}</p>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-purple-100 text-sm">{outfit.description}</p>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!result && !analyzing && (
          <div className="text-center text-purple-200 py-16">
            <Brain className="h-20 w-20 mx-auto mb-4 text-purple-300/50" />
            <p className="text-xl mb-2">Ready to analyze your wardrobe</p>
            <p className="text-purple-300 text-sm">
              {wardrobeItems.length < 2
                ? "Add at least 2 items to your wardrobe first"
                : `${wardrobeItems.length} items ready for analysis`}
            </p>
          </div>
        )}

        {analyzing && (
          <div className="text-center text-purple-200 py-16">
            <Sparkles className="h-16 w-16 mx-auto mb-4 text-pink-400 animate-pulse" />
            <p className="text-xl">Analyzing your wardrobe...</p>
            <p className="text-purple-300 text-sm mt-2">Generating outfit combinations & scoring</p>
          </div>
        )}
      </div>
    </div>
  );
};

const StatBar = ({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) => (
  <div>
    <div className="flex items-center justify-between text-sm mb-1">
      <span className="text-purple-200 flex items-center gap-1.5">{icon}{label}</span>
      <span className="text-white font-semibold">{value}%</span>
    </div>
    <Progress value={value} className="h-2 bg-white/10" />
  </div>
);

export default WardrobeIntelligence;
