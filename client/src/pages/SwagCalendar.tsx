import { useState, useEffect } from "react";
import { startOfWeek, addDays, format, isSameDay } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

import {
  Calendar as CalendarIcon,
  Plus,
  Sparkles,
  Trash2,
  Clock,
  MapPin,
  Shirt,
  Star,
  ChevronDown,
  ChevronUp,
  Loader2,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Cloud,
  Moon,
  Bookmark,
  RefreshCw,
} from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import CalendarEventCard from "@/components/calendar/CalendarEventCard";
import GoogleCalendarSync from "@/components/calendar/GoogleCalendarSync";

const EVENT_TYPES = [
  { value: "owambe", label: "🎉 Owambe / Party" },
  { value: "date_night", label: "💕 Date Night" },
  { value: "concert", label: "🎵 Concert" },
  { value: "wedding", label: "💒 Wedding" },
  { value: "work", label: "💼 Work / Office" },
  { value: "interview", label: "🎯 Interview" },
  { value: "casual", label: "☀️ Casual Hangout" },
  { value: "church", label: "⛪ Church / Religious" },
  { value: "dinner", label: "🍽️ Dinner / Restaurant" },
  { value: "gym", label: "🏋️ Gym / Sports" },
  { value: "travel", label: "✈️ Travel" },
  { value: "general", label: "📅 General" },
];

export type CalendarEvent = {
  id: string;
  title: string;
  event_type: string;
  event_date: string;
  venue: string | null;
  description: string | null;
  outfit_suggestions: any;
  reminder_sent: boolean;
};

export type WardrobeItem = {
  id: string;
  image_url: string;
  item_type: string;
  color: string | null;
  brand: string | null;
  style: string | null;
  wear_count: number | null;
  wear_condition: string | null;
  material: string | null;
  pattern: string | null;
};

export type OutfitSuggestion = {
  name: string;
  items: string[];
  score: number;
  reason: string;
  visualDesc: string;
};

const REQUEST_TIMEOUT_MS = 12000;

