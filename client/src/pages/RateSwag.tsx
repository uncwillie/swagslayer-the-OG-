import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Camera, Sparkles, Share2, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import CountrySelector from "@/components/CountrySelector";
import { CountryCode, getCountryConfig } from "@/lib/countrySlang";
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

const Home = () => {
  const [uploading, setUploading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [rating, setRating] = useState<{ rating: number; feedback: string; suggestions?: Suggestion[]; improvedImageUrl?: string; noWardrobeMatch?: boolean; vibe?: string; ratingExplanation?: string } | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [countryCode, setCountryCode] = useState<CountryCode>('NG');
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (!uploading) { setElapsed(0); return; }
    const start = Date.now();
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 500);
    return () => clearInterval(id);
  }, [uploading]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input so the same file can be re-selected
    e.target.value = '';
    if (!file) return;

    console.log('[RateSwag] File selected:', file.name, file.type, file.size);

    // Validate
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

      console.log('[RateSwag] User ready:', user.id);

      const base64Image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
      });

      setImageUrl(base64Image);
      console.log('[RateSwag] Image converted to base64, starting AI analysis');

      const response = await withTimeout(
        fetch('/api/gemini/rate-outfit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64Image, mimeType: file.type })
        }),
        75000,
        "Analysis took too long (>75s). AI servers may be busy — please try again."
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to analyze outfit");
      }

      const data = await response.json();
      console.log('[RateSwag] AI analysis completed:', data);

      if (!data?.rating) {
        throw new Error("No rating returned — please try again.");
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

  const getRatingColor = (rating: number) => {
    if (rating >= 8) return "text-green-500";
    if (rating >= 6) return "text-yellow-500";
    return "text-red-500";
  };

  const getRatingEmoji = (rating: number) => {
    if (rating >= 9) return "🔥";
    if (rating >= 8) return "✨";
    if (rating >= 6) return "👍";
    if (rating >= 4) return "😐";
    return "❌";
  };

  return (
    <div className="min-h-screen p-6 pt-24">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-black mb-3 tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-neon-pink via-neon-purple to-neon-cyan">
            OUTFIT RATING
          </h1>
          <p className="text-muted-foreground text-xs uppercase tracking-widest">Snap your fit · Get the verdict</p>
        </div>

        <Card className="neon-card p-8 rounded-3xl">
          <div className="space-y-6">
            <div className="flex items-center justify-end gap-3">
              <span className="text-foreground/70 text-sm uppercase tracking-wider">Language:</span>
              <CountrySelector value={countryCode} onChange={setCountryCode} />
            </div>
            <div className="border-2 border-dashed border-neon-pink/40 rounded-2xl p-12 text-center hover:border-neon-pink hover:glow-pink transition-all">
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
                className="cursor-pointer flex flex-col items-center gap-4"
              >
                <div className="p-5 bg-neon-pink/10 rounded-full glow-pink">
                  <Camera className="h-12 w-12 text-neon-pink" />
                </div>
                <div>
                  <p className="text-foreground text-lg font-bold uppercase tracking-wide mb-2">
                    {uploading ? `Analyzing your fit... ${elapsed}s` : "Tap to upload your outfit"}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    {uploading ? "Vision + scoring + vibe check (8–20s)" : "PNG, JPG up to 10MB"}
                  </p>
                </div>
              </label>
            </div>

            {imageUrl && !rating?.improvedImageUrl && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative rounded-2xl overflow-hidden border border-neon-pink/40 glow-pink"
              >
                <div className="absolute top-3 left-3 z-10 flex items-center gap-2 bg-background/70 backdrop-blur px-3 py-1 rounded-full border border-neon-pink/40">
                  <span className="h-2 w-2 rounded-full bg-neon-pink animate-pulse" />
                  <span className="text-neon-pink text-[10px] font-bold tracking-widest">FIT CHECK</span>
                </div>
                {rating && (
                  <>
                    <motion.div 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 }}
                      className="absolute top-14 left-4 z-10 flex items-center gap-2 bg-background/60 backdrop-blur px-3 py-1.5 rounded-full border border-neon-pink/50"
                    >
                      <span className="text-neon-pink">👑</span>
                      <span className="text-xs font-bold tracking-wider text-foreground">DRIP KING</span>
                    </motion.div>
                    <motion.div 
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 }}
                      className="absolute top-14 right-4 z-10 flex items-center gap-2 bg-background/60 backdrop-blur px-3 py-1.5 rounded-full border border-neon-cyan/50"
                    >
                      <span className="text-xs font-bold tracking-wider text-foreground">TRENDSETTER</span>
                      <Zap className="h-3 w-3 text-neon-cyan" />
                    </motion.div>
                    <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
                      <motion.div 
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
                        className="text-[7rem] md:text-[10rem] font-black leading-none neon-text-glow text-neon-pink"
                      >
                        {rating.rating}<span className="text-4xl md:text-6xl">/10</span>
                      </motion.div>
                    </div>
                  </>
                )}
                <img src={imageUrl} alt="Uploaded outfit" className="w-full max-h-[600px] object-contain bg-black/40" referrerPolicy="no-referrer" />
              </motion.div>
            )}

            {imageUrl && rating?.improvedImageUrl && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 p-4 rounded-lg border border-purple-300/20"
              >
                <div className="flex items-center justify-center gap-2 mb-4">
                  <span className="text-purple-300 text-sm font-medium">Your Fit</span>
                  <Sparkles className="h-4 w-4 text-pink-400" />
                  <span className="text-pink-300 text-sm font-medium">Elevated Fit</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative rounded-lg overflow-hidden bg-black/40">
                    <div className="absolute top-2 left-2 z-10 bg-black/60 px-3 py-1 rounded-full">
                      <span className="text-white text-xs font-semibold">BEFORE</span>
                    </div>
                    <img 
                      src={imageUrl} 
                      alt="Original outfit" 
                      className="w-full max-h-[500px] object-contain mx-auto"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="relative rounded-lg overflow-hidden bg-black/40">
                    <div className="absolute top-2 left-2 z-10 bg-gradient-to-r from-purple-500 to-pink-500 px-3 py-1 rounded-full">
                      <span className="text-white text-xs font-semibold">AFTER ✨</span>
                    </div>
                    <img 
                      src={rating.improvedImageUrl} 
                      alt="Elevated outfit" 
                      className="w-full max-h-[500px] object-contain mx-auto"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {rating && (
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="space-y-4"
              >
                <div className="neon-card p-6 rounded-2xl">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="h-4 w-4 text-neon-pink" />
                    <h3 className="text-sm font-bold uppercase tracking-widest text-neon-pink">AI Drip Verdict</h3>
                  </div>
                  <p className="text-foreground text-lg leading-relaxed font-bold uppercase mb-4">{rating.feedback}</p>

                  {rating.ratingExplanation && (
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 }}
                      className="bg-white/5 p-4 rounded-lg border border-white/10 mb-4"
                    >
                      <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-purple-300" />
                        Why this rating?
                      </h4>
                      <p className="text-purple-100 text-sm leading-relaxed">{rating.ratingExplanation}</p>
                    </motion.div>
                  )}
                  
                  {rating.vibe && (
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 }}
                      className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 p-4 rounded-lg border border-yellow-300/30 mb-4"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-white font-semibold flex items-center gap-2">
                          <Zap className="h-4 w-4 text-yellow-400" />
                          Vibe Check
                        </h4>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-yellow-300 hover:text-yellow-100 hover:bg-yellow-500/20 h-8 px-2"
                          onClick={() => {
                            const shareText = `🔥 Vibe Check: ${rating.vibe}\n\nRating: ${rating.rating}/10 ${getRatingEmoji(rating.rating)}\n\n— SwagSlayer AI`;
                            if (navigator.share) {
                              navigator.share({ text: shareText });
                            } else {
                              navigator.clipboard.writeText(shareText);
                              toast({ title: "Vibe copied to clipboard! 📋" });
                            }
                          }}
                        >
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="text-yellow-100 text-base italic">"{rating.vibe}"</p>
                    </motion.div>
                  )}
                  
                  {rating.suggestions && rating.suggestions.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-purple-300/30">
                      <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        {rating.noWardrobeMatch ? "No matching items in your wardrobe. Try these:" : "How to Elevate:"}
                      </h4>
                      <div className="space-y-3">
                        {rating.suggestions.map((suggestion, index) => {
                          const suggestionText = typeof suggestion === 'string' ? suggestion : suggestion.text;
                          const wardrobeItem = typeof suggestion === 'object' ? suggestion.wardrobeItem : null;
                          const buyLink = typeof suggestion === 'object' ? suggestion.buyLink : null;

                          return (
                            <motion.div 
                              key={index} 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.5 + index * 0.1 }}
                              className="bg-white/5 rounded-lg p-3 flex gap-3 items-start"
                            >
                              {wardrobeItem && (
                                <img 
                                  src={wardrobeItem.image_url} 
                                  alt={wardrobeItem.item_type}
                                  className="w-16 h-16 object-cover rounded-md"
                                  referrerPolicy="no-referrer"
                                />
                              )}
                              <div className="flex-1">
                                <p className="text-purple-100">{suggestionText}</p>
                                {buyLink && (
                                  <a 
                                    href={buyLink} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-pink-400 text-sm mt-1 inline-flex items-center hover:underline"
                                  >
                                    Shop now →
                                  </a>
                                )}
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>


                <Button
                  onClick={() => navigate("/fashion-buddy")}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                >
                  Ask Fashion Buddy <Sparkles className="ml-2 h-4 w-4" />
                </Button>
              </motion.div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Home;
