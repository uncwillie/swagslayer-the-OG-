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
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Newspaper className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Trend News</h1>
              <p className="text-muted-foreground">What's hot in {city} right now</p>
            </div>
          </div>
          
          <Button 
            variant="outline" 
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-2"
          >
            <Settings className="h-4 w-4" />
            Settings
          </Button>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg">Personalize Your Feed</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* City & Country */}
                <div className="space-y-3">
                  <Label>Your City</Label>
                  <Input 
                    value={city} 
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Lagos, Port Harcourt"
                  />
                  <CountrySelector 
                    value={countryCode} 
                    onChange={setCountryCode} 
                  />
                </div>

                {/* Favorite Brands */}
                <div className="space-y-3">
                  <Label>Favorite Brands</Label>
                  <div className="flex gap-2">
                    <Input 
                      value={newBrand}
                      onChange={(e) => setNewBrand(e.target.value)}
                      placeholder="Add a brand..."
                      onKeyPress={(e) => e.key === "Enter" && addBrand()}
                    />
                    <Button onClick={addBrand} size="icon">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {favoriteBrands.map((brand) => (
                      <Badge 
                        key={brand} 
                        variant="secondary"
                        className="flex items-center gap-1 px-3 py-1"
                      >
                        {brand}
                        <X 
                          className="h-3 w-3 cursor-pointer hover:text-destructive" 
                          onClick={() => removeBrand(brand)}
                        />
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <Button onClick={saveUserProfile} className="w-full md:w-auto">
                Save Preferences
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Filters Bar */}
        <Card className="bg-card border-border">
          <CardContent className="py-4">
            <div className="flex flex-wrap items-center gap-4">
              {/* Time Period */}
              <div className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                <Select value={timePeriod} onValueChange={setTimePeriod}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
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
                      <Button variant="outline" size="sm">
                        {customDateStart ? format(customDateStart, "PPP") : "Start date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={customDateStart}
                        onSelect={setCustomDateStart}
                      />
                    </PopoverContent>
                  </Popover>
                  <span className="text-muted-foreground">to</span>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm">
                        {customDateEnd ? format(customDateEnd, "PPP") : "End date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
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
                <Label htmlFor="slang-toggle" className="text-sm text-muted-foreground">
                  Slang Mode
                </Label>
                <Switch
                  id="slang-toggle"
                  checked={slangMode}
                  onCheckedChange={setSlangMode}
                />
              </div>

              {/* Fetch Button */}
              <Button onClick={fetchTrendNews} disabled={loading}>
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
              <Card key={i} className="bg-card">
                <Skeleton className="aspect-[4/5] w-full" />
                <CardContent className="space-y-3 pt-4">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Trend Items Grid */}
        {!loading && trendData?.trends && trendData.trends.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-primary" />
              Trending in {city}
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {trendData.trends.map((trend, index) => (
                <Card 
                  key={index} 
                  className="bg-card border-border overflow-hidden group hover:shadow-xl transition-all hover:-translate-y-1"
                >
                  {trend.imageUrl && (
                    <div className="aspect-[4/5] overflow-hidden bg-muted">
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
                      <h3 className="font-bold text-foreground">{trend.name}</h3>
                      <Badge className="bg-primary/20 text-primary font-bold">
                        {trend.trendScore}%
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{trend.description}</p>
                    
                    {/* Where to Shop */}
                    {trend.whereToShop && trend.whereToShop.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <ShoppingBag className="h-3 w-3" />
                          Where to cop:
                        </div>
                        {trend.whereToShop.map((shop, i) => (
                          <a
                            key={i}
                            href={shop.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between text-sm p-2 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                          >
                            <span className="font-medium text-foreground">{shop.name}</span>
                            <span className="text-primary font-bold">{shop.price}</span>
                          </a>
                        ))}
                      </div>
                    )}

                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleShare(trend)}
                      className="w-full"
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
            <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Newspaper className="h-6 w-6 text-primary" />
              Brand Updates
            </h2>
            <div className="space-y-4">
              {trendData.brandNews.map((news, index) => (
                <Card 
                  key={index}
                  className="bg-card border-border hover:border-primary/50 transition-colors"
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-lg text-foreground">{news.brand}</span>
                          <Badge className={getNewsTypeBadge(news.type)}>
                            {news.type.charAt(0).toUpperCase() + news.type.slice(1)}
                          </Badge>
                        </div>
                        <h3 className="font-semibold text-foreground">{news.headline}</h3>
                        <p className="text-muted-foreground">
                          {slangMode ? news.slangSummary : news.cleanSummary}
                        </p>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleShare(news)}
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
          <Card className="bg-card border-border">
            <CardContent className="py-16 text-center">
              <Sparkles className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-bold text-foreground mb-2">Ready to see what's trending?</h3>
              <p className="text-muted-foreground mb-6">
                Select a time period and click "Get Trends" to discover the hottest styles in {city}
              </p>
              <Button onClick={fetchTrendNews}>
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
