import { useState, useRef, useEffect } from "react";
import { ChevronDown, Upload, Shirt, Sparkles, Loader2, MapPin, ShoppingBag, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { brandListFromProfile, useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";

type OutfitPart = {
  name: string;
  score: number;
  feedback: string;
};

type ShopPlace = {
  name: string;
  area: string;
  priceRange: string;
  why: string;
  link: string;
};

type TrendItem = {
  name: string;
  imageKeyword: string;
};

type TrendData = {
  overallTrendiness: number;
  overallFeedback: string;
  outfitParts: OutfitPart[];
  shopPlaces: ShopPlace[];
  trendingNow: TrendItem[];
};

const defaultImage = "https://images.unsplash.com/photo-1550614000-4b95d466f128?w=800&auto=format&fit=crop&q=80";

const dummyImages = [
  "https://images.unsplash.com/photo-1520975954732-57dd22299614?w=400&q=80",
  "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=400&q=80",
  "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&q=80",
  "https://images.unsplash.com/photo-1618244972963-dbee1a7edc95?w=400&q=80"
];

const CITY_SHOPS: Record<string, ShopPlace[]> = {
  "New York": [
    { name: "Kith", area: "SoHo / online", priceRange: "$$–$$$", why: "NYC streetwear drops and exclusive sneakers.", link: "https://kith.com" },
    { name: "SSENSE", area: "Ships to NYC", priceRange: "$$–$$$", why: "Designer-to-street mix with fast trend turnaround.", link: "https://www.ssense.com" },
    { name: "A Bathing Ape NYC", area: "SoHo", priceRange: "$$$", why: "City-core graphic pieces and outerwear.", link: "https://bape.com" },
  ],
  Lagos: [
    { name: "Jumia Fashion", area: "Lagos / nationwide", priceRange: "$–$$", why: "Fast access to street staples across the city.", link: "https://www.jumia.com.ng" },
    { name: "Slayleke", area: "Lagos", priceRange: "$$", why: "Local labels that match Lagos street energy.", link: "https://slayleke.com" },
    { name: "CoolX", area: "Lekki / online", priceRange: "$$", why: "Trending sneakers and statement fits for the city.", link: "https://www.instagram.com/explore/tags/lagosfashion/" },
  ],
  Paris: [
    { name: "The Frankie Shop", area: "Paris / online", priceRange: "$$$", why: "Relaxed tailoring that owns Paris right now.", link: "https://www.thefrankieshop.com" },
    { name: "Galeries Lafayette", area: "Haussmann", priceRange: "$$–$$$", why: "One roof for runway-adjacent everyday pieces.", link: "https://www.galerieslafayette.com" },
    { name: "Sandro", area: "Paris", priceRange: "$$$", why: "French-cut layers and elevated street silhouettes.", link: "https://www.sandro-paris.com" },
  ],
  Tokyo: [
    { name: "BEAMS", area: "Shibuya / Harajuku", priceRange: "$$–$$$", why: "Tokyo's pulse for layered street and workwear.", link: "https://www.beams.co.jp" },
    { name: "United Arrows", area: "Tokyo", priceRange: "$$$", why: "Clean Japanese tailoring with trend-right cuts.", link: "https://store.united-arrows.co.jp" },
    { name: "ZOZOTOWN", area: "Japan-wide", priceRange: "$–$$$", why: "Fast local inventory for whatever is moving in the city.", link: "https://zozo.jp" },
  ],
  London: [
    { name: "END.", area: "London / online", priceRange: "$$–$$$", why: "UK-first drops on sneakers and outerwear.", link: "https://www.endclothing.com" },
    { name: "Selfridges", area: "Oxford Street", priceRange: "$$$", why: "High-street to designer in one London run.", link: "https://www.selfridges.com" },
    { name: "Size?", area: "London", priceRange: "$$", why: "Trainers and street layers that actually land in the UK.", link: "https://www.size.co.uk" },
  ],
  Seoul: [
    { name: "Musinsa", area: "Seoul / online", priceRange: "$–$$", why: "Korea's main feed for what's actually selling.", link: "https://www.musinsa.com" },
    { name: "29CM", area: "Seoul", priceRange: "$$", why: "Editorial Korean brands with current silhouettes.", link: "https://www.29cm.co.kr" },
    { name: "Stüssy Seoul", area: "Seongsu", priceRange: "$$$", why: "City-specific street capsules and graphics.", link: "https://www.stussy.com" },
  ],
};

const STYLE_QUERY: Record<string, string> = {
  Everyday: "everyday elevated basics",
  Streetwear: "streetwear oversized jacket",
  Formal: "relaxed tailoring blazer",
  Athleisure: "athleisure techwear",
  Vintage: "vintage workwear jacket",
  Minimalist: "minimalist wardrobe neutrals",
};

function shopsFor(city: string, style: string): ShopPlace[] {
  const base = CITY_SHOPS[city] || [
    { name: "SSENSE", area: city, priceRange: "$$–$$$", why: `Global ${style.toLowerCase()} edit shipping to ${city}.`, link: "https://www.ssense.com" },
    { name: "Farfetch", area: city, priceRange: "$$$", why: `Designer ${style.toLowerCase()} pieces trending in ${city}.`, link: "https://www.farfetch.com" },
    { name: "ASOS", area: city, priceRange: "$–$$", why: `Accessible ${style.toLowerCase()} staples with fast delivery.`, link: "https://www.asos.com" },
  ];
  const q = encodeURIComponent(`${style} ${STYLE_QUERY[style] || style} ${city}`);
  return base.map((shop, i) =>
    i === 0
      ? { ...shop, why: `${shop.why} Tuned for ${style.toLowerCase()} in ${city}.` }
      : shop
  ).concat({
    name: `Shop ${style} near ${city}`,
    area: city,
    priceRange: "Varies",
    why: `Search live ${style.toLowerCase()} pieces people are wearing in ${city}.`,
    link: `https://www.google.com/search?q=${q}+buy`,
  });
}

const fallbackAnalysis = (city: string, style: string): TrendData => ({
  overallTrendiness: 84,
  overallFeedback: `This ${style.toLowerCase()} look is reading on-trend for ${city}—the silhouette is doing most of the work.`,
  outfitParts: [
    { name: "Jacket", score: 91, feedback: "Oversized outerwear is one of the strongest trend signals right now." },
    { name: "Pants", score: 86, feedback: "Relaxed drape matches current proportion trends." },
    { name: "Footwear", score: 78, feedback: "Chunky sole is working; a cleaner runner would push it higher." },
    { name: "Accessories", score: 62, feedback: "Keep it minimal—one metal piece would lock the look." },
  ],
  shopPlaces: shopsFor(city, style),
  trendingNow: [
    { name: "Oversized outerwear", imageKeyword: "oversized jacket" },
    { name: "Wide-leg silhouettes", imageKeyword: "wide leg trousers" },
    { name: "Retro sneakers", imageKeyword: "chunky sneakers" },
    { name: "Utility layers", imageKeyword: "utility jacket" },
  ],
});

const TrendExplorer = () => {
  const { toast } = useToast();
  const { profile } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const city = profile?.city || "Lagos";
  const brands = brandListFromProfile(profile);

  const [style, setStyle] = useState("Everyday");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [trendData, setTrendData] = useState<TrendData | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const [showStyleDropdown, setShowStyleDropdown] = useState(false);

  const trendingStyles = ["Everyday", "Streetwear", "Formal", "Athleisure", "Vintage", "Minimalist"];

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
    setIsAnalyzing(true);

    try {
      const { data, error } = await supabase.functions.invoke("trend-analysis", {
        body: {
          style,
          city,
          countryCode: profile?.country_code || "NG",
          imageData: uploadedImage,
          brands,
        },
      });
      if (error) throw error;

      const parts: OutfitPart[] = data?.outfitParts?.length
        ? data.outfitParts
        : data?.alignment || fallbackAnalysis(city, style).outfitParts;
      const overall =
        typeof data?.overallTrendiness === "number"
          ? data.overallTrendiness
          : Math.round(parts.reduce((sum, p) => sum + (p.score || 0), 0) / Math.max(parts.length, 1));

      setTrendData({
        overallTrendiness: overall,
        overallFeedback: data?.overallFeedback || fallbackAnalysis(city, style).overallFeedback,
        outfitParts: parts,
        shopPlaces: data?.shopPlaces?.length ? data.shopPlaces : shopsFor(city, style),
        trendingNow: data?.trendingNow?.length ? data.trendingNow : fallbackAnalysis(city, style).trendingNow,
      });

      toast({
        title: "Trends analyzed",
        description: `Trendiness scored for ${style} in ${city}.`,
      });
    } catch (error) {
      console.error("Trend analysis error:", error);
      setTrendData(fallbackAnalysis(city, style));
      toast({
        title: "Using local trend read",
        description: "Could not reach the analyzer, so we scored from city and style.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    handleAnalyzeTrends();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city]);

  const workingParts = (trendData?.outfitParts || []).filter((p) => p.score >= 70);
  const displayParts = workingParts.length ? workingParts : trendData?.outfitParts || [];

  return (
    <div className="min-h-screen bg-[#061114] text-[#dce8e1] p-4 lg:p-8 font-sans">
      <div className="max-w-[1400px] mx-auto h-full flex flex-col">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-serif text-white mb-2">Trend Analyzer</h1>
            <p className="text-[#91a3a3]">
              Scoring {style.toLowerCase()} in {city}. Change city in{" "}
              <Link to="/settings" className="text-[#86e6d8] hover:underline">Settings</Link>.
            </p>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto w-full md:w-auto no-scrollbar pb-2 md:pb-0">
            <div className="flex items-center gap-3 bg-[#0a1518] border border-[#29484b] rounded-xl py-2 px-4 h-12 shrink-0">
              <MapPin className="w-5 h-5 text-[#91a3a3]" />
              <div className="text-sm">
                <div className="text-[#dce8e1] font-medium leading-none mb-1">{city}</div>
                <div className="text-[#91a3a3] text-xs leading-none">Saved city</div>
              </div>
            </div>

            <div className="relative shrink-0">
              <button
                onClick={() => setShowStyleDropdown(!showStyleDropdown)}
                className="flex items-center justify-between gap-3 bg-[#0a1518] border border-[#29484b] hover:border-[#86e6d8]/50 rounded-xl px-4 h-12 transition-colors min-w-[140px]"
              >
                <div className="flex items-center gap-2">
                  <Shirt className="w-4 h-4 text-[#91a3a3]" />
                  <span className="text-[#dce8e1]">{style}</span>
                </div>
                <ChevronDown className="w-4 h-4 text-[#91a3a3]" />
              </button>
              {showStyleDropdown && (
                <div className="absolute top-full mt-2 left-0 w-full bg-[#0a1518] border border-[#29484b] rounded-xl p-2 z-50 shadow-xl">
                  {trendingStyles.map((s) => (
                    <button key={s} onClick={() => { setStyle(s); setShowStyleDropdown(false); }} className="w-full text-left px-3 py-2 text-sm text-[#dce8e1] hover:bg-[#111c1d] rounded-lg">
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleAnalyzeTrends}
              disabled={isAnalyzing}
              className="bg-[#86e6d8] hover:bg-white text-[#061114] font-medium px-6 h-12 rounded-xl flex items-center gap-2 transition-colors shrink-0 disabled:opacity-50"
            >
              {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
              Explore trends
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 lg:max-w-[45%] rounded-3xl overflow-hidden border border-[#29484b]/50 relative group bg-[#0a1518] min-h-[500px]">
            {isAnalyzing ? (
              <div className="absolute inset-0 flex items-center justify-center bg-[#061114]/80 z-20 backdrop-blur-sm">
                <Loader2 className="w-10 h-10 text-[#86e6d8] animate-spin" />
              </div>
            ) : null}
            <img
              src={uploadedImage || defaultImage}
              alt="Hero Outfit"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute bottom-6 left-6 z-10">
              <input type="file" ref={fileInputRef} accept="image/*" onChange={handleImageUpload} className="hidden" />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-12 h-12 rounded-xl bg-[#061114]/80 backdrop-blur-md border border-[#29484b] flex items-center justify-center text-[#dce8e1] hover:bg-[#111c1d] hover:border-[#86e6d8]/50 transition-all shadow-lg"
                title="Upload your outfit to see alignment"
              >
                <Upload className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 flex flex-col gap-6">
            <div className="bg-[#0a1518] border border-[#29484b] rounded-3xl p-6 lg:p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-serif text-white">Overall trendiness</h2>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#111c1d] border border-[#29484b] text-[#86e6d8] font-medium">
                  {style} · {city}
                </span>
              </div>

              {!uploadedImage ? (
                <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#111c1d] border border-[#29484b] flex items-center justify-center">
                    <Upload className="w-6 h-6 text-[#91a3a3]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-[#dce8e1] font-medium">Upload your fit</h3>
                    <p className="text-sm text-[#91a3a3] max-w-[280px] mx-auto">
                      Score the whole outfit, then see which pieces are actually trendy for {style.toLowerCase()} in {city}.
                    </p>
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-2 px-5 py-2.5 rounded-xl bg-[#86e6d8] text-[#061114] hover:bg-white transition-all text-sm font-semibold"
                  >
                    Select Photo
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-8">
                    <div className="flex justify-between items-end mb-3">
                      <p className="text-[#91a3a3] text-sm">Whole-outfit trend score</p>
                      <span className="text-4xl font-serif text-white">{trendData?.overallTrendiness ?? "—"}%</span>
                    </div>
                    <div className="h-2 bg-[#1a2628] rounded-full overflow-hidden mb-3">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${trendData?.overallTrendiness || 0}%` }}
                        transition={{ duration: 1 }}
                        className="h-full bg-[#86e6d8]"
                      />
                    </div>
                    <p className="text-sm text-[#91a3a3] leading-relaxed">{trendData?.overallFeedback}</p>
                  </div>

                  <h3 className="text-lg font-serif text-white mb-5">What's working</h3>
                  <div className="space-y-6">
                    {displayParts.map((part, i) => (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={part.name}
                      >
                        <div className="flex justify-between items-baseline mb-2">
                          <span className="font-medium text-[#dce8e1]">{part.name}</span>
                          <span className="text-lg font-semibold text-white">{part.score}%</span>
                        </div>
                        <div className="h-1.5 bg-[#1a2628] rounded-full overflow-hidden mb-2">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${part.score}%` }}
                            transition={{ duration: 1, delay: i * 0.12 }}
                            className={`h-full ${part.score >= 70 ? "bg-[#86e6d8]" : "bg-[#29484b]"}`}
                          />
                        </div>
                        <p className="text-sm text-[#91a3a3] leading-relaxed">{part.feedback}</p>
                      </motion.div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-[#0a1518] border border-[#29484b] rounded-3xl p-6 lg:p-8 flex flex-col">
                <h2 className="text-xl font-serif text-white mb-2">Shop trendy fits</h2>
                <p className="text-sm text-[#91a3a3] mb-5">
                  Places to buy {style.toLowerCase()} in {city}.
                </p>
                <div className="space-y-3">
                  {shopsFor(city, style).slice(0, 4).map((shop) => (
                    <a
                      key={shop.name}
                      href={shop.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-3 rounded-xl border border-[#29484b] bg-[#111c1d] hover:border-[#86e6d8]/50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <ShoppingBag className="w-4 h-4 text-[#86e6d8]" />
                          <span className="font-medium text-[#dce8e1] text-sm">{shop.name}</span>
                        </div>
                        <span className="text-xs text-[#86e6d8]">{shop.priceRange}</span>
                      </div>
                      <p className="text-xs text-[#91a3a3] mt-1.5 leading-relaxed">{shop.why}</p>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#86e6d8] mt-2">
                        {shop.area} <ExternalLink className="w-3 h-3" />
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="bg-[#0a1518] border border-[#29484b] rounded-3xl p-6 lg:p-8 flex flex-col">
                <h2 className="text-xl font-serif text-white mb-6">Trending now</h2>
                <div className="grid grid-cols-4 gap-2 mb-6">
                  {trendData?.trendingNow.map((trend, i) => (
                    <div key={i} className="flex flex-col items-center text-center gap-2">
                      <div className="aspect-[3/4] w-full rounded-lg overflow-hidden border border-[#29484b] bg-[#111c1d]">
                        <img src={dummyImages[i % 4]} alt={trend.name} className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" />
                      </div>
                      <span className="text-[10px] md:text-xs text-[#91a3a3] leading-tight">{trend.name}</span>
                    </div>
                  ))}
                  {!trendData && !isAnalyzing && (
                    Array(4).fill(0).map((_, i) => (
                      <div key={i} className="aspect-[3/4] w-full rounded-lg border border-[#29484b] bg-[#111c1d] animate-pulse" />
                    ))
                  )}
                </div>
                <p className="text-sm text-[#91a3a3] mt-auto">
                  Key {style.toLowerCase()} signals shaping the culture in {city}.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrendExplorer;
