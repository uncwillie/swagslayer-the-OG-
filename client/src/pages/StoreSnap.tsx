import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Upload, CheckCircle, XCircle, Info, RefreshCw, Camera } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom";

export default function StoreSnap() {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [wardrobeItems, setWardrobeItems] = useState<any[]>([]);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchWardrobe = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("wardrobe_items").select("name, category, colors");
      if (data) setWardrobeItems(data);
    };
    fetchWardrobe();
  }, []);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    
    setAnalyzing(true);
    setResult(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Data = event.target?.result as string;
      try {
        const { data, error } = await supabase.functions.invoke("store-snap", {
          body: {
            image: base64Data,
            mimeType: file.type,
            wardrobeItems,
          },
        });
        if (error) throw error;
        setResult(data);
      } catch (err: any) {
        toast({ title: "Error analyzing piece", description: err.message, variant: "destructive" });
        setResult({
          fits: false,
          score: 0,
          title: "Analysis Failed 🛑",
          reason: "Something went wrong decoding the piece.",
          matches: [],
          conflicts: []
        });
      } finally {
        setAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="w-full mx-auto bg-[#030708] rounded-3xl p-6 md:p-8 min-h-[85vh] border border-[#1a2e32]">
        
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-serif text-white mb-2">Store Snap</h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Snap a pic of a piece you see in-store. We'll decode if it fits your wardrobe.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          
          {/* Upload/Preview Section */}
          <div className="space-y-6">
            <h2 className="text-2xl font-serif text-white">The Piece</h2>
            
            {previewUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-[#1a2e32] bg-[#0a0f12] group">
                <img src={previewUrl} className="w-full h-[500px] object-cover" alt="Store piece" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button variant="outline" onClick={() => { setPreviewUrl(null); setResult(null); }} className="border-white/20 bg-black/50 hover:bg-black/80">
                    Snap Another
                  </Button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-[500px] border-2 border-dashed border-[#1a2e32] rounded-2xl cursor-pointer bg-[#0a0f12] hover:border-[var(--cyan)] hover:bg-[#0a0f12]/80 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <div className="h-16 w-16 rounded-full bg-[var(--cyan)]/10 flex items-center justify-center mb-4">
                    <Camera className="w-8 h-8 text-[var(--cyan)]" />
                  </div>
                  <p className="mb-2 text-xl font-medium text-white">Snap or Upload</p>
                  <p className="text-sm text-muted-foreground text-center max-w-[200px]">Take a picture of the clothing tag or the item itself.</p>
                </div>
                <input type="file" className="hidden" accept="image/*" onChange={handleUpload} capture="environment" />
              </label>
            )}
          </div>

          {/* Analysis Results */}
          <div className="space-y-6">
            <h2 className="text-2xl font-serif text-white">Wardrobe Intelligence</h2>
            
            {!previewUrl && !analyzing && (
              <div className="h-[500px] border border-[#1a2e32] rounded-2xl bg-[#0a0f12] flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
                <Info className="h-12 w-12 mb-4 opacity-50" />
                <p>Waiting for an image...</p>
              </div>
            )}

            {analyzing && (
              <div className="h-[500px] border border-[#1a2e32] rounded-2xl bg-[#0a0f12] flex flex-col items-center justify-center p-8 text-center">
                <RefreshCw className="h-12 w-12 text-[var(--cyan)] animate-spin mb-6" />
                <h3 className="text-xl font-medium text-white mb-2">Decoding Piece...</h3>
                <p className="text-muted-foreground">Scanning your wardrobe to find matches and conflicts.</p>
              </div>
            )}

            {result && (
              <div className="h-[500px] border border-[#1a2e32] rounded-2xl bg-[#0a0f12] p-8 flex flex-col">
                <div className="flex items-center gap-4 mb-6">
                  {result.fits ? (
                    <CheckCircle className="h-12 w-12 text-green-400" />
                  ) : (
                    <XCircle className="h-12 w-12 text-red-400" />
                  )}
                  <div>
                    <h3 className={`text-3xl font-bold ${result.fits ? "text-green-400" : "text-red-400"}`}>
                      {result.title}
                    </h3>
                    <p className="text-white/60 text-sm mt-1">Wardrobe Match Score: <span className="text-white font-bold">{result.score}/100</span></p>
                  </div>
                </div>

                <div className="flex-1 space-y-6">
                  <div className="bg-black/50 p-5 rounded-xl border border-white/5">
                    <h4 className="text-white font-medium mb-2 text-sm uppercase tracking-wider text-[var(--cyan)]">The Verdict</h4>
                    <p className="text-white/80 leading-relaxed text-sm">{result.reason}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {result.matches.length > 0 && (
                      <div>
                        <h4 className="text-white text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-green-400"></span> Matches With
                        </h4>
                        <ul className="space-y-2">
                          {result.matches.map((item: string, i: number) => (
                            <li key={i} className="text-sm text-muted-foreground border border-white/5 bg-black/30 px-3 py-2 rounded-md">{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {result.conflicts.length > 0 && (
                      <div>
                        <h4 className="text-white text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-red-400"></span> Clashes With
                        </h4>
                        <ul className="space-y-2">
                          {result.conflicts.map((item: string, i: number) => (
                            <li key={i} className="text-sm text-muted-foreground border border-white/5 bg-black/30 px-3 py-2 rounded-md">{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
