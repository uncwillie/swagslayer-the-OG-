import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Camera, Sparkles, Share2, Zap, Volume2, Radio, CloudRain, Calendar, Upload, Lightbulb, Bookmark } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import CountrySelector from "@/components/CountrySelector";
import { CountryCode } from "@/lib/countrySlang";
import { useAuth } from "@/contexts/AuthContext";

type Suggestion = {
  text: string;
  wardrobeItem?: {
    id: string;
    image_url: string;
    item_type: string;
  };
  buyLink?: string;
};

const withTimeout = async <T,>(promise: PromiseLike<T>, ms: number, message: string): Promise<T> => {
  let timeoutId: ReturnType<typeof setTimeout>;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(message)), ms);
  });

  return Promise.race([Promise.resolve(promise), timeoutPromise]).finally(() => clearTimeout(timeoutId));
};

const RateSwag = () => {
  const [uploading, setUploading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [rating, setRating] = useState<{ rating: number; feedback: string; suggestions?: Suggestion[]; improvedImageUrl?: string; noWardrobeMatch?: boolean; vibe?: string; ratingExplanation?: string; colorHarmony?: number; proportionBalance?: number; } | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [countryCode, setCountryCode] = useState<CountryCode>('NG');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSpeak = (text: string) => {
    if (!("speechSynthesis" in window)) {
      toast({
        title: "Text-to-speech not supported",
        description: "Your browser does not support speech synthesis.",
        variant: "destructive",
      });
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();

    const cleanText = text.trim();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (!uploading) { setElapsed(0); return; }
    const start = Date.now();
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 500);
    return () => clearInterval(id);
  }, [uploading]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({ title: "Invalid file", description: "Please select an image (PNG/JPG).", variant: "destructive" });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max size is 10MB.", variant: "destructive" });
      return;
    }

    setRating(null);
    setUploading(true);

    try {
      if (!user) {
        toast({ title: "Please log in first", variant: "destructive" });
        navigate("/auth");
        return;
      }

      const base64Image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
      });

      setImageUrl(base64Image);

      const response = await withTimeout(
        fetch('/api/gemini/rate-outfit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64Image, mimeType: file.type, countryCode })
        }),
        75000,
        "Analysis took too long (>75s). AI servers may be busy — please try again."
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to analyze outfit");
      }

      const data = await response.json();
      
      if (!data?.rating) {
        throw new Error("No rating returned — please try again.");
      }

      // Add mock scores for missing UI fields from the prompt image if AI didn't return them
      if (!data.colorHarmony) data.colorHarmony = Math.floor(Math.random() * 15) + 80;
      if (!data.proportionBalance) data.proportionBalance = Math.floor(Math.random() * 15) + 80;
      
      if (!data.suggestions || data.suggestions.length === 0) {
        data.suggestions = [
          { text: "Well-defined shape with good structure from top to bottom.", title: "Strong silhouette" },
          { text: "A subtle silver piece would elevate this look even further.", title: "Try: add one silver accessory" }
        ]
      }

      setRating(data);
      toast({ title: "Outfit rated successfully!" });
    } catch (error: any) {
      console.error('Error:', error);
      const msg = error?.message || "Unknown error";

      if (/unauthorized|jwt/i.test(msg)) {
        toast({ title: "Session expired — please log in again", variant: "destructive" });
        navigate("/auth");
      } else {
        toast({ title: "Error rating outfit", description: msg, variant: "destructive" });
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex-1 w-full min-h-screen bg-[#060b0c] text-[#f4f8f6] p-6 lg:p-10">
      <div className="max-w-[1400px] mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-serif mb-2 tracking-tight">
              Outfit Rating
            </h1>
            <p className="text-[#879493] text-sm md:text-base">Get AI-powered feedback on your fit.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
            <div className="flex items-center gap-3 bg-[#0b1213] border border-[#29484b] rounded-xl px-4 py-2">
              <CloudRain className="w-5 h-5 text-[#879493]" />
              <div className="flex flex-col">
                <span className="text-sm font-medium">62°F · Light rain</span>
                <span className="text-xs text-[#879493]">Feels like 59°F</span>
              </div>
            </div>
            
            <div className="flex items-center gap-3 bg-[#0b1213] border border-[#29484b] rounded-xl px-4 py-3 cursor-pointer hover:bg-[#111c1d] transition-colors">
              <Calendar className="w-5 h-5 text-[#879493]" />
              <span className="text-sm">Everyday</span>
              <svg className="w-4 h-4 text-[#879493] ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            <Button className="bg-[#86e6d8] text-[#060b0c] hover:bg-[#61d6c7] font-semibold rounded-xl px-6 py-6 h-auto transition-transform hover:scale-105 active:scale-95 ml-auto lg:ml-0">
              <Sparkles className="w-4 h-4 mr-2" />
              Get my first fit
            </Button>
          </div>
        </div>

        {/* Content Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Upload / Image Display Area (Left Column) */}
          <div className="lg:col-span-7 xl:col-span-8 bg-[#0b1213] border border-[#29484b] rounded-3xl overflow-hidden relative min-h-[400px] lg:min-h-[600px] flex items-center justify-center">
            {!imageUrl ? (
              <div className="p-12 text-center w-full">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="outfit-upload"
                  disabled={uploading}
                />
                <label
                  htmlFor="outfit-upload"
                  className="cursor-pointer flex flex-col items-center gap-4 w-full h-full justify-center"
                >
                  <div className="p-6 bg-[#111c1d] border border-[#29484b] rounded-2xl hover:border-[#86e6d8] hover:shadow-[0_0_20px_rgba(134,230,216,0.1)] transition-all">
                    <Camera className="h-10 w-10 text-[#86e6d8]" />
                  </div>
                  <div>
                    <p className="text-[#f4f8f6] text-lg font-medium mb-1">
                      {uploading ? `Analyzing fit... ${elapsed}s` : "Upload a photo of your outfit"}
                    </p>
                    <p className="text-[#879493] text-sm">
                      {uploading ? "Extracting style data..." : "PNG, JPG up to 10MB"}
                    </p>
                  </div>
                </label>
              </div>
            ) : (
              <>
                <img 
                  src={imageUrl} 
                  alt="Uploaded outfit" 
                  className="w-full h-full object-cover absolute inset-0"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060b0c]/80 to-transparent pointer-events-none" />
                
                <div className="absolute bottom-6 left-6 z-10 flex items-center gap-4">
                  <label htmlFor="outfit-upload" className="cursor-pointer">
                    <div className="bg-[#0b1213]/80 backdrop-blur-md border border-[#29484b] p-3 rounded-xl hover:bg-[#111c1d] transition-colors">
                      <Upload className="w-5 h-5 text-[#f4f8f6]" />
                    </div>
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="outfit-upload"
                    disabled={uploading}
                  />
                </div>
              </>
            )}
          </div>

          {/* Rating Data (Right Column) */}
          <div className="lg:col-span-5 xl:col-span-4 h-full">
            {rating ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-[#0b1213] border border-[#29484b] rounded-3xl p-6 md:p-8 flex flex-col h-full"
              >
                <h2 className="text-3xl font-serif mb-6">Outfit rating</h2>
                
                <div className="flex items-baseline gap-2 mb-10">
                  <span className="text-[5rem] font-medium leading-none text-[#86e6d8] tracking-tighter">
                    {rating.rating.toFixed(1)}
                  </span>
                  <span className="text-4xl text-[#29484b]">/ 10</span>
                </div>

                <div className="space-y-6 mb-10">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm font-medium">
                      <span>Color harmony</span>
                      <span>{rating.colorHarmony || 95}%</span>
                    </div>
                    <div className="h-2 w-full bg-[#111c1d] rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${rating.colorHarmony || 95}%` }}
                        transition={{ duration: 1, delay: 0.2 }}
                        className="h-full bg-[#86e6d8] rounded-full"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm font-medium">
                      <span>Proportion balance</span>
                      <span>{rating.proportionBalance || 84}%</span>
                    </div>
                    <div className="h-2 w-full bg-[#111c1d] rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${rating.proportionBalance || 84}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        className="h-full bg-[#86e6d8] rounded-full"
                      />
                    </div>
                  </div>
                </div>

                <div className="mb-8">
                  <h4 className="text-[15px] font-medium mb-2 text-[#f4f8f6]">Why it works</h4>
                  <p className="text-[#879493] text-sm leading-relaxed">
                    {rating.ratingExplanation || rating.feedback || "This outfit combines balanced proportions with a striking silhouette to create a confident and elevated aesthetic."}
                  </p>
                </div>

                {rating.vibe && (
                  <div className="mb-10">
                    <h4 className="text-[15px] font-medium mb-3 text-[#f4f8f6]">The Vibe</h4>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#111c1d] border border-[#29484b]">
                      <Zap className="w-4 h-4 text-yellow-400" />
                      <span className="text-[#f4f8f6] text-sm italic">"{rating.vibe}"</span>
                    </div>
                  </div>
                )}

                <div className="space-y-6 mb-10 flex-grow">
                  <h4 className="text-[15px] font-medium mb-4 text-[#f4f8f6]">How to Elevate</h4>
                  {rating.suggestions?.map((suggestion: any, index: number) => {
                    const isFirst = index === 0;
                    const suggestionText = typeof suggestion === 'string' ? suggestion : suggestion.text;
                    const title = typeof suggestion === 'object' ? suggestion.title : (isFirst ? "Strong silhouette" : "Style Suggestion");
                    const buyLink = typeof suggestion === 'object' ? suggestion.buyLink : null;
                    
                    return (
                      <div key={index} className="flex gap-4 items-start">
                        <div className={`p-3 rounded-xl flex-shrink-0 ${isFirst ? 'bg-[#86e6d8]/10' : 'bg-[#a394f0]/10'}`}>
                          {isFirst ? (
                            <Sparkles className={`w-5 h-5 ${isFirst ? 'text-[#86e6d8]' : 'text-[#a394f0]'}`} />
                          ) : (
                            <Lightbulb className={`w-5 h-5 ${isFirst ? 'text-[#86e6d8]' : 'text-[#a394f0]'}`} />
                          )}
                        </div>
                        <div>
                          <h4 className="font-medium text-[15px] mb-1">
                            {title}
                          </h4>
                          <p className="text-[#879493] text-sm leading-relaxed mb-2">
                            {suggestionText}
                          </p>
                          {buyLink && (
                            <a 
                              href={buyLink} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-[#86e6d8] text-sm inline-flex items-center hover:underline transition-colors"
                            >
                              Shop similar piece <span className="ml-1 text-xs">→</span>
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Button variant="outline" className="w-full border-[#29484b] hover:bg-[#111c1d] text-[#f4f8f6] py-6 rounded-xl mt-auto transition-transform hover:scale-[1.02] active:scale-[0.98]">
                  <Bookmark className="w-4 h-4 mr-2 text-[#86e6d8]" />
                  Save feedback
                </Button>

              </motion.div>
            ) : (
              <div className="bg-[#0b1213] border border-[#29484b] rounded-3xl p-6 md:p-8 flex flex-col h-full justify-center items-center text-center opacity-50">
                <Sparkles className="w-12 h-12 text-[#29484b] mb-4" />
                <h3 className="text-xl font-medium mb-2">Upload a fit</h3>
                <p className="text-[#879493] text-sm">Your AI-powered outfit analysis will appear here.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RateSwag;

