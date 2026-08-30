import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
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
import type { CalendarEvent, WardrobeItem, OutfitSuggestion } from "@/pages/SwagCalendar";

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

type Props = {
  event: CalendarEvent;
  wardrobeItems: WardrobeItem[];
  generatingFor: string | null;
  expandedEvent: string | null;
  onToggleExpand: (id: string) => void;
  onGenerateOutfits: (event: CalendarEvent) => void;
  onDeleteEvent: (id: string) => void;
};

const CalendarEventCard = ({
  event,
  wardrobeItems,
  generatingFor,
  expandedEvent,
  onToggleExpand,
  onGenerateOutfits,
  onDeleteEvent,
}: Props) => {
  const getDaysUntil = (dateStr: string) => {
    const diff = new Date(dateStr).getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const getEventTypeLabel = (type: string) =>
    EVENT_TYPES.find(t => t.value === type)?.label || "📅 " + type;

  const getItemById = (id: string) => wardrobeItems.find(item => item.id === id);

  const daysUntil = getDaysUntil(event.event_date);
  const isPast = daysUntil < 0;
  const isUrgent = daysUntil <= 2 && daysUntil >= 0;
  const isExpanded = expandedEvent === event.id;
  const outfits: OutfitSuggestion[] = event.outfit_suggestions || [];

  return (
    <Card className={`overflow-hidden transition-all ${isUrgent ? "ring-2 ring-primary" : ""} ${isPast ? "opacity-60" : ""}`}>
      <div className="p-4 md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className="text-lg font-bold text-foreground truncate">{event.title}</h3>
              {isUrgent && (
                <Badge variant="destructive" className="text-xs">
                  {daysUntil === 0 ? "TODAY!" : `${daysUntil}d left`}
                </Badge>
              )}
              {isPast && <Badge variant="secondary" className="text-xs">Past</Badge>}
              {event.reminder_sent && !isPast && (
                <Badge variant="outline" className="text-xs text-primary border-primary">Auto-reminded</Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
              <span>{getEventTypeLabel(event.event_type)}</span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {new Date(event.event_date).toLocaleDateString("en-US", {
                  weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                })}
              </span>
              {event.venue && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {event.venue}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isPast && (
              <Button
                size="sm"
                onClick={() => onGenerateOutfits(event)}
                disabled={generatingFor === event.id}
                className="gap-1"
              >
                {generatingFor === event.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {generatingFor === event.id ? "Generating..." : outfits.length > 0 ? "Refresh" : "Get Outfits"}
              </Button>
            )}
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onDeleteEvent(event.id)}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {outfits.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="mt-3 gap-1 text-primary"
            onClick={() => onToggleExpand(event.id)}
          >
            <Shirt className="h-4 w-4" />
            {outfits.length} Outfit{outfits.length > 1 ? "s" : ""} Ready
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        )}
      </div>

      {isExpanded && outfits.length > 0 && (
        <div className="border-t border-border p-4 md:p-6 space-y-6 bg-muted/30">
          {outfits.map((outfit, idx) => (
            <div key={idx} className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-foreground flex items-center gap-2">
                  {idx === 0 && "☀️"}{idx === 1 && "⚡"}{idx === 2 && "👑"}
                  {outfit.name}
                </h4>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 text-primary fill-primary" />
                  <span className="font-bold text-foreground">{outfit.score}/10</span>
                </div>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                {outfit.items.map(itemId => {
                  const item = getItemById(itemId);
                  if (!item) return null;
                  return (
                    <div key={itemId} className="rounded-lg overflow-hidden bg-card border border-border">
                      <img
                        src={item.image_url}
                        alt={item.item_type}
                        className="w-full aspect-square object-cover"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                      <div className="p-1.5 text-center">
                        <p className="text-xs font-medium text-foreground truncate">{item.item_type}</p>
                        {item.color && <p className="text-[10px] text-muted-foreground">{item.color}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-primary/10 p-3 rounded-lg border border-primary/20">
                <p className="text-sm text-foreground">{outfit.reason}</p>
                {outfit.visualDesc && (
                  <p className="text-xs text-muted-foreground mt-1 italic">{outfit.visualDesc}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default CalendarEventCard;