const SwagCalendar = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [useSlang, setUseSlang] = useState(true);
  const [loading, setLoading] = useState(true);
  const [generatingFor, setGeneratingFor] = useState<string | null>(null);
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: "",
    event_type: "general",
    event_date: "",
    venue: "",
    description: "",
  });
  const { toast } = useToast();
  const navigate = useNavigate();
  const [userId, setUserId] = useState<string | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);

  const withTimeout = async <T,>(promise: Promise<T>, message: string): Promise<T> => {
    return Promise.race([
      promise,
      new Promise<T>((_, reject) =>
        window.setTimeout(() => reject(new Error(message)), REQUEST_TIMEOUT_MS)
      ),
    ]);
  };

  const loadData = async (nextUserId: string) => {
    setLoading(true);

    try {
      const [eventsRes, wardrobeRes, profileRes] = await withTimeout(
        Promise.all([
          supabase.from("calendar_events").select("*").order("event_date", { ascending: true }),
          supabase.from("wardrobe_items").select("*"),
          supabase.from("user_profiles").select("*").eq("user_id", nextUserId).maybeSingle(),
        ]),
        "Request timed out while loading your calendar"
      );

      if (eventsRes.error) throw eventsRes.error;
      if (wardrobeRes.error) throw wardrobeRes.error;
      if (profileRes.error && profileRes.error.code !== "PGRST116") throw profileRes.error;

      setEvents(eventsRes.data || []);
      setWardrobeItems(wardrobeRes.data || []);
      setUserProfile(profileRes.data || null);
    } catch (error) {
      console.error("Error loading calendar data:", error);
      toast({
        title: "Couldn’t load SwagCalendar",
        description: "Please refresh and try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        const userResp = (await withTimeout(
          supabase.auth.getUser(),
          "Session check timed out"
        )) as { data: { user: any }; error: any };
        const user = userResp?.data?.user;
        const error = userResp?.error;

        if (error) throw error;

        if (!user) {
          if (active) {
            setLoading(false);
            navigate("/auth");
          }
          return;
        }

        if (!active) return;
        setUserId(user.id);
        await loadData(user.id);
      } catch (error) {
        console.error("Error initializing SwagCalendar:", error);
        if (active) {
          setLoading(false);
          toast({
            title: "Couldn’t load SwagCalendar",
            description: "Please refresh and try again.",
            variant: "destructive",
          });
        }
      }
    };

    void initialize();

    return () => {
      active = false;
    };
  }, [navigate]);

  const refreshData = () => {
    if (userId) {
      void loadData(userId);
    }
  };

  const addEvent = async () => {
    if (!newEvent.title || !newEvent.event_date) {
      toast({ title: "Fill in event name and date", variant: "destructive" });
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: insertedEvent, error } = await supabase.from("calendar_events").insert({
      user_id: user.id,
      title: newEvent.title,
      event_type: newEvent.event_type,
      event_date: newEvent.event_date,
      venue: newEvent.venue || null,
      description: newEvent.description || null,
    }).select().single();

    if (error) {
      toast({ title: "Error adding event", description: error.message, variant: "destructive" });
      return;
    }

    toast({ title: "Event added! 🎉 Generating outfit..." });
    setNewEvent({ title: "", event_type: "general", event_date: "", venue: "", description: "" });
    setAddDialogOpen(false);
    
    // Auto-generate outfit in the background
    if (insertedEvent) {
      setEvents(prev => [...prev, insertedEvent]);
      generateOutfits(insertedEvent);
    } else {
      refreshData();
    }
  };

  const deleteEvent = async (id: string) => {
    await supabase.from("calendar_events").delete().eq("id", id);
    toast({ title: "Event removed" });
    refreshData();
  };

  const generateOutfits = async (event: CalendarEvent) => {
    if (wardrobeItems.length < 2) {
      toast({ title: "Add more items to your wardrobe first!", variant: "destructive" });
      return;
    }

    setGeneratingFor(event.id);

    try {
      const { data, error } = await supabase.functions.invoke("generate-outfit-reminders", {
        body: {
          wardrobeItems,
          event: {
            title: event.title,
            event_type: event.event_type,
            event_date: event.event_date,
            venue: event.venue,
          },
          userProfile,
          useSlang,
          countryCode: userProfile?.country_code || "INTL",
        },
      });

      if (error) throw error;

      if (data?.outfits) {
        await supabase
          .from("calendar_events")
          .update({ outfit_suggestions: data.outfits })
          .eq("id", event.id);

        setEvents(prev =>
          prev.map(e => e.id === event.id ? { ...e, outfit_suggestions: data.outfits } : e)
        );
        setExpandedEvent(event.id);
        toast({ title: "3 fire outfits ready! 🔥" });
      }
    } catch (error: any) {
      console.error("Error generating outfits:", error);
      const msg = error?.message || "Failed to generate outfits";
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setGeneratingFor(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(addDays(new Date(), weekOffset * 7), { weekStartsOn: 1 }), i));

  const mockImages = [
    "/src/assets/images/swagslayer_hero_confused_to_confident.png",
    "/src/assets/images/swagslayer_outfit_rating.png",
    "/src/assets/images/swagslayer_trend_analyzer.png",
    "/src/assets/images/swagslayer_digital_wardrobe.png"
  ];

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="w-full mx-auto bg-[#030708] rounded-3xl p-6 md:p-8 min-h-[85vh] border border-[#1a2e32]">
        
        {/* Controls Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-12">
          <div>
            <h1 className="text-5xl font-serif text-white mb-2">Swag Calendar</h1>
            <p className="text-muted-foreground text-lg">
              Planned fits around weather, schedule, and occasion.
            </p>
          </div>

          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-4 bg-[#0a0f12] border border-[#29484b] rounded-xl px-4 py-2 h-12">
              <ChevronLeft 
                className="h-4 w-4 text-muted-foreground cursor-pointer hover:text-white" 
                onClick={() => setWeekOffset(prev => prev - 1)}
              />
              <div className="flex items-center gap-2 text-white text-sm font-medium">
                <CalendarIcon className="h-4 w-4" />
                {weekOffset === 0 ? "This week" : weekOffset === 1 ? "Next week" : weekOffset === -1 ? "Last week" : format(weekDays[0], "MMM d")}
              </div>
              <ChevronRight 
                className="h-4 w-4 text-muted-foreground cursor-pointer hover:text-white"
                onClick={() => setWeekOffset(prev => prev + 1)}
              />
            </div>

            <GoogleCalendarSync onImportComplete={refreshData} />
          </div>
        </div>

        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogContent className="sm:max-w-md bg-[#0a0f12] border-[#29484b] text-white">
            <DialogHeader>
              <DialogTitle>Add Upcoming Event</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Event Name</Label>
                <Input
                  className="bg-black/50 border-[#29484b]"
                  value={newEvent.title}
                  onChange={e => setNewEvent(p => ({ ...p, title: e.target.value }))}
                  placeholder="e.g., Dinner with friends"
                />
              </div>
              <div>
                <Label>Event Type</Label>
                <Select
                  value={newEvent.event_type}
                  onValueChange={v => setNewEvent(p => ({ ...p, event_type: v }))}
                >
                  <SelectTrigger className="bg-black/50 border-[#29484b]"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0a0f12] border-[#29484b] text-white">
                    {EVENT_TYPES.map(t => (
                      <SelectItem key={t.value} value={t.value} className="focus:bg-[var(--cyan)] focus:text-black">{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Date & Time</Label>
                <Input
                  className="bg-black/50 border-[#29484b]"
                  type="datetime-local"
                  value={newEvent.event_date}
                  onChange={e => setNewEvent(p => ({ ...p, event_date: e.target.value }))}
                />
              </div>
              <div>
                <Label>Venue (optional)</Label>
                <Input
                  className="bg-black/50 border-[#29484b]"
                  value={newEvent.venue}
                  onChange={e => setNewEvent(p => ({ ...p, venue: e.target.value }))}
                  placeholder="e.g., Soho House"
                />
              </div>
              <Button onClick={addEvent} className="w-full gap-2 bg-[var(--cyan)] text-black hover:bg-[var(--cyan)]/90 border-none font-bold">
                <Plus className="h-4 w-4" />
                Save Event
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-8 items-start">
          
          {/* Weekly Grid */}
          <div className="border border-[#1a2e32] rounded-2xl bg-[#0a0f12] p-6 xl:col-span-1 overflow-x-auto">
            <div className="grid grid-cols-7 gap-4 min-w-[800px] h-[550px]">
              {weekDays.map((day, idx) => {
                const dayEvents = events.filter(e => isSameDay(new Date(e.event_date), day));
                const firstEvent = dayEvents[0];
                const hasEvent = !!firstEvent;
                let displayImage = mockImages[idx % mockImages.length];
                
                if (hasEvent && firstEvent.outfit_suggestions?.length > 0) {
                  const firstItemObj = wardrobeItems.find(w => w.id === firstEvent.outfit_suggestions[0].items[0]);
                  if (firstItemObj) {
                    displayImage = firstItemObj.image_url;
                  }
                }

                return (
                  <div key={day.toISOString()} className="flex flex-col h-full">
                    <div className="text-center mb-6">
                      <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">{format(day, 'EEE')}</div>
                      <div className="text-xl font-medium text-white/90">{format(day, 'd')}</div>
                    </div>

                    {hasEvent ? (
                      <div className="flex-1 rounded-xl border border-[#29484b] bg-black overflow-hidden relative flex flex-col group cursor-pointer hover:border-[var(--cyan)] transition-colors">
                        <div className="p-3 bg-gradient-to-b from-black via-black/80 to-transparent absolute top-0 w-full z-10 flex flex-col items-center gap-1 text-[11px] pt-3">
                          <span className="text-[var(--cyan)] font-medium text-center">{format(day, 'EEEE')} · {EVENT_TYPES.find(t => t.value === firstEvent.event_type)?.label.split(' ')[1] || firstEvent.event_type}</span>
                          <span className="text-white/80 flex items-center gap-1 mt-1"><CloudRain className="h-3 w-3"/> 62°F</span>
                        </div>

                        <div className="flex-1 relative">
                          <img src={displayImage} className="w-full h-full object-cover object-top absolute inset-0 opacity-80 group-hover:opacity-100 transition-opacity" alt="Outfit" />
                        </div>

                        <div className="p-3 bg-gradient-to-t from-[#060a0c] via-[#060a0c]/95 to-transparent flex flex-col justify-end z-10 pt-16 absolute bottom-0 w-full min-h-[100px]">
                          <h4 className="text-white font-medium text-sm mb-1 line-clamp-1 pr-4">{firstEvent.title}</h4>
                          <p className="text-[10px] text-muted-foreground line-clamp-2 pr-4 leading-snug">{firstEvent.description || "Comfortable & weather-ready"}</p>
                          <Bookmark className="h-4 w-4 text-[var(--cyan)] absolute bottom-3 right-3 opacity-50 hover:opacity-100" />
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 rounded-xl border border-dashed border-[#1a2e32] flex flex-col items-center justify-center text-muted-foreground hover:bg-white/5 hover:border-white/20 transition-colors cursor-pointer" onClick={() => {
                        setNewEvent(p => ({ ...p, event_date: format(day, "yyyy-MM-dd'T'12:00") }));
                        setAddDialogOpen(true);
                      }}>
                        <Plus className="h-5 w-5 mb-2 text-white/20" />
                        <span className="text-xs font-medium text-white/30">Plan outfit</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weather Sidebar */}
          <div className="flex flex-col">
            <h2 className="text-2xl font-serif mb-6 text-white tracking-wide">Weather-ready fits</h2>
            
            <div className="flex flex-col gap-4">
              <Card className="border border-[#1a2e32] bg-[#0a0f12] p-5 rounded-xl flex gap-4 items-start">
                <div className="h-10 w-10 min-w-[40px] rounded-full border border-white/10 flex items-center justify-center">
                  <CloudRain className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h4 className="text-[var(--cyan)] font-medium mb-1 text-sm">Light rain</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">Water-resistant layers and breathable fabrics to keep you dry and comfortable.</p>
                </div>
              </Card>

              <Card className="border border-[#1a2e32] bg-[#0a0f12] p-5 rounded-xl flex gap-4 items-start">
                <div className="h-10 w-10 min-w-[40px] rounded-full border border-white/10 flex items-center justify-center">
                  <Cloud className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h4 className="text-[var(--cyan)] font-medium mb-1 text-sm">Mild days</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">Light layers and versatile pieces for all-day comfort and movement.</p>
                </div>
              </Card>

              <Card className="border border-[#1a2e32] bg-[#0a0f12] p-5 rounded-xl flex gap-4 items-start">
                <div className="h-10 w-10 min-w-[40px] rounded-full border border-white/10 flex items-center justify-center">
                  <Moon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h4 className="text-[var(--cyan)] font-medium mb-1 text-sm">Cool nights</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">Smart outerwear and elevated looks that transition into the night.</p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SwagCalendar;
