import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { CloudRain, ChevronDown, Upload, Shirt, Palette, Grid, CheckCircle2, Sparkles, Loader2, MapPin } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";

type AlignmentMetric = {
  name: string;
  score: number;
  feedback: string;
};

type TrendItem = {
  name: string;
  imageKeyword: string;
};

type TrendData = {
  alignment: AlignmentMetric[];
  trendingNow: TrendItem[];
  styleVibe: string[];
};

const defaultImage = "https://images.unsplash.com/photo-1550614000-4b95d466f128?w=800&auto=format&fit=crop&q=80";

const getUnsplashUrl = (keyword: string) => {
  const words = keyword.split(" ").join(",");
  return `https://source.unsplash.com/random/400x600/?${words}`;
};

const dummyImages = [
  "https://images.unsplash.com/photo-1520975954732-57dd22299614?w=400&q=80",
  "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=400&q=80",
  "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&q=80",
  "https://images.unsplash.com/photo-1618244972963-dbee1a7edc95?w=400&q=80"
];

const TrendExplorer = () => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [style, setStyle] = useState("Everyday");
  const [city, setCity] = useState("New York");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [trendData, setTrendData] = useState<TrendData | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const [showStyleDropdown, setShowStyleDropdown] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);

  const trendingStyles = ["Everyday", "Streetwear", "Formal", "Athleisure", "Vintage", "Minimalist"];
  const popularCities = ["New York", "Lagos", "Paris", "Tokyo", "London", "Seoul"];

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
      const { data, error } = await supabase.functions.invoke('trend-analysis', {
        body: {
          style: style,
          city: city,
          imageData: uploadedImage
        }
      });
      if (error) throw error;
      setTrendData(data);
      
      toast({
        title: "Trends analyzed!",
        description: "Check out your style alignment."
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

  // Fetch initial on mount
  useEffect(() => {
    handleAnalyzeTrends();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getIconForMetric = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes("silhouette") || n.includes("fit")) return <Shirt className="w-5 h-5 text-[#86e6d8]" />;
    if (n.includes("color")) return <Palette className="w-5 h-5 text-[#86e6d8]" />;
    return <Grid className="w-5 h-5 text-[#86e6d8]" />;
  };

  return (
    <div className="min-h-screen bg-[#061114] text-[#dce8e1] p-4 lg:p-8 font-sans">
      <div className="max-w-[1400px] mx-auto h-full flex flex-col">
        
        {/* Header Controls */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-serif text-white mb-2">Trend Analyzer</h1>
            <p className="text-[#91a3a3]">Understand trends without losing your edge.</p>
          </div>
          
          <div className="flex items-center gap-3 overflow-x-auto w-full md:w-auto no-scrollbar pb-2 md:pb-0">
            {/* Weather */}
            <div className="flex items-center gap-3 bg-[#0a1518] border border-[#29484b] rounded-xl py-2 px-4 h-12 shrink-0">
              <CloudRain className="w-5 h-5 text-[#91a3a3]" />
              <div className="text-sm">
                <div className="text-[#dce8e1] font-medium leading-none mb-1">62°F • Light rain</div>
                <div className="text-[#91a3a3] text-xs leading-none">Feels like 59°F</div>
              </div>
            </div>

            {/* City Dropdown */}
            <div className="relative shrink-0">
              <button 
                onClick={() => { setShowCityDropdown(!showCityDropdown); setShowStyleDropdown(false); }}
                className="flex items-center justify-between gap-3 bg-[#0a1518] border border-[#29484b] hover:border-[#86e6d8]/50 rounded-xl px-4 h-12 transition-colors min-w-[140px]"
              >
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#91a3a3]" />
                  <span className="text-[#dce8e1]">{city}</span>
                </div>
                <ChevronDown className="w-4 h-4 text-[#91a3a3]" />
              </button>
              
              {showCityDropdown && (
                <div className="absolute top-full mt-2 left-0 w-full bg-[#0a1518] border border-[#29484b] rounded-xl p-2 z-50 shadow-xl">
                  {popularCities.map(c => (
                    <button key={c} onClick={() => { setCity(c); setShowCityDropdown(false); }} className="w-full text-left px-3 py-2 text-sm text-[#dce8e1] hover:bg-[#111c1d] rounded-lg">
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Style Dropdown */}
            <div className="relative shrink-0">
              <button 
                onClick={() => { setShowStyleDropdown(!showStyleDropdown); setShowCityDropdown(false); }}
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
                  {trendingStyles.map(s => (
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

        {/* Main Split */}
        <div className="flex flex-col lg:flex-row gap-6">
          
          {/* Left Hero Image */}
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
             
             {/* Upload Button */}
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

          {/* Right Metrics */}
          <div className="flex-1 flex flex-col gap-6">
            
            {/* Box 1: Your alignment */}
            <div className="bg-[#0a1518] border border-[#29484b] rounded-3xl p-6 lg:p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-serif text-white">Your alignment</h2>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#111c1d] border border-[#29484b] text-[#86e6d8] font-medium">
                  {style} · {city}
                </span>
              </div>
              
              {!uploadedImage ? (
                <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#111c1d] border border-[#29484b] flex items-center justify-center">
                    <Upload className="w-6 h-6 text-[#91a3a3]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-[#dce8e1] font-medium">Upload your fit</h3>
                    <p className="text-sm text-[#91a3a3] max-w-[250px] mx-auto">
                      See how your outfit scores against the latest {style.toLowerCase()} trends in {city}.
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
                <div className="space-y-8">
                  {trendData?.alignment.map((metric, i) => (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }} 
                      animate={{ opacity: 1, y: 0 }} 
                      transition={{ delay: i * 0.1 }}
                      key={i} 
                      className="flex gap-4"
                    >
                      <div className="w-10 h-10 rounded-full bg-[#111c1d] border border-[#29484b] flex items-center justify-center shrink-0">
                         {getIconForMetric(metric.name)}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-baseline mb-2">
                           <span className="font-medium text-[#dce8e1] text-base">{metric.name}</span>
                           <span className="text-xl font-bold text-white">{metric.score}%</span>
                        </div>
                        <div className="h-1.5 bg-[#1a2628] rounded-full overflow-hidden mb-3">
                           <motion.div 
                             initial={{ width: 0 }} 
                             animate={{ width: `${metric.score}%` }} 
                             transition={{ duration: 1, delay: i * 0.15 }}
                             className={`h-full ${metric.score >= 70 ? 'bg-[#86e6d8]' : 'bg-[#29484b]'}`} 
                           />
                        </div>
                        <p className="text-sm text-[#91a3a3] leading-relaxed">{metric.feedback}</p>
                      </div>
                    </motion.div>
                  ))}
                  
                  {!trendData && !isAnalyzing && (
                     <div className="text-[#91a3a3] text-sm text-center py-4">Click "Explore trends" to load data</div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Row */}
            <div className="grid md:grid-cols-2 gap-6">
              
              {/* Box 2: Trending now */}
              <div className="bg-[#0a1518] border border-[#29484b] rounded-3xl p-6 lg:p-8 flex flex-col">
                <h2 className="text-xl font-serif text-white mb-6">Trending now</h2>
                
                <div className="grid grid-cols-4 gap-2 mb-6">
                  {trendData?.trendingNow.map((trend, i) => (
                    <div key={i} className="flex flex-col items-center text-center gap-2">
                       <div className="aspect-[3/4] w-full rounded-lg overflow-hidden border border-[#29484b] bg-[#111c1d]">
                         {/* We map predefined images for a highly polished look since unsplash keywords can be messy */}
                         <img src={dummyImages[i % 4]} alt={trend.name} className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" />
                       </div>
                       <span className="text-[10px] md:text-xs text-[#91a3a3] leading-tight">{trend.name}</span>
                    </div>
                  ))}
                  {!trendData && !isAnalyzing && (
                    Array(4).fill(0).map((_, i) => (
                       <div key={i} className="aspect-[3/4] w-full rounded-lg border border-[#29484b] bg-[#111c1d] animate-pulse"></div>
                    ))
                  )}
                </div>
                
                <p className="text-sm text-[#91a3a3] mt-auto">
                  Key streetwear trends shaping the culture right now in {city}.
                </p>
              </div>

              {/* Box 3: Keep what feels like you */}
              <div className="bg-[#0a1518] border border-[#29484b] rounded-3xl p-6 lg:p-8 flex flex-col">
                 <h2 className="text-xl font-serif text-white mb-6">Keep what feels like you</h2>
                 
                 <div className="space-y-4 mb-8">
                   {trendData?.styleVibe.map((vibe, i) => (
                     <motion.div 
                       initial={{ opacity: 0, x: 10 }}
                       animate={{ opacity: 1, x: 0 }}
                       transition={{ delay: i * 0.15 }}
                       key={i} 
                       className="flex gap-3 items-start"
                     >
                       <CheckCircle2 className="w-5 h-5 text-[#86e6d8] shrink-0 mt-0.5" />
                       <p className="text-sm text-[#dce8e1] leading-relaxed">{vibe}</p>
                     </motion.div>
                   ))}
                   {!trendData && !isAnalyzing && (
                      <div className="text-[#91a3a3] text-sm py-2">Waiting for analysis...</div>
                   )}
                 </div>

                 <div className="mt-auto text-center md:text-left">
                   <p className="text-[#86e6d8] font-medium text-sm">Trends come and go.<br/>Your style is forever.</p>
                 </div>
              </div>

            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default TrendExplorer;
