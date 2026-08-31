import { useState } from "react";
import { Upload, Camera, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { CountryCode, getCountryConfig } from "@/lib/countrySlang";

type AddItemFormProps = {
  onItemAdded: () => void;
  countryCode: CountryCode;
};

const AddItemForm = ({ onItemAdded, countryCode }: AddItemFormProps) => {
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [itemType, setItemType] = useState("");
  const [color, setColor] = useState("");
  const [brand, setBrand] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const { toast } = useToast();
  
  const countryConfig = getCountryConfig(countryCode);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const analyzeWithAI = async (imageUrl: string) => {
    setAnalyzing(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const baseUrl = import.meta.env.VITE_SUPABASE_URL || "";
      const response = await fetch(
        `${baseUrl}/functions/v1/analyze-wardrobe`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session?.access_token}`,
          },
          body: JSON.stringify({
            imageUrl,
            analysisType: 'analyze_item',
            countryCode,
          }),
        }
      );

      if (!response.ok) throw new Error('Analysis failed');
      
      const analysis = await response.json();
      return analysis;
    } catch (error) {
      console.error('AI analysis error:', error);
      return null;
    } finally {
      setAnalyzing(false);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast({ title: "Please select a photo first", variant: "destructive" });
      return;
    }

    setUploading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({ title: "Please log in first", variant: "destructive" });
        return;
      }

      const fileExt = selectedFile.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("outfit-images")
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("outfit-images")
        .getPublicUrl(fileName);

      // Analyze with AI
      toast({ title: "AI is analyzing your item..." });
      const analysis = await analyzeWithAI(publicUrl);

      // Prepare insert data
      const insertData: any = {
        user_id: user.id,
        image_url: publicUrl,
        item_type: itemType || analysis?.category || "Item",
        color: color || analysis?.colors?.[0] || null,
        brand: brand || null,
        category: analysis?.category || null,
        style: analysis?.style || null,
        material: analysis?.material || null,
        pattern: analysis?.pattern || null,
        wear_condition: analysis?.wear_condition || 'good',
        hex_colors: analysis?.colors || null,
        ai_description: analysis?.description || null,
      };

      const { error: insertError } = await supabase
        .from("wardrobe_items")
        .insert(insertData);

      if (insertError) throw insertError;

      // Check for condition warning
      if (analysis?.wear_condition === 'worn' || analysis?.wear_condition === 'needs_replacement') {
        toast({
          title: "⚠️ Condition Alert",
          description: "This item shows signs of wear. Consider retiring it.",
          variant: "destructive",
        });
      } else {
        toast({ 
          title: "Item added to wardrobe!",
          description: analysis?.description || undefined,
        });
      }

      // Reset form
      setItemType("");
      setColor("");
      setBrand("");
      setPreviewUrl(null);
      setSelectedFile(null);
      onItemAdded();
    } catch (error: any) {
      console.error("Error:", error);
      toast({ 
        title: "Error adding item", 
        description: error.message, 
        variant: "destructive" 
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border-white/20 p-6 mb-8">
      <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
        <Sparkles className="h-6 w-6 text-yellow-400" />
        Add New Item
      </h2>

      {/* Image Preview */}
      {previewUrl && (
        <div className="mb-4 relative">
          <img
            src={previewUrl}
            alt="Preview"
            className="w-full max-h-64 object-contain rounded-lg bg-black/20"
          />
          {analyzing && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
              <div className="text-center text-white">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                <p>AI analyzing...</p>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-4 mb-4">
        <div>
          <Label htmlFor="type" className="text-white">
            Item Type *
          </Label>
          <Input
            id="type"
            value={itemType}
            onChange={(e) => setItemType(e.target.value)}
            placeholder="e.g., Shirt, Pants, Shoes"
            className="bg-white/10 border-white/20 text-white placeholder:text-purple-200"
          />
        </div>
        <div>
          <Label htmlFor="color" className="text-white">Color</Label>
          <Input
            id="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            placeholder="e.g., Black, Blue"
            className="bg-white/10 border-white/20 text-white placeholder:text-purple-200"
          />
        </div>
        <div>
          <Label htmlFor="brand" className="text-white">Brand</Label>
          <Input
            id="brand"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="e.g., Nike, H&M"
            className="bg-white/10 border-white/20 text-white placeholder:text-purple-200"
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileSelect}
          className="hidden"
          id="wardrobe-upload"
        />
        <label htmlFor="wardrobe-upload" className="flex-1">
          <Button
            type="button"
            variant="outline"
            className="w-full border-white/30 text-white hover:bg-white/10"
            asChild
          >
            <span>
              <Camera className="mr-2 h-4 w-4" />
              Select Photo
            </span>
          </Button>
        </label>

        <Button
          onClick={handleUpload}
          disabled={uploading || !selectedFile}
          className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
        >
          {uploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Adding...
            </>
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" />
              Add Item
            </>
          )}
        </Button>
      </div>
    </Card>
  );
};

export default AddItemForm;
