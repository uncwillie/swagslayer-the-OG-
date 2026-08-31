def generate_new_file():
    code = """import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import {
  Send, Sparkles, User, Image as ImageIcon, Mic, MicOff,
  Volume2, VolumeX, X, Camera, Calendar, ChevronDown, ArrowRight,
  Shirt, Palette, Settings2
} from "lucide-react";
import CountrySelector from "@/components/CountrySelector";
import { CountryCode, getCountryConfig } from "@/lib/countrySlang";
import { motion, AnimatePresence } from "framer-motion";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  image?: string;
  timestamp: string;
};

const COUNTRY_STARTERS: Record<string, string[]> = {
  NG: ["Should I wear a tie?", "What's the occasion?", "Dinner with friends"],
  INTL: ["Should I wear a tie?", "What's the occasion?", "Dinner with friends"],
};

const getCountryWelcomeMessage = (code: CountryCode): string => {
  return "How can I help with your style today?";
};

export default function FashionBuddy() {
  const [countryCode, setCountryCode] = useState<CountryCode>("NG");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "m1",
      role: "user",
      content: "Should I wear a tie?",
      timestamp: "10:00 AM",
    },
    {
      id: "m2",
      role: "assistant",
      content: "Not for this look. Try a clean pendant instead.",
      timestamp: "10:01 AM",
    },
    {
      id: "m3",
      role: "assistant",
      content: "What's the occasion?",
      timestamp: "10:01 AM",
    },
    {
      id: "m4",
      role: "user",
      content: "Dinner with friends",
      timestamp: "10:02 AM",
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{ data: string; mimeType: string; name: string } | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeakingId, setIsSpeakingId] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [weather, setWeather] = useState({ temp: 16, description: "Light rain", feels_like: 15 });
  const [occasion, setOccasion] = useState("Everyday");
  const [wardrobeItems, setWardrobeItems] = useState<any[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const countryConfig = getCountryConfig(countryCode);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Fetch Wardrobe Items
  useEffect(() => {
    const fetchWardrobe = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("wardrobe_items")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(4);
      if (data) setWardrobeItems(data);
    };
    fetchWardrobe();
  }, []);

  // Real weather fetcher
  const fetchRealWeather = async (): Promise<any> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) return resolve(null);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,apparent_temperature`);
            const data = await res.json();
            const wmoCodeMap: Record<number, string> = {
              0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
              45: "Fog", 48: "Depositing rime fog", 51: "Light drizzle", 53: "Moderate drizzle", 
              55: "Dense drizzle", 61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
              71: "Slight snow", 73: "Moderate snow", 75: "Heavy snow", 95: "Thunderstorm"
            };
            resolve({
              temp: Math.round(data.current.temperature_2m),
              feels_like: Math.round(data.current.apparent_temperature),
              description: wmoCodeMap[data.current.weather_code] || "Clear"
            });
          } catch (e) { resolve(null); }
        },
        () => resolve(null)
      );
    });
  };

  useEffect(() => {
    fetchRealWeather().then(w => {
      if (w) setWeather(w);
    });
  }, []);

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = "en-US";
      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join("");
        setInput(transcript);
      };
      recognition.onerror = (event: any) => {
        setIsListening(false);
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = recognition;
    }
    return () => {
      if (recognitionRef.current) recognitionRef.current.abort();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast({ title: "Not supported", description: "Your browser does not support Web Speech.", variant: "destructive" });
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        setIsListening(false);
      }
    }
  };

  const handleSpeak = (text: string, messageId: string) => {
    if (!("speechSynthesis" in window)) return;
    if (isSpeakingId === messageId) {
      window.speechSynthesis.cancel();
      setIsSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.trim());
    utterance.rate = 1.05;
    utterance.onend = () => setIsSpeakingId(null);
    utterance.onerror = () => setIsSpeakingId(null);
    setIsSpeakingId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage({
        data: reader.result as string,
        mimeType: file.type,
        name: file.name,
      });
      toast({ title: "Image attached!" });
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async (customText?: string) => {
    const textToSend = (customText !== undefined ? customText : input).trim();
    if ((!textToSend && !selectedImage) || isLoading) return;

    const userMsgId = `user_${Date.now()}`;
    const userMessage: Message = {
      id: userMsgId,
      role: "user",
      content: textToSend || (selectedImage ? "Check out this outfit!" : ""),
      image: selectedImage?.data,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    
    const imagePayload = selectedImage ? { image: selectedImage.data, mimeType: selectedImage.mimeType } : {};

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setSelectedImage(null);
    setIsLoading(true);

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend || "Inspect this outfit image and give detailed streetwear style advice in my selected country's slang!",
          countryCode,
          ...imagePayload,
        }),
      });
      
      if (!response.ok) throw new Error("Failed to get response");
      
      const data = await response.json();
      const assistantText = data.text || "Looking fresh and stylish!";
      const assistantMsgId = `bot_${Date.now()}`;
      const assistantMessage: Message = {
        id: assistantMsgId,
        role: "assistant",
        content: assistantText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      if (autoSpeak) handleSpeak(assistantText, assistantMsgId);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot_err_${Date.now()}`,
          role: "assistant",
          content: "Sorry, I couldn't process that right now. Keep your style clean!",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#061114] text-[#dce8e1] p-4 lg:p-8 font-sans">
      <div className="max-w-[1400px] mx-auto">
        
        {/* Header */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between mb-8 gap-6">
          <div>
            <h1 className="text-4xl lg:text-5xl font-serif text-white mb-2" style={{ fontFamily: "'Instrument Serif', serif" }}>
              Fashion Buddy
            </h1>
            <p className="text-[#91a3a3] text-sm md:text-base">Ask quick, personalized style questions.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 xl:gap-4">
            {/* Dialect Selector */}
            <div className="flex items-center gap-2 bg-[#0a1518] border border-[#29484b] rounded-xl px-4 py-2">
              <CountrySelector value={countryCode} onChange={setCountryCode} className="h-8 text-xs w-[130px] bg-transparent border-0 text-[#dce8e1] focus:ring-0" />
            </div>
            
            {/* Weather */}
            <div className="flex items-center gap-3 bg-[#0a1518] border border-[#29484b] rounded-xl py-2 px-4 h-12">
              <svg className="w-5 h-5 text-[#86e6d8]" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 20.5h14.5a4.5 4.5 0 0 0 .4-9 6.4 6.4 0 0 0-12.1-1.2A4.8 4.8 0 0 0 8 20.5Z"/><path d="m11 24-1 2M17 24l-1 2M23 24l-1 2"/></svg>
              <div className="text-xs">
                <div className="text-[#dce8e1] font-medium">{weather.temp}°C · {weather.description}</div>
                <div className="text-[#91a3a3] mt-0.5">Feels like {weather.feels_like}°C</div>
              </div>
            </div>
            
            {/* Occasion */}
            <div className="flex items-center bg-[#0a1518] border border-[#29484b] rounded-xl px-4 h-12 relative min-w-[140px]">
              <Calendar className="w-4 h-4 text-[#91a3a3] mr-2 shrink-0" />
              <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className="bg-transparent text-[#dce8e1] text-sm focus:outline-none appearance-none pr-8 w-full cursor-pointer">
                <option>Everyday</option><option>Work</option><option>Date night</option><option>Weekend</option>
              </select>
              <ChevronDown className="w-4 h-4 text-[#91a3a3] absolute right-4 pointer-events-none" />
            </div>
            
            <button className="bg-[#86e6d8] hover:bg-white text-[#061114] font-medium px-6 h-12 rounded-xl flex items-center gap-2 transition-colors shrink-0">
              <Sparkles className="w-4 h-4" /> Get my fit
            </button>
          </div>
        </div>

        {/* Main Split */}
        <div className="flex flex-col lg:flex-row gap-6 lg:h-[calc(100vh-160px)] min-h-[600px]">
          
          {/* Chat Interface */}
          <div className="flex-1 bg-[#0a1518] border border-[#29484b] rounded-3xl p-4 md:p-8 flex flex-col relative overflow-hidden">
            {/* Glowing vertical line */}
            <div className="absolute left-6 md:left-[3.25rem] top-8 bottom-[100px] w-px bg-gradient-to-b from-transparent via-[#4b6bfb] to-transparent opacity-60 shadow-[0_0_15px_3px_#4b6bfb]" />
            
            {/* Messages */}
            <div className="flex-1 overflow-y-auto no-scrollbar pb-6 z-10 relative space-y-6">
              {messages.map((m, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={m.id}
                  className={`flex w-full ${m.role === "user" ? "justify-end" : "justify-start pl-0 md:pl-2"}`}
                >
                  <div className={`flex items-start gap-4 max-w-[85%] ${m.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                    
                    {/* Icon Bubble */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${
                      m.role === "assistant" 
                        ? "bg-[#061114] border-[#86e6d8]/30 text-[#86e6d8] relative z-20 shadow-[0_0_15px_rgba(134,230,216,0.15)] ml-[-1rem] md:ml-0" 
                        : "bg-[#1a2628] border-[#29484b] text-[#91a3a3]"
                    }`}>
                      {m.role === "assistant" ? <Sparkles className="w-5 h-5" /> : <User className="w-5 h-5" />}
                    </div>

                    {/* Content Bubble */}
                    <div className={`py-4 px-6 rounded-2xl ${
                      m.role === "assistant" 
                        ? "bg-[#111c1d] border border-[#29484b] text-[#dce8e1] rounded-tl-sm"
                        : "bg-[#1a2628] border border-[#29484b]/50 text-[#dce8e1] rounded-tr-sm"
                    }`}>
                      {m.image && (
                        <div className="mb-3 rounded-xl overflow-hidden border border-[#29484b]">
                          <img src={m.image} alt="Upload" className="max-w-[200px] object-cover" />
                        </div>
                      )}
                      <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{m.content}</p>
                      
                      {m.role === "assistant" && (
                        <button 
                          onClick={() => handleSpeak(m.content, m.id)}
                          className="mt-3 text-xs text-[#86e6d8]/70 hover:text-[#86e6d8] flex items-center gap-1.5 transition-colors"
                        >
                          {isSpeakingId === m.id ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          {isSpeakingId === m.id ? "Stop" : "Listen"}
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {isLoading && (
                 <div className="flex w-full justify-start pl-0 md:pl-2">
                   <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-full bg-[#061114] border border-[#86e6d8]/30 flex items-center justify-center relative z-20 shadow-[0_0_15px_rgba(134,230,216,0.15)] ml-[-1rem] md:ml-0 text-[#86e6d8]">
                       <Sparkles className="w-5 h-5 animate-spin" />
                     </div>
                     <div className="py-3 px-5 rounded-2xl rounded-tl-sm bg-[#111c1d] border border-[#29484b]">
                        <span className="flex space-x-1">
                          <span className="w-2 h-2 bg-[#86e6d8]/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                          <span className="w-2 h-2 bg-[#86e6d8]/50 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                          <span className="w-2 h-2 bg-[#86e6d8]/50 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                        </span>
                     </div>
                   </div>
                 </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="relative z-20 mt-2">
              
              {/* Image Preview */}
              <AnimatePresence>
                {selectedImage && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="absolute -top-16 left-0 bg-[#111c1d] border border-[#29484b] p-2 rounded-xl flex items-center gap-3">
                    <img src={selectedImage.data} className="w-10 h-10 rounded object-cover" />
                    <span className="text-xs text-[#dce8e1] truncate max-w-[100px]">{selectedImage.name}</span>
                    <button onClick={() => setSelectedImage(null)} className="text-[#91a3a3] hover:text-white"><X className="w-4 h-4"/></button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Listening Indicator */}
              {isListening && (
                 <div className="absolute -top-10 left-0 text-[#86e6d8] text-xs flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#86e6d8] animate-ping" /> Listening...
                 </div>
              )}

              <input type="file" ref={fileInputRef} accept="image/*" onChange={handleImageSelect} className="hidden" />

              <div className="flex items-center gap-2 bg-[#111c1d] border border-[#29484b] rounded-2xl p-2 pl-4 focus-within:border-[#86e6d8]/50 transition-colors">
                
                {/* Voice / Mic */}
                <button 
                  onClick={toggleListening}
                  className={`p-2 rounded-xl transition-colors ${isListening ? "text-[#86e6d8] bg-[#86e6d8]/10" : "text-[#91a3a3] hover:text-[#dce8e1]"}`}
                  title="Voice input"
                >
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>

                {/* Camera / Image */}
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 text-[#91a3a3] hover:text-[#dce8e1] rounded-xl transition-colors"
                  title="Upload outfit image"
                >
                  <Camera className="w-5 h-5" />
                </button>

                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Ask your style question..."
                  className="flex-1 bg-transparent border-none text-[#dce8e1] placeholder:text-[#91a3a3] focus:outline-none focus:ring-0 text-sm md:text-base px-2"
                />

                <button
                  onClick={() => handleSend()}
                  disabled={isLoading || (!input.trim() && !selectedImage)}
                  className="bg-[#86e6d8] hover:bg-white text-[#061114] p-3 rounded-xl transition-colors disabled:opacity-50"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Sidebar - Style Context */}
          <div className="w-full lg:w-[320px] shrink-0 h-full overflow-y-auto no-scrollbar">
            <div className="bg-[#0a1518] border border-[#29484b] rounded-3xl p-6 h-full flex flex-col">
              <div className="flex items-center gap-2 mb-8 text-[#86e6d8]">
                <Sparkles className="w-5 h-5" />
                <h3 className="font-medium text-lg">Style context</h3>
              </div>

              {/* Wardrobe Preview */}
              <div className="mb-10">
                <h4 className="text-[#dce8e1] text-sm mb-4">Your wardrobe</h4>
                <div className="grid grid-cols-4 gap-2 mb-4">
                  {wardrobeItems.length > 0 ? (
                    wardrobeItems.slice(0, 4).map((item, i) => (
                      <div key={i} className="aspect-square rounded-xl border border-[#29484b] bg-[#111c1d] overflow-hidden flex items-center justify-center p-1">
                         {item.image_url ? (
                           <img src={item.image_url} alt="Item" className="w-full h-full object-cover rounded-lg" />
                         ) : (
                           <Shirt className="w-6 h-6 text-[#91a3a3]/30" />
                         )}
                      </div>
                    ))
                  ) : (
                    Array(4).fill(0).map((_, i) => (
                      <div key={i} className="aspect-square rounded-xl border border-[#29484b] bg-[#111c1d] flex items-center justify-center">
                        <span className="w-6 h-6 bg-[#29484b]/30 rounded-full"></span>
                      </div>
                    ))
                  )}
                </div>
                <button 
                  onClick={() => navigate('/wardrobe')}
                  className="w-full py-3 rounded-xl border border-[#29484b] text-[#9bc8bb] hover:bg-[#29484b]/30 flex items-center justify-between px-4 text-sm transition-colors"
                >
                  View wardrobe <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Preferences */}
              <div className="flex-1">
                <h4 className="text-[#dce8e1] text-sm mb-4">Your preferences</h4>
                <div className="space-y-5 mb-8">
                  
                  <div className="flex gap-4">
                    <div className="mt-0.5"><Shirt className="w-5 h-5 text-[#91a3a3]" /></div>
                    <div>
                      <div className="text-xs text-[#91a3a3] mb-0.5">Style</div>
                      <div className="text-sm text-[#dce8e1]">Streetwear, Minimal</div>
                    </div>
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="mt-0.5"><Palette className="w-5 h-5 text-[#91a3a3]" /></div>
                    <div>
                      <div className="text-xs text-[#91a3a3] mb-0.5">Colors</div>
                      <div className="text-sm text-[#dce8e1]">Neutrals, Black, White</div>
                    </div>
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="mt-0.5"><Calendar className="w-5 h-5 text-[#91a3a3]" /></div>
                    <div>
                      <div className="text-xs text-[#91a3a3] mb-0.5">Occasion</div>
                      <div className="text-sm text-[#dce8e1]">Casual, Everyday</div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="mt-0.5"><Settings2 className="w-5 h-5 text-[#91a3a3]" /></div>
                    <div>
                      <div className="text-xs text-[#91a3a3] mb-0.5">Fit preference</div>
                      <div className="text-sm text-[#dce8e1]">Relaxed, Oversized</div>
                    </div>
                  </div>

                </div>
                
                <button className="w-full mt-auto py-3 rounded-xl border border-[#29484b] text-[#9bc8bb] hover:bg-[#29484b]/30 flex items-center justify-between px-4 text-sm transition-colors">
                  Edit preferences <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
"""
    with open('client/src/pages/FashionBuddy.tsx', 'w') as f:
        f.write(code)

generate_new_file()
