import { useState, useEffect } from "react";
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
  Calendar,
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
} from "lucide-react";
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

    const { error } = await supabase.from("calendar_events").insert({
      user_id: user.id,
      title: newEvent.title,
      event_type: newEvent.event_type,
      event_date: newEvent.event_date,
      venue: newEvent.venue || null,
      description: newEvent.description || null,
    });

    if (error) {
      toast({ title: "Error adding event", description: error.message, variant: "destructive" });
      return;
    }

    toast({ title: "Event added! 🎉" });
    setNewEvent({ title: "", event_type: "general", event_date: "", venue: "", description: "" });
    setAddDialogOpen(false);
    refreshData();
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

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-2 flex items-center justify-center gap-3">
            <Calendar className="h-10 w-10 text-primary" />
            SwagCalendar
          </h1>
          <p className="text-muted-foreground text-lg">
            Never show up underdressed again. AI outfit reminders for every event.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Label htmlFor="slang-toggle" className="text-sm text-muted-foreground">Slang Mode</Label>
            <Switch id="slang-toggle" checked={useSlang} onCheckedChange={setUseSlang} />
          </div>

          <div className="flex items-center gap-2">
            <GoogleCalendarSync onImportComplete={refreshData} />

            <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Event
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Add Upcoming Event</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Event Name</Label>
                    <Input
                      value={newEvent.title}
                      onChange={e => setNewEvent(p => ({ ...p, title: e.target.value }))}
                      placeholder="e.g., Tunde's Owambe"
                    />
                  </div>
                  <div>
                    <Label>Event Type</Label>
                    <Select
                      value={newEvent.event_type}
                      onValueChange={v => setNewEvent(p => ({ ...p, event_type: v }))}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {EVENT_TYPES.map(t => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Date & Time</Label>
                    <Input
                      type="datetime-local"
                      value={newEvent.event_date}
                      onChange={e => setNewEvent(p => ({ ...p, event_date: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label>Venue (optional)</Label>
                    <Input
                      value={newEvent.venue}
                      onChange={e => setNewEvent(p => ({ ...p, venue: e.target.value }))}
                      placeholder="e.g., Eko Hotel, Lagos"
                    />
                  </div>
                  <Button onClick={addEvent} className="w-full gap-2">
                    <Plus className="h-4 w-4" />
                    Save Event
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Events List */}
        {events.length === 0 ? (
          <Card className="p-12 text-center">
            <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold text-foreground mb-2">No events yet</h3>
            <p className="text-muted-foreground mb-4">
              Add your upcoming events and get AI-powered outfit suggestions!
            </p>
            <Button onClick={() => setAddDialogOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Your First Event
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {events.map(event => (
              <CalendarEventCard
                key={event.id}
                event={event}
                wardrobeItems={wardrobeItems}
                generatingFor={generatingFor}
                expandedEvent={expandedEvent}
                onToggleExpand={(id) => setExpandedEvent(expandedEvent === id ? null : id)}
                onGenerateOutfits={generateOutfits}
                onDeleteEvent={deleteEvent}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SwagCalendar;
