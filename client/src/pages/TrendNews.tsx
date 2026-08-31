import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  Newspaper, TrendingUp, Share2, Sparkles, 
  CalendarIcon, Plus, X, Settings, Loader2, ShoppingBag
} from "lucide-react";
import { format, subDays, subMonths } from "date-fns";
import CountrySelector from "@/components/CountrySelector";
import { cn } from "@/lib/utils";
import type { CountryCode } from "@/lib/countrySlang";

interface TrendItem {
  name: string;
  trendScore: number;
  description: string;
  imageUrl?: string;
  whereToShop: { name: string; link: string; price: string }[];
}

interface BrandNewsItem {
  brand: string;
  headline: string;
  slangSummary: string;
  cleanSummary: string;
  type: "drop" | "collab" | "sale" | "news";
}

interface TrendNewsData {
  trends: TrendItem[];
  brandNews: BrandNewsItem[];
}

const TrendNews = () => {
  const [timePeriod, setTimePeriod] = useState("7d");
  const [customDateStart, setCustomDateStart] = useState<Date>();
  const [customDateEnd, setCustomDateEnd] = useState<Date>();
  const [slangMode, setSlangMode] = useState(true);
  const [countryCode, setCountryCode] = useState<CountryCode>("NG");
  const [city, setCity] = useState("Lagos");
  const [favoriteBrands, setFavoriteBrands] = useState<string[]>(["Nike", "Zara", "Adidas"]);
  const [newBrand, setNewBrand] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);
  const [trendData, setTrendData] = useState<TrendNewsData | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (profile) {
      setCity(profile.city || "Lagos");
      setCountryCode((profile.country_code || "NG") as CountryCode);
      setFavoriteBrands(profile.favorite_brands || ["Nike", "Zara", "Adidas"]);
    }
  };

  const saveUserProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("user_profiles")
      .upsert({
        user_id: user.id,
        city,
        country_code: countryCode,
        favorite_brands: favoriteBrands,
      }, { onConflict: "user_id" });

    if (!error) {
      toast({ title: "Profile saved!" });
    }
  };

  const getDateRange = () => {
    const now = new Date();
    switch (timePeriod) {
      case "24h": return { start: subDays(now, 1), end: now };
      case "7d": return { start: subDays(now, 7), end: now };
      case "30d": return { start: subDays(now, 30), end: now };
      case "3m": return { start: subMonths(now, 3), end: now };
      case "custom": return { start: customDateStart, end: customDateEnd };
      default: return { start: subDays(now, 7), end: now };
    }
  };

  const fetchTrendNews = async () => {
    setLoading(true);
    try {
      const dateRange = getDateRange();
      const { data, error } = await supabase.functions.invoke("trend-news", {
        body: {
          city,
          countryCode,
          favoriteBrands,
          timePeriod: {
            start: dateRange.start?.toISOString(),
            end: dateRange.end?.toISOString(),
            label: timePeriod
          },
          slangMode
        }
      });

      if (error) throw error;
      setTrendData(data);
    } catch (err) {
      console.error("Error fetching trend news:", err);
      toast({ 
        title: "Error loading trends", 
        description: "Please try again",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async (item: TrendItem | BrandNewsItem) => {
    const text = "name" in item 
      ? `Check out ${item.name} trending at ${item.trendScore}%! 🔥` 
      : `${item.brand}: ${slangMode ? item.slangSummary : item.cleanSummary}`;
    
    if (navigator.share) {
      await navigator.share({ text, url: window.location.href });
    } else {
      await navigator.clipboard.writeText(text);
      toast({ title: "Copied to clipboard!" });
    }
  };

  const addBrand = () => {
    if (newBrand && !favoriteBrands.includes(newBrand)) {
      setFavoriteBrands([...favoriteBrands, newBrand]);
      setNewBrand("");
    }
  };

  const removeBrand = (brand: string) => {
    setFavoriteBrands(favoriteBrands.filter(b => b !== brand));
  };

  const getNewsTypeBadge = (type: string) => {
    const styles: Record<string, string> = {
      drop: "bg-primary/20 text-primary",
      collab: "bg-accent/20 text-accent-foreground",
      sale: "bg-green-500/20 text-green-600",
      news: "bg-muted text-muted-foreground"
    };
    return styles[type] || styles.news;
  };

  return (
    <div className="flex-1 w-full min-h-[calc(100vh-80px)] bg-[#060b0c] text-[#f4f8f6] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[#86e6d8]/10 rounded-xl">
              <Newspaper className="h-8 w-8 text-[#86e6d8]" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-[#f4f8f6]">Trend News</h1>
              <p className="text-[#879493]">What's hot in {city} right now</p>
            </div>
          </div>
          
          <Button 
            variant="outline" 
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-2 bg-[#111c1d] border-[#29484b] text-[#f4f8f6] hover:bg-[#29484b] hover:text-[#f4f8f6]"
          >
            <Settings className="h-4 w-4" />
            Settings
          </Button>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <Card className="bg-[#0b1213] border-[#29484b] shadow-xl">
            <CardHeader>
              <CardTitle className="text-lg text-[#f4f8f6]">Personalize Your Feed</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* City & Country */}
                <div className="space-y-3">
                  <Label className="text-[#f4f8f6]">Your City</Label>
                  <Input 
                    value={city} 
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Lagos, Port Harcourt"
                    className="bg-[#111c1d] border-[#29484b] text-white focus-visible:ring-[#86e6d8] focus-visible:border-[#86e6d8] placeholder:text-[#879493]"
                  />
                  <CountrySelector 
                    value={countryCode} 
                    onChange={setCountryCode} 
                  />
                </div>

                {/* Favorite Brands */}
                <div className="space-y-3">
                  <Label className="text-[#f4f8f6]">Favorite Brands</Label>
                  <div className="flex gap-2">
                    <Input 
                      value={newBrand}
                      onChange={(e) => setNewBrand(e.target.value)}
                      placeholder="Add a brand..."
                      onKeyPress={(e) => e.key === "Enter" && addBrand()}
                      className="bg-[#111c1d] border-[#29484b] text-white focus-visible:ring-[#86e6d8] focus-visible:border-[#86e6d8] placeholder:text-[#879493]"
                    />
                    <Button onClick={addBrand} size="icon" className="bg-[#86e6d8] text-[#060b0c] hover:bg-[#61d6c7]">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {favoriteBrands.map((brand) => (
                      <Badge 
                        key={brand} 
                        variant="secondary"
                        className="flex items-center gap-1 px-3 py-1 bg-[#111c1d] text-[#f4f8f6] border border-[#29484b]"
                      >
                        {brand}
                        <X 
                          className="h-3 w-3 cursor-pointer hover:text-red-400" 
                          onClick={() => removeBrand(brand)}
                        />
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <Button onClick={saveUserProfile} className="w-full md:w-auto bg-[#86e6d8] text-[#060b0c] hover:bg-[#61d6c7] font-bold">
                Save Preferences
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Filters Bar */}
        <Card className="bg-[#0b1213] border-[#29484b] shadow-xl">
          <CardContent className="py-4">
            <div className="flex flex-wrap items-center gap-4">
              {/* Time Period */}
              <div className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-[#879493]" />
                <Select value={timePeriod} onValueChange={setTimePeriod}>
                  <SelectTrigger className="w-40 bg-[#111c1d] border-[#29484b] text-[#f4f8f6] focus:ring-[#86e6d8]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#0b1213] border-[#29484b] text-[#f4f8f6]">
                    <SelectItem value="24h">Last 24 hours</SelectItem>
                    <SelectItem value="7d">Last 7 days</SelectItem>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="3m">Last 3 months</SelectItem>
                    <SelectItem value="custom">Custom range</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Custom Date Range */}
              {timePeriod === "custom" && (
                <div className="flex items-center gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm" className="bg-[#111c1d] border-[#29484b] text-[#f4f8f6]">
                        {customDateStart ? format(customDateStart, "PPP") : "Start date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-[#0b1213] border-[#29484b] text-[#f4f8f6]">
                      <Calendar
                        mode="single"
                        selected={customDateStart}
                        onSelect={setCustomDateStart}
                      />
                    </PopoverContent>
                  </Popover>
                  <span className="text-[#879493]">to</span>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm" className="bg-[#111c1d] border-[#29484b] text-[#f4f8f6]">
                        {customDateEnd ? format(customDateEnd, "PPP") : "End date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-[#0b1213] border-[#29484b] text-[#f4f8f6]">
                      <Calendar
                        mode="single"
                        selected={customDateEnd}
                        onSelect={setCustomDateEnd}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              )}

              {/* Slang Toggle */}
              <div className="flex items-center gap-2 ml-auto">
                <Label htmlFor="slang-toggle" className="text-sm text-[#f4f8f6]">
                  Slang Mode
                </Label>
                <Switch
                  id="slang-toggle"
                  checked={slangMode}
                  onCheckedChange={setSlangMode}
                  className="data-[state=checked]:bg-[#86e6d8]"
                />
              </div>

              {/* Fetch Button */}
              <Button onClick={fetchTrendNews} disabled={loading} className="bg-[#86e6d8] text-[#060b0c] hover:bg-[#61d6c7] font-bold">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Get Trends
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Loading State */}
        {loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="bg-[#0b1213] border-[#29484b]">
                <Skeleton className="aspect-[4/5] w-full bg-[#111c1d]" />
                <CardContent className="space-y-3 pt-4">
                  <Skeleton className="h-6 w-3/4 bg-[#111c1d]" />
                  <Skeleton className="h-4 w-full bg-[#111c1d]" />
                  <Skeleton className="h-4 w-1/2 bg-[#111c1d]" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Trend Items Grid */}
        {!loading && trendData?.trends && trendData.trends.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-[#f4f8f6] mb-4 flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-[#86e6d8]" />
              Trending in {city}
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {trendData.trends.map((trend, index) => (
                <Card 
                  key={index} 
                  className="bg-[#0b1213] border-[#29484b] overflow-hidden group hover:shadow-[0_10px_30px_rgba(134,230,216,0.1)] hover:border-[#86e6d8]/50 transition-all hover:-translate-y-1"
                >
                  {trend.imageUrl && (
                    <div className="aspect-[4/5] overflow-hidden bg-[#111c1d]">
                      <img 
                        src={trend.imageUrl} 
                        alt={trend.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <h3 className="font-bold text-[#f4f8f6]">{trend.name}</h3>
                      <Badge className="bg-[#86e6d8]/20 text-[#86e6d8] font-bold border-none">
                        {trend.trendScore}%
                      </Badge>
                    </div>
                    <p className="text-sm text-[#879493]">{trend.description}</p>
                    
                    {/* Where to Shop */}
                    {trend.whereToShop && trend.whereToShop.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1 text-xs text-[#879493]">
                          <ShoppingBag className="h-3 w-3" />
                          Where to cop:
                        </div>
                        {trend.whereToShop.map((shop, i) => (
                          <a
                            key={i}
                            href={shop.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between text-sm p-2 bg-[#111c1d] rounded-lg hover:bg-[#29484b]/50 transition-colors border border-[#29484b]"
                          >
                            <span className="font-medium text-[#f4f8f6]">{shop.name}</span>
                            <span className="text-[#86e6d8] font-bold">{shop.price}</span>
                          </a>
                        ))}
                      </div>
                    )}

                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleShare(trend)}
                      className="w-full text-[#879493] hover:text-[#86e6d8] hover:bg-[#86e6d8]/10"
                    >
                      <Share2 className="mr-2 h-4 w-4" />
                      Share
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Brand News Section */}
        {!loading && trendData?.brandNews && trendData.brandNews.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-[#f4f8f6] mb-4 flex items-center gap-2">
              <Newspaper className="h-6 w-6 text-[#86e6d8]" />
              Brand Updates
            </h2>
            <div className="space-y-4">
              {trendData.brandNews.map((news, index) => (
                <Card 
                  key={index}
                  className="bg-[#0b1213] border-[#29484b] hover:border-[#86e6d8]/50 transition-colors"
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-lg text-[#f4f8f6]">{news.brand}</span>
                          <Badge className={news.type === "sale" ? "bg-green-500/20 text-green-400" : "bg-[#86e6d8]/20 text-[#86e6d8]"}>
                            {news.type.charAt(0).toUpperCase() + news.type.slice(1)}
                          </Badge>
                        </div>
                        <h3 className="font-semibold text-[#f4f8f6]">{news.headline}</h3>
                        <p className="text-[#879493]">
                          {slangMode ? news.slangSummary : news.cleanSummary}
                        </p>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleShare(news)}
                        className="text-[#879493] hover:text-[#86e6d8] hover:bg-[#86e6d8]/10"
                      >
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* Empty State */}
        {!loading && !trendData && (
          <Card className="bg-[#0b1213] border-[#29484b]">
            <CardContent className="py-16 text-center">
              <Sparkles className="h-16 w-16 mx-auto text-[#86e6d8]/40 mb-4" />
              <h3 className="text-xl font-bold text-[#f4f8f6] mb-2">Ready to see what's trending?</h3>
              <p className="text-[#879493] mb-6">
                Select a time period and click "Get Trends" to discover the hottest styles in {city}
              </p>
              <Button onClick={fetchTrendNews} className="bg-[#86e6d8] text-[#060b0c] hover:bg-[#61d6c7] font-bold">
                <Sparkles className="mr-2 h-4 w-4" />
                Get Trends
              </Button>
            </CardContent>
          </Card>
        )}

      </div>
    </div>
  );
};

export default TrendNews;
