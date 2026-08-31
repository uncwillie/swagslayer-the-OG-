import { useState, useEffect, useMemo } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Upload, ChevronRight, Shirt, Layers, Footprints, Gem } from "lucide-react";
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
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    outerwear: true,
    tops: true,
    bottoms: true,
    shoes: true,
    accessories: true
  });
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

  // Group items by category for display
  const groupedItems = useMemo(() => {
    const grouped: Record<string, WardrobeItem[]> = {};
    const order = ['outerwear', 'tops', 'bottoms', 'shoes', 'footwear', 'accessories'];
    const categoryMap: Record<string, string> = {
      'shoes': 'shoes',
      'footwear': 'shoes',
      'sneakers': 'shoes'
    };
    
    filteredItems.forEach(item => {
      let category = (item.category || 'outerwear').toLowerCase();
      // Map footwear to shoes for consistent grouping
      if (category === 'footwear' || category === 'sneakers') {
        category = 'shoes';
      }
      
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(item);
    });
    
    return order.filter(cat => grouped[cat]).map(cat => ({
      name: cat.charAt(0).toUpperCase() + cat.slice(1),
      icon: cat,
      items: grouped[cat]
    }));
  }, [filteredItems]);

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
          <div className="space-y-6">
            {groupedItems.map((group) => {
              const isExpanded = expandedCategories[group.icon] !== false;
              const categoryName = group.name.charAt(0).toUpperCase() + group.name.slice(1);
              
              return (
                <div key={group.icon} className="border-b border-white/10 pb-6">
                  {/* Category Header with Expand Arrow */}
                  <button
                    onClick={() => setExpandedCategories(prev => ({
                      ...prev,
                      [group.icon]: !prev[group.icon]
                    }))}
                    className="w-full flex items-center gap-4 mb-6 group hover:opacity-80 transition-opacity"
                  >
                    <div className="h-10 w-10 flex items-center justify-center text-teal-400 text-lg">
                      {group.icon === 'outerwear' && <Layers className="w-6 h-6" />}
                      {group.icon === 'tops' && <Shirt className="w-6 h-6" />}
                      {group.icon === 'bottoms' && (
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 21v-8M19 21v-8M5 13l2-10h10l2 10M5 13h14M12 13v8" />
                        </svg>
                      )}
                      {group.icon === 'shoes' && <Footprints className="w-6 h-6" />}
                      {group.icon === 'accessories' && <Gem className="w-6 h-6" />}
                    </div>
                    <h2 className="text-2xl font-serif text-white flex-1 text-left">
                      {categoryName}
                    </h2>
                    <ChevronRight 
                      className={`h-6 w-6 text-teal-400 transition-transform shrink-0 ${
                        isExpanded ? 'rotate-90' : ''
                      }`} 
                    />
                  </button>

                  {/* Category Items - Collapsible Grid */}
                  {isExpanded && (
                    <div className="w-full">
                      <div
                        className={
                          viewMode === "grid"
                            ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"
                            : "space-y-3"
                        }
                      >
                        {group.items.map((item) => (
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
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State with Demo Layout */}
        {filteredItems.length === 0 && (
          <div className="space-y-6">
            {/* Demo structure showing grouped categories */}
            {['outerwear', 'tops', 'bottoms', 'shoes', 'accessories'].map(category => {
              const isExpanded = expandedCategories[category] !== false;
              const categoryName = category.charAt(0).toUpperCase() + category.slice(1);
              
              return (
                <div key={category} className="border-b border-white/10 pb-6">
                  {/* Category Header with Expand Arrow */}
                  <button
                    onClick={() => setExpandedCategories(prev => ({
                      ...prev,
                      [category]: !prev[category]
                    }))}
                    className="w-full flex items-center gap-4 mb-6 group hover:opacity-80 transition-opacity"
                  >
                    <div className="h-10 w-10 flex items-center justify-center text-teal-400 text-lg">
                      {category === 'outerwear' && '🧥'}
                      {category === 'tops' && '👕'}
                      {category === 'bottoms' && '👖'}
                      {category === 'shoes' && '👟'}
                      {category === 'accessories' && '⌚'}
                    </div>
                    <h2 className="text-2xl font-serif text-white flex-1 text-left">
                      {categoryName}
                    </h2>
                    <ChevronRight 
                      className={`h-6 w-6 text-teal-400 transition-transform ${
                        isExpanded ? 'rotate-90' : ''
                      }`} 
                    />
                  </button>

                  {/* Empty placeholder for items */}
                  {isExpanded && (
                    <div className="pl-16">
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        <div className="aspect-square bg-white/10 border-2 border-dashed border-white/20 rounded-lg flex items-center justify-center">
                          <div className="text-center">
                            <Upload className="h-8 w-8 text-white/40 mx-auto mb-2" />
                            <p className="text-sm text-white/40">Add items</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            
            {/* Original empty state message */}
            <div className="text-center text-purple-200 py-12 mt-8">
              <Shirt className="h-16 w-16 mx-auto mb-4 text-purple-300" />
              <p className="text-lg">
                Your wardrobe is empty. Start adding items!
              </p>
            </div>
          </div>
        )}

        {/* Smart Combinations Modal */}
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
