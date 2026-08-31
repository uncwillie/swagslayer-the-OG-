import { useEffect, useMemo, useState } from "react";
import { ChevronDown, TrendingUp, Shirt, ArrowRight, Loader2, Search, Clock, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { brandListFromProfile, useAuth } from "@/contexts/AuthContext";

type StoryCategory = "all" | "drops" | "runway" | "pricing" | "culture" | "popular" | "general";

type Story = {
  category: Exclude<StoryCategory, "all">;
  title: string;
  description: string;
  imageUrl: string;
  icon: "chart" | "jacket";
  styleTags?: string[];
};

const FILTERS: { id: StoryCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "drops", label: "Drops" },
  { id: "runway", label: "Runway" },
  { id: "pricing", label: "Pricing" },
  { id: "culture", label: "Culture" },
  { id: "popular", label: "Popular" },
  { id: "general", label: "General" },
];

const TIMELINES = [
  { id: "24h", label: "Last 24 hours" },
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
  { id: "3m", label: "Last 3 months" },
];

const CURATED_STORIES: Story[] = [
  {
    category: "popular",
    title: "The looks actually winning the streets",
    description: "What people in your city are wearing on repeat—not runway theory, the real rotation.",
    imageUrl: "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=1400&q=80",
    icon: "jacket",
    styleTags: ["streetwear", "utility", "everyday"],
  },
  {
    category: "runway",
    title: "The return of relaxed tailoring",
    description: "Soft silhouettes, unstructured shapes, and elevated ease—tailoring dials it down without losing impact.",
    imageUrl: "https://images.unsplash.com/photo-1617137968427-85924c800a43?auto=format&fit=crop&w=1400&q=80",
    icon: "chart",
    styleTags: ["formal", "tailoring", "minimalist"],
  },
  {
    category: "culture",
    title: "Why utility layers are everywhere",
    description: "Functional details meet street-ready form. Utility isn't a trend—it's the new standard.",
    imageUrl: "https://images.unsplash.com/photo-1520975954732-57dd22299614?auto=format&fit=crop&w=1400&q=80",
    icon: "jacket",
    styleTags: ["utility", "streetwear", "workwear"],
  },
  {
    category: "drops",
    title: "Quiet luxury sneakers hit the street",
    description: "Muted runners and tonal leather are replacing loud collabs as the daily flex.",
    imageUrl: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1400&q=80",
    icon: "chart",
    styleTags: ["sneakers", "athleisure", "minimalist"],
  },
  {
    category: "pricing",
    title: "Where elevated basics actually cost less",
    description: "Mid-tier labels are cutting prices on heavyweight tees and wide trousers without watering down the cut.",
    imageUrl: "https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=1400&q=80",
    icon: "jacket",
    styleTags: ["everyday", "basics"],
  },
  {
    category: "general",
    title: "Neutrals with one sharp accent",
    description: "Charcoal, bone, and olive stay the base worldwide. One metal or color hit is doing all the talking—no brand required.",
    imageUrl: "https://images.unsplash.com/photo-1618244972963-dbee1a7edc95?auto=format&fit=crop&w=1400&q=80",
    icon: "chart",
    styleTags: ["minimalist", "everyday", "general"],
  },
];

const StoryIcon = ({ icon }: { icon: Story["icon"] }) => (
  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#86e6d8] text-[#061114] mb-4">
    {icon === "jacket" ? <Shirt className="h-4 w-4" /> : <TrendingUp className="h-4 w-4" />}
  </span>
);

