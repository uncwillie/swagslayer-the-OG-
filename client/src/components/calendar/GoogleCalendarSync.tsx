import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, RefreshCw } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import firebaseConfig from '../../../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/calendar.readonly');

// Google Calendar icon as inline SVG
const GoogleCalendarIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
    <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
    <path d="M3 10h18" stroke="currentColor" strokeWidth="2" />
    <path d="M16 2v4M8 2v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <circle cx="12" cy="16" r="1.5" fill="currentColor" />
  </svg>
);

type Props = {
  onImportComplete: () => void;
};

const GoogleCalendarSync = ({ onImportComplete }: Props) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState<any[]>([]);
  const [selectedEvents, setSelectedEvents] = useState<Set<string>>(new Set());
  const [importing, setImporting] = useState(false);
  const { toast } = useToast();

  const handleGoogleAuth = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (!credential?.accessToken) {
        throw new Error('Failed to get access token from Google.');
      }
      
      setOpen(true);
      fetchGoogleEvents(credential.accessToken);
    } catch (error: any) {
      console.error('Sign in error:', error);
      toast({
        title: "Google Calendar Sync Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const fetchGoogleEvents = async (accessToken: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("google-calendar-sync", {
        body: { action: "fetch-events", accessToken },
      });

      if (error) throw error;

      setEvents(data.events || []);
      setSelectedEvents(new Set((data.events || []).map((e: any) => e.google_event_id)));
    } catch (error: any) {
      toast({ title: "Error fetching events", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const importSelected = async () => {
    const toImport = events.filter(e => selectedEvents.has(e.google_event_id));
    if (toImport.length === 0) return;

    setImporting(true);
    try {
      const { data, error } = await supabase.functions.invoke("google-calendar-sync", {
        body: { action: "import-events", events: toImport },
      });

      if (error) throw error;

      toast({ title: `Imported ${data.imported} events! 🎉${data.skipped > 0 ? ` (${data.skipped} already existed)` : ""}` });
      setOpen(false);
      setEvents([]);
      onImportComplete();
    } catch (error: any) {
      toast({ title: "Error importing", description: error.message, variant: "destructive" });
    } finally {
      setImporting(false);
    }
  };

  const toggleEvent = (id: string) => {
    setSelectedEvents(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-[var(--cyan)] text-black hover:bg-[var(--cyan)]/90 h-12 px-6 rounded-xl font-medium text-sm border-none" onClick={(e) => {
          e.preventDefault();
          handleGoogleAuth();
        }}>
          <RefreshCw className="h-4 w-4" />
          Sync your google calendar
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import from Google Calendar</DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">Fetching your events...</span>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-8 space-y-4">
            <p className="text-muted-foreground">No upcoming events found in your Google Calendar.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Select events to import ({selectedEvents.size}/{events.length} selected)
            </p>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {events.map((event: any) => (
                <label
                  key={event.google_event_id}
                  className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent/5 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedEvents.has(event.google_event_id)}
                    onChange={() => toggleEvent(event.google_event_id)}
                    className="rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{event.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(event.event_date).toLocaleDateString("en-US", {
                        weekday: "short", month: "short", day: "numeric",
                      })}
                      {event.venue && ` · ${event.venue}`}
                    </p>
                  </div>
                </label>
              ))}
            </div>
            <Button
              onClick={importSelected}
              disabled={importing || selectedEvents.size === 0}
              className="w-full gap-2"
            >
              {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Import {selectedEvents.size} Event{selectedEvents.size !== 1 ? "s" : ""}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default GoogleCalendarSync;
