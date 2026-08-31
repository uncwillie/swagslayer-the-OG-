import { useState, useEffect, useMemo } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Shirt } from "lucide-react";
import { useNavigate } from "react-router-dom";
import WardrobeHeader from "@/components/wardrobe/WardrobeHeader";
import WardrobeFilters from "@/components/wardrobe/WardrobeFilters";
import AddItemForm from "@/components/wardrobe/AddItemForm";
import WardrobeItemCard, { WardrobeItem } from "@/components/wardrobe/WardrobeItemCard";
import Wardrobe360View from "@/components/wardrobe/Wardrobe360View";
import SmartMatchesModal, { OutfitMatch } from "@/components/wardrobe/SmartMatchesModal";
import { CountryCode, getCountryConfig } from "@/lib/countrySlang";

const Wardrobe = () => {
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list" | "360">("grid");
  const [countryCode, setCountryCode] = useState<CountryCode>('NG');
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [colorFilter, setColorFilter] = useState("all");
  const [isGeneratingMatches, setIsGeneratingMatches] = useState(false);
  const [showMatchesModal, setShowMatchesModal] = useState(false);
  const [outfitMatches, setOutfitMatches] = useState<OutfitMatch[]>([]);
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const countryConfig = getCountryConfig(countryCode);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate("/auth");
      return;
    }

    const { data, error } = await supabase
      .from("wardrobe_items")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching items:", error);
      return;
    }

    setItems((data as WardrobeItem[]) || []);
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        searchQuery === "" ||
        item.item_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.color?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.ai_description?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        categoryFilter === "all" ||
        item.category?.toLowerCase() === categoryFilter.toLowerCase() ||
        item.item_type.toLowerCase().includes(categoryFilter.toLowerCase());

      const matchesColor =
        colorFilter === "all" ||
        item.color?.toLowerCase().includes(colorFilter.toLowerCase());

      return matchesSearch && matchesCategory && matchesColor;
    });
  }, [items, searchQuery, categoryFilter, colorFilter]);

  const handleDelete = async (id: string, imageUrl: string) => {
    try {
      const { error } = await supabase.from("wardrobe_items").delete().eq("id", id);
      if (error) throw error;

      const path = imageUrl.split("/outfit-images/")[1];
      if (path) {
        await supabase.storage.from("outfit-images").remove([path]);
      }

      toast({ title: countryConfig.hasSlang ? "Item removed!" : "Item removed from wardrobe" });
      fetchItems();
    } catch (error: unknown) {
      console.error("Error:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      toast({ title: "Error removing item", description: errorMessage, variant: "destructive" });
    }
  };

  const handleWearToday = async (id: string) => {
    try {
      const item = items.find((i) => i.id === id);
      const newCount = (item?.wear_count || 0) + 1;

      const { error } = await supabase
        .from("wardrobe_items")
        .update({
          wear_count: newCount,
          last_worn: new Date().toISOString(),
        })
        .eq("id", id);

      if (error) throw error;

      // Check if overworn
      if (newCount > 8) {
        toast({
          title: "⚠️ Worn Frequently",
          description: "This item has been worn frequently. Consider giving it a rest.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Outfit logged!",
          description: `Worn ${newCount} times this month`,
        });
      }

      fetchItems();
    } catch (error: unknown) {
      console.error("Error:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      toast({ title: "Error updating item", description: errorMessage, variant: "destructive" });
    }
  };

  const handleSmartMatches = async () => {
    if (items.length < 2) {
      toast({
        title: "Add more items first",
        description: "You need at least 2 items for outfit suggestions",
        variant: "destructive",
      });
      return;
    }

    setIsGeneratingMatches(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();

      const baseUrl = import.meta.env.VITE_SUPABASE_URL || "";
      const response = await fetch(
        `${baseUrl}/functions/v1/analyze-wardrobe`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.access_token}`,
          },
          body: JSON.stringify({
            analysisType: "smart_matches",
            wardrobeItems: items.map((item) => ({
              id: item.id,
              type: item.item_type,
              category: item.category,
              color: item.color,
              style: item.style,
              pattern: item.pattern,
            })),
            countryCode,
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to generate matches");

      const matches = await response.json();

      if (Array.isArray(matches)) {
        setOutfitMatches(matches);
        setShowMatchesModal(true);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error: unknown) {
      console.error("Error:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      toast({
        title: "Error generating matches",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsGeneratingMatches(false);
    }
  };

  const handleSaveOutfit = async (match: OutfitMatch) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from("saved_outfits").insert({
        user_id: user.id,
        name: match.name,
        item_ids: match.item_ids,
        match_score: match.match_score,
        ai_explanation: match.explanation,
      });

      if (error) throw error;

      toast({
        title: "Outfit saved!",
      });
    } catch (error: unknown) {
      console.error("Error:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      toast({ title: "Error saving outfit", description: errorMessage, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen pt-20 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        <WardrobeHeader
          viewMode={viewMode}
          setViewMode={setViewMode}
          countryCode={countryCode}
          setCountryCode={setCountryCode}
          onSmartMatches={handleSmartMatches}
          isGenerating={isGeneratingMatches}
        />

        <AddItemForm onItemAdded={fetchItems} countryCode={countryCode} />

        <WardrobeFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          colorFilter={colorFilter}
          setColorFilter={setColorFilter}
        />

        {/* Items Grid / List / 360° */}
        {viewMode === "360" ? (
          filteredItems.length > 0 && (
            <Wardrobe360View
              items={filteredItems}
              onDelete={handleDelete}
              onWearToday={handleWearToday}
            />
          )
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
                : "space-y-3"
            }
          >
            {filteredItems.map((item) => (
              <WardrobeItemCard
                key={item.id}
                item={item}
                viewMode={viewMode}
                countryCode={countryCode}
                onDelete={handleDelete}
                onWearToday={handleWearToday}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {filteredItems.length === 0 && (
          <div className="text-center text-purple-200 py-12">
            <Shirt className="h-16 w-16 mx-auto mb-4 text-purple-300" />
            <p className="text-lg">
              {items.length === 0
                ? "Your wardrobe is empty. Start adding items!"
                : "No items match your filters"}
            </p>
          </div>
        )}

        {/* Smart Matches Modal */}
        <SmartMatchesModal
          open={showMatchesModal}
          onClose={() => setShowMatchesModal(false)}
          matches={outfitMatches}
          items={items}
          onSaveOutfit={handleSaveOutfit}
          countryCode={countryCode}
        />
      </div>
    </div>
  );
};

export default Wardrobe;