const TrendNews = () => {
  const { toast } = useToast();
  const { profile } = useAuth();
  const city = profile?.city || "your city";
  const brands = brandListFromProfile(profile);

  const [filter, setFilter] = useState<StoryCategory>("all");
  const [timeline, setTimeline] = useState("7d");
  const [showTimeline, setShowTimeline] = useState(false);
  const [styleQuery, setStyleQuery] = useState("");
  const [stories, setStories] = useState<Story[]>(CURATED_STORIES);
  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(false);

  const timelineLabel = TIMELINES.find((t) => t.id === timeline)?.label || "Last 7 days";

  const visible = useMemo(() => {
    const q = styleQuery.trim().toLowerCase();
    return stories.filter((s) => {
      const matchesFilter = filter === "all" ? true : s.category === filter;
      const matchesStyle =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.styleTags?.some((tag) => tag.includes(q));
      return matchesFilter && matchesStyle;
    });
  }, [filter, stories, styleQuery]);

  const fetchFresh = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("trend-news", {
        body: {
          city: profile?.city,
          countryCode: profile?.country_code || "NG",
          slangMode: false,
          timeline,
          style: styleQuery,
          filter,
          brands,
        },
      });
      if (error) throw error;
      if (data?.stories?.length) {
        setStories(
          data.stories.map((s: any) => ({
            category: s.category || "general",
            title: s.title || s.name,
            description: s.description,
            imageUrl: s.imageUrl,
            icon: s.icon === "jacket" ? "jacket" : "chart",
            styleTags: s.styleTags || [],
          }))
        );
      }
    } catch {
      toast({ title: "Showing curated feed", description: "Live stories unavailable right now." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeline, filter, profile?.city]);

  return (
    <div className="min-h-screen bg-[#061114] text-[#dce8e1] p-4 lg:p-8 font-sans">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-5">
          <div>
            <h1 className="text-4xl md:text-[2.75rem] font-serif text-white mb-2 tracking-tight">Trend News</h1>
            <p className="text-[#91a3a3] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              Curated for {city}
              {brands.length ? ` · ${brands.join(", ")}` : ""}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap w-full lg:w-auto">
            <div className="relative">
              <button
                onClick={() => setShowTimeline(!showTimeline)}
                className="flex items-center justify-between gap-3 bg-[#0a1518] border border-[#29484b] hover:border-[#86e6d8]/50 rounded-xl px-4 h-12 min-w-[180px]"
              >
                <span className="flex items-center gap-2 text-[#dce8e1]">
                  <Clock className="w-4 h-4 text-[#91a3a3]" />
                  {timelineLabel}
                </span>
                <ChevronDown className="w-4 h-4 text-[#91a3a3]" />
              </button>
              {showTimeline && (
                <div className="absolute top-full mt-2 right-0 w-full bg-[#0a1518] border border-[#29484b] rounded-xl p-2 z-50 shadow-xl">
                  {TIMELINES.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => { setTimeline(opt.id); setShowTimeline(false); }}
                      className="w-full text-left px-3 py-2 text-sm text-[#dce8e1] hover:bg-[#111c1d] rounded-lg"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <label className="flex items-center gap-2 bg-[#0a1518] border border-[#29484b] rounded-xl px-4 h-12 flex-1 min-w-[220px] focus-within:border-[#86e6d8]/50">
              <Search className="w-4 h-4 text-[#91a3a3] shrink-0" />
              <input
                value={styleQuery}
                onChange={(e) => setStyleQuery(e.target.value)}
                placeholder="Search a fashion style…"
                className="bg-transparent outline-none text-sm text-[#dce8e1] placeholder:text-[#91a3a3] w-full"
              />
            </label>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mb-8">
          {FILTERS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              title={
                tab.id === "popular"
                  ? `Trends reigning in ${city}`
                  : tab.id === "general"
                    ? "General fashion news, not just your brands"
                    : undefined
              }
              className={`px-4 h-10 rounded-xl text-sm font-medium shrink-0 border transition-colors ${
                filter === tab.id
                  ? "bg-[#111c1d] border-[#86e6d8]/60 text-white"
                  : "bg-transparent border-[#29484b] text-[#91a3a3] hover:text-white hover:border-[#86e6d8]/40"
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button
            onClick={fetchFresh}
            disabled={loading}
            className="ml-auto px-4 h-10 rounded-xl text-sm border border-[#29484b] text-[#91a3a3] hover:text-white shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Refresh"}
          </button>
        </div>

        {visible.length === 0 ? (
          <p className="text-[#91a3a3] py-16 text-center">No stories in this lane yet. Try another style or timeline.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {visible.map((story) => (
              <article
                key={story.title}
                className="bg-[#0a1518] border border-[#29484b] rounded-[22px] overflow-hidden group hover:border-[#86e6d8]/35 transition-colors"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#111c1d]">
                  <img
                    src={story.imageUrl}
                    alt={story.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <div className="p-6 md:p-7">
                  <StoryIcon icon={story.icon} />
                  <h2 className="text-[1.65rem] leading-tight font-serif text-white mb-3">{story.title}</h2>
                  <p className="text-[#91a3a3] text-[15px] leading-relaxed mb-5">{story.description}</p>
                  <button
                    onClick={() => setActiveStory(story)}
                    className="inline-flex items-center gap-2 text-[#86e6d8] text-sm font-medium hover:text-white transition-colors"
                  >
                    Read story <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {activeStory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70" onClick={() => setActiveStory(null)}>
          <div
            className="max-w-xl w-full bg-[#0a1518] border border-[#29484b] rounded-3xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={activeStory.imageUrl} alt="" className="w-full h-56 object-cover" />
            <div className="p-6">
              <StoryIcon icon={activeStory.icon} />
              <h2 className="text-2xl font-serif text-white mb-3">{activeStory.title}</h2>
              <p className="text-[#91a3a3] leading-relaxed mb-6">{activeStory.description}</p>
              <button
                onClick={() => setActiveStory(null)}
                className="px-4 h-10 rounded-xl bg-[#86e6d8] text-[#061114] font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrendNews;
