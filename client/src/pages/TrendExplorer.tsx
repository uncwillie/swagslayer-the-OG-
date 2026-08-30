import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Search, TrendingUp, MapPin, Loader2, Palette, ShoppingBag, CheckCircle2, XCircle, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type TrendItem = {
  name: string;
  percentage: number;
  description: string;
  inOutfit?: boolean;
  imageUrl?: string;
};

type OutfitAnalysis = {
  whatsTrending: string[];
  whatsMissing: string[];
  verdict: string;
};

type TrendData = {
  summary: string;
  trends: TrendItem[];
  topColors: string[];
  priceRange: string;
  whereToShop: string[];
  outfitMatchScore?: number;
  outfitAnalysis?: OutfitAnalysis;
};

const TrendExplorer = () => {
  const { toast } = useToast();
  const [style, setStyle] = useState("");
  const [city, setCity] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [trendData, setTrendData] = useState<TrendData | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const trendingStyles = [
    "Streetwear",
    "Formal",
    "Casual",
    "Athleisure",
    "Vintage",
    "Minimalist",
  ];

  const popularCities = [
    "Port Harcourt",
    "Lagos",
    "New York",
    "Paris",
    "Tokyo",
    "London",
    "Seoul",
    "Milan",
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyzeTrends = async () => {
    if (!style && !city) {
      toast({
        title: "Please specify",
        description: "Enter at least a style or city to analyze trends",
        variant: "destructive"
      });
      return;
    }

    setIsAnalyzing(true);
    setShowResults(false);
    setTrendData(null);

    try {
      const { data, error } = await supabase.functions.invoke('trend-analysis', {
        body: {
          style: style || "general fashion",
          city: city || "global",
          imageData: uploadedImage
        }
      });

      if (error) throw error;

      setTrendData(data);
      setShowResults(true);
      
      toast({
        title: "Trends analyzed!",
        description: "Check out the latest fashion insights below"
      });
    } catch (error) {
      console.error('Trend analysis error:', error);
      toast({
        title: "Analysis failed",
        description: "Could not analyze trends. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-4 flex items-center justify-center gap-3">
            <TrendingUp className="h-12 w-12" />
            Trend Explorer
          </h1>
          <p className="text-purple-200 text-lg">Discover what's hot in fashion worldwide</p>
        </div>

        <Card className="bg-white/10 backdrop-blur-lg border-white/20 p-6 mb-8">
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-white font-semibold mb-2 block">Style</label>
              <Input
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                placeholder="Enter style..."
                className="bg-white/10 border-white/20 text-white placeholder:text-purple-200"
              />
              <div className="flex flex-wrap gap-2 mt-3">
                {trendingStyles.map((s) => (
                  <Badge
                    key={s}
                    className="cursor-pointer bg-purple-500/20 hover:bg-purple-500/40 text-white border-purple-300/50"
                    onClick={() => setStyle(s)}
                  >
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <label className="text-white font-semibold mb-2 block flex items-center gap-2">
                <MapPin className="h-4 w-4 text-pink-400" />
                City (Search Any City Worldwide)
              </label>
              <Input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Type any city... Lagos, Tokyo, NYC, London..."
                className="bg-white/10 border-white/20 text-white placeholder:text-purple-200 text-lg py-3"
              />
              <p className="text-pink-200 text-xs mt-1">🌍 Enter any city to see local fashion trends</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {popularCities.map((c) => (
                  <Badge
                    key={c}
                    className="cursor-pointer bg-pink-500/20 hover:bg-pink-500/40 text-white border-pink-300/50"
                    onClick={() => setCity(c)}
                  >
                    <MapPin className="h-3 w-3 mr-1" />
                    {c}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="text-white font-semibold mb-2 block">Upload Outfit Image (Optional)</label>
            <div className="flex gap-2">
              <Input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="bg-white/10 border-white/20 text-white file:text-white"
              />
              {uploadedImage && (
                <Button
                  variant="outline"
                  onClick={() => setUploadedImage(null)}
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                >
                  Clear
                </Button>
              )}
            </div>
            {uploadedImage && (
              <img 
                src={uploadedImage} 
                alt="Uploaded outfit" 
                className="mt-3 rounded-lg max-h-40 object-cover"
                referrerPolicy="no-referrer"
              />
            )}
          </div>

          <Button 
            onClick={handleAnalyzeTrends}
            disabled={isAnalyzing}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing Trends...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Analyze Trends with AI
              </>
            )}
          </Button>
        </Card>

        <AnimatePresence>
          {showResults && trendData && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <TrendingUp className="h-8 w-8" />
                {uploadedImage ? "Your Fit vs " : "🔥 What's Hot in "}{city || "Global"} • {style || "All Styles"}
              </h2>
              
              {/* Big Swaggy Verdict - Only shows when image uploaded */}
              {uploadedImage && trendData.outfitMatchScore !== undefined && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <Card className="bg-gradient-to-br from-emerald-500/30 via-cyan-500/20 to-purple-500/30 backdrop-blur-lg border-white/20 p-8 text-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_70%)]" />
                    <div className="relative z-10">
                      <p className="text-white/60 text-sm uppercase tracking-widest mb-2">The Verdict</p>
                      <div className="flex items-center justify-center gap-4 mb-4">
                        <img 
                          src={uploadedImage} 
                          alt="Your outfit" 
                          className="w-24 h-24 rounded-xl object-cover border-2 border-white/30"
                          referrerPolicy="no-referrer"
                        />
                        <div className="text-left">
                          <div className="flex items-baseline gap-2">
                            <span className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-400 to-purple-400">
                              {trendData.outfitMatchScore}%
                            </span>
                          </div>
                          <p className="text-2xl font-bold text-white flex items-center gap-2">
                            <Sparkles className="h-5 w-5 text-yellow-400" />
                            {trendData.outfitMatchScore >= 80 ? "FIRE! 🔥" : 
                             trendData.outfitMatchScore >= 60 ? "Looking Good! ✨" :
                             trendData.outfitMatchScore >= 40 ? "Getting There 👀" : "Needs Work 💪"}
                          </p>
                        </div>
                      </div>
                      
                      {/* Visual Progress Bar for Trendiness */}
                      <div className="max-w-md mx-auto mb-4">
                        <div className="h-4 bg-white/10 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${trendData.outfitMatchScore}%` }}
                            transition={{ duration: 1, delay: 0.3 }}
                            className="h-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-purple-500 rounded-full"
                          />
                        </div>
                        <div className="flex justify-between text-xs text-white/50 mt-1">
                          <span>0%</span>
                          <span>50%</span>
                          <span>100%</span>
                        </div>
                      </div>
                      
                      {trendData.outfitAnalysis && (
                        <p className="text-white/80 text-lg italic">"{trendData.outfitAnalysis.verdict}"</p>
                      )}
                    </div>
                  </Card>
                </motion.div>
              )}

            {/* What's Hot vs What's Missing */}
            {uploadedImage && trendData.outfitAnalysis && (
              <div className="grid md:grid-cols-2 gap-4">
                <Card className="bg-emerald-500/20 backdrop-blur-lg border-emerald-400/30 p-5">
                  <h3 className="text-lg font-bold text-emerald-300 mb-3 flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5" /> What's Hot on You
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {trendData.outfitAnalysis.whatsTrending.map((item, idx) => (
                      <Badge key={idx} className="bg-emerald-500/40 text-white border-emerald-300/50 px-3 py-1">
                        ✓ {item}
                      </Badge>
                    ))}
                  </div>
                </Card>
                <Card className="bg-amber-500/20 backdrop-blur-lg border-amber-400/30 p-5">
                  <h3 className="text-lg font-bold text-amber-300 mb-3 flex items-center gap-2">
                    <XCircle className="h-5 w-5" /> Add These to Level Up
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {trendData.outfitAnalysis.whatsMissing.map((item, idx) => (
                      <Badge key={idx} className="bg-amber-500/40 text-white border-amber-300/50 px-3 py-1">
                        + {item}
                      </Badge>
                    ))}
                  </div>
                </Card>
              </div>
            )}
            
            {/* Summary Card */}
            <Card className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-lg border-white/20 p-6">
              <p className="text-white text-lg font-medium">{trendData.summary}</p>
            </Card>

            {/* City Trends with Images */}
            <Card className="bg-white/10 backdrop-blur-lg border-white/20 p-6">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5" /> 
                {city || "Global"} Trend Breakdown
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {trendData.trends?.map((trend, idx) => (
                  <Card key={idx} className="bg-white/5 border-white/10 overflow-hidden">
                    {/* Trend Image */}
                    {trend.imageUrl && (
                      <div className="aspect-[4/5] overflow-hidden">
                        <img 
                          src={trend.imageUrl} 
                          alt={trend.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                    <div className="p-4 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-white font-semibold text-sm flex items-center gap-2">
                          {trend.name}
                          {uploadedImage && trend.inOutfit !== undefined && (
                            trend.inOutfit ? (
                              <span className="text-emerald-400 text-xs font-bold">✓</span>
                            ) : null
                          )}
                        </span>
                        <span className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                          {trend.percentage}%
                        </span>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-700 ${
                            uploadedImage && trend.inOutfit 
                              ? 'bg-gradient-to-r from-emerald-500 to-cyan-500' 
                              : 'bg-gradient-to-r from-purple-500 to-pink-500'
                          }`}
                          style={{ width: `${trend.percentage}%` }}
                        />
                      </div>
                      <p className="text-purple-200 text-xs">{trend.description}</p>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>

            {/* Hot Colors & Where to Shop */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="bg-white/10 backdrop-blur-lg border-white/20 p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Palette className="h-5 w-5 text-pink-400" /> 🎨 Hot Colors Right Now
                </h3>
                <div className="flex flex-wrap gap-2">
                  {trendData.topColors?.map((color, idx) => (
                    <Badge key={idx} className="bg-gradient-to-r from-purple-500/40 to-pink-500/40 text-white border-purple-300/50 px-4 py-2 text-sm font-semibold">
                      {color}
                    </Badge>
                  ))}
                </div>
              </Card>
              <Card className="bg-white/10 backdrop-blur-lg border-white/20 p-6">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-emerald-400" /> 🛍️ Where to Cop
                </h3>
                <div className="flex flex-wrap gap-2 mb-3">
                  {trendData.whereToShop?.map((shop, idx) => (
                    <Badge key={idx} className="bg-gradient-to-r from-emerald-500/40 to-cyan-500/40 text-white border-emerald-300/50 px-4 py-2 text-sm font-semibold">
                      {shop}
                    </Badge>
                  ))}
                </div>
                <p className="text-purple-200 text-sm">
                  💰 Price Range: <span className="font-bold text-white">{trendData.priceRange}</span>
                </p>
              </Card>
            </div>

            {/* Disclaimer */}
            <div className="text-center py-4 border-t border-white/10">
              <p className="text-white/40 text-sm italic flex items-center justify-center gap-2">
                <span>⚠️</span>
                Note: The trend analyzer uses AI approximations and may not be 100% accurate. Fashion is subjective—rock your own style!
              </p>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
        {!showResults && !isAnalyzing && (
          <div className="text-center text-purple-200 py-12 bg-white/5 backdrop-blur-sm rounded-lg border border-white/10">
            <TrendingUp className="h-16 w-16 mx-auto mb-4 text-purple-300" />
            <p className="text-lg mb-2">AI-Powered Trend Analysis</p>
            <p className="text-sm text-purple-300">Select style and city, optionally upload an outfit image, then click "Analyze Trends with AI"</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrendExplorer;
