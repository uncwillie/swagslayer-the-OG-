import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import {
  Send, Sparkles, User, Image as ImageIcon, Mic, MicOff,
  Volume2, VolumeX, X, Camera, Calendar, ChevronDown, ArrowRight,
  Shirt, Palette, Settings2, Bot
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
  NG: [
    "How I go pepper dem for this owambe tonight?",
    "Check my steeze: what kicks go with oversized cargo?",
    "Suggest a sharp sapa-proof streetwear fit",
    "Rate my drip combination with this top",
  ],
  GH: [
    "Chale, what fit I go rock to shock everybody this weekend?",
    "Which sneakers dey be with baggie jeans paaa?",
    "Help me style a clean street outfit",
    "Is this color combo too known or it dey be?",
  ],
  KE: [
    "Maze, niambie the cleanest sherehe fit for tonight",
    "How can I style my sneakers na oversized tee?",
    "Form ni gani ya weekend street fashion?",
    "Check this luku and give me tips",
  ],
  ZA: [
    "Howzit! Give me a lekker jol outfit for Saturday",
    "Which kicks make this fit look hectic and sharp?",
    "Help me style clean streetwear bru",
    "Rate this street combination",
  ],
  US: [
    "Rate my oversized street drip fr fr — is it valid?",
    "What kicks go best with boxy hoodies and flared cargo?",
    "Give me an effortless vintage aesthetic fit",
    "How do I elevate this silhouette?",
  ],
  UK: [
    "Wagwan! Give me a bare sick fit for the weekend innit",
    "What trainers match these cargo trousers mate?",
    "Style a cold terrace / roadman streetwear look",
    "Is this fit certified class or bait?",
  ],
  JM: [
    "Wah gwaan! Give mi a criss outfit for di weekend",
    "How to rock dis fit so style deh pon point?",
    "What shoes match wid dis badman swag?",
    "Suggest a clean like whistle ensemble",
  ],
  INTL: [
    "How can I elevate this streetwear silhouette?",
    "What footwear pairs best with relaxed trousers?",
    "Give me a modern minimalist outfit formula",
    "What accessories will take this fit to the next level?",
  ],
};

const getCountryWelcomeMessage = (code: CountryCode): string => {
  switch (code) {
    case "NG": return "👑 How far! I be your AI Fashion Buddy. Send me your fit, snap a picture, or ask any styling question — we go make sure you pepper dem everywhere you step! No cap!";
    case "US": return "👑 What's good! I'm your AI Fashion Buddy. Upload your fit, speak your question, or tap a prompt — let's make sure you ate and left no crumbs with this drip fr fr!";
    case "UK": return "👑 Wagwan mate! I'm your AI Fashion Buddy. Drop your garmz, snap a pic, or ask for styling tips — we'll make sure your fit is bare peng and certified class innit!";
    case "ZA": return "👑 Howzit bru! I'm your AI Fashion Buddy. Drop your fit or voice note — let's put together a proper lekker street look for the jol!";
    default: return "👑 Welcome! I'm your AI Fashion Buddy. Upload an outfit picture, speak with voice, or type your questions to get tailored style advice and elevate your drip!";
  }
};

export default function FashionBuddy() {
  const [countryCode, setCountryCode] = useState<CountryCode>("NG");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: getCountryWelcomeMessage("NG"),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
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
  const starters = COUNTRY_STARTERS[countryCode] || COUNTRY_STARTERS.INTL;

  // Update welcome message if country changes and no other messages exist
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === "welcome") {
        return [{
          id: "welcome",
          role: "assistant",
          content: getCountryWelcomeMessage(countryCode),
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        }];
      }
      return prev;
    });
  }, [countryCode]);
  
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
        .order("created_at", { ascending: false });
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
          wardrobeContext: wardrobeItems,
          weatherContext: weather,
          preferenceContext: {
            style: "Streetwear, Minimal",
            colors: "Neutrals, Black, White",
            occasion: occasion,
            fit: "Relaxed, Oversized"
          },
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
          <div className="flex-1 bg-[#0a1518] rounded-3xl p-4 md:p-8 flex flex-col relative overflow-hidden border border-[#29484b]/50">
            {/* Slang Active Badge */}
            <div className="mb-6 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#061114] border border-[#29484b]/50 text-xs md:text-sm shadow-sm">
              <span className="font-bold text-[#dce8e1] flex items-center gap-1.5 whitespace-nowrap">
                <span className="bg-[#111c1d] px-1.5 py-0.5 rounded text-[10px]">{countryConfig.code}</span> {countryConfig.name} Slang Active
              </span>
              <span className="text-[#29484b] mx-1 hidden sm:inline">•</span>
              <span className="text-[#91a3a3] truncate hidden sm:inline">
                {countryConfig.hasSlang ? `Authentic street slang enabled (${countryConfig.slangExamples.slice(0, 4).join(", ")}, etc.)` : "Modern street fashion styling enabled"}
              </span>
            </div>
            
            {/* Messages */}
            <div className="flex-1 overflow-y-auto no-scrollbar pb-6 z-10 relative space-y-6">
              {messages.map((m, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={m.id}
                  className={`flex w-full ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`rounded-2xl p-4 md:p-5 max-w-[95%] md:max-w-[85%] w-full shadow-lg ${
                    m.role === "assistant" 
                      ? "bg-[#111c1d] border border-[#29484b]" 
                      : "bg-[#1a2628] border border-[#29484b]/50"
                  }`}>
                    {/* Header */}
                    <div className="flex items-center justify-between mb-3 text-xs font-mono">
                      {m.role === "assistant" ? (
                        <div className="flex items-center gap-2 text-[#dce8e1]">
                          <Bot className="w-4 h-4 text-[#86e6d8]" />
                          <span className="font-semibold tracking-wider text-xs">Fashion Buddy</span>
                          <span className="text-[#91a3a3] font-bold text-[10px]">{countryCode}</span>
                        </div>
                      ) : (
                        <div className="text-[#91a3a3]">{m.timestamp}</div>
                      )}
                      
                      {m.role === "assistant" ? (
                         <div className="text-[#91a3a3]">{m.timestamp}</div>
                      ) : (
                         <div className="flex items-center gap-2 text-[#dce8e1]">
                          <span className="font-semibold tracking-wider text-xs">You</span>
                          <User className="w-4 h-4 text-[#86e6d8]" />
                        </div>
                      )}
                    </div>

                    {/* Body */}
                    {m.image && (
                      <div className="mb-3 rounded-xl overflow-hidden border border-[#29484b] max-w-[200px]">
                        <img src={m.image} alt="Upload" className="w-full h-auto object-cover" />
                      </div>
                    )}
                    <div className={`text-[#dce8e1] text-sm md:text-base leading-relaxed whitespace-pre-wrap ${m.role === 'user' ? 'text-right' : ''}`}>
                      {m.content}
                    </div>

                    {/* Footer for Assistant */}
                    {m.role === "assistant" && (
                      <div className="mt-4 pt-3 border-t border-[#29484b]/50 flex items-center justify-between text-xs text-[#91a3a3]">
                        <button 
                          onClick={() => handleSpeak(m.content, m.id)}
                          className="flex items-center gap-1.5 hover:text-[#dce8e1] transition-colors font-medium"
                        >
                          {isSpeakingId === m.id ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                          {isSpeakingId === m.id ? "Stop Advice" : "Listen Advice"}
                        </button>
                        <span className="uppercase tracking-widest font-mono text-[10px] hidden sm:inline">{countryCode} STREET STYLE</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              
              {isLoading && (
                 <div className="flex w-full justify-start">
                   <div className="rounded-2xl p-5 w-[85%] bg-[#111c1d] border border-[#29484b] shadow-lg">
                     <div className="flex items-center gap-2 text-[#dce8e1] mb-3 text-xs font-mono">
                        <Bot className="w-4 h-4 text-[#86e6d8]" />
                        <span className="font-semibold tracking-wider text-xs">Fashion Buddy</span>
                     </div>
                     <div className="py-2">
                        <span className="flex space-x-1.5">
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

            {/* Quick Prompts */}
            {messages.length <= 2 && (
              <div className="relative z-20 mb-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
                {starters.map((starter, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(starter)}
                    className="whitespace-nowrap text-xs md:text-sm px-4 py-2 rounded-full bg-[#111c1d] border border-[#29484b] text-[#dce8e1] hover:bg-[#29484b]/50 transition-colors shrink-0"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            )}
            
            {/* Input Area */}
            <div className="relative z-20">
              
              {/* Image Preview */}
              <AnimatePresence>
                {selectedImage && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="absolute -top-16 left-14 bg-[#111c1d] border border-[#29484b] p-2 rounded-xl flex items-center gap-3 shadow-lg">
                    <img src={selectedImage.data} className="w-10 h-10 rounded object-cover" />
                    <span className="text-xs text-[#dce8e1] truncate max-w-[100px]">{selectedImage.name}</span>
                    <button onClick={() => setSelectedImage(null)} className="text-[#91a3a3] hover:text-[#ff6b6b] transition-colors"><X className="w-4 h-4"/></button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Listening Indicator */}
              {isListening && (
                 <div className="absolute -top-10 left-16 text-[#86e6d8] text-xs flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#86e6d8] animate-ping" /> Listening...
                 </div>
              )}

              <input type="file" ref={fileInputRef} accept="image/*" onChange={handleImageSelect} className="hidden" />
              
              <div className="flex items-center gap-2 md:gap-3">
                {/* Camera */}
                <button onClick={() => fileInputRef.current?.click()} className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-[#29484b] bg-[#111c1d] hover:bg-[#29484b]/50 flex items-center justify-center text-[#91a3a3] hover:text-[#dce8e1] transition-colors shrink-0">
                  <Camera className="w-4 h-4 md:w-5 md:h-5" />
                </button>
                {/* Mic */}
                <button onClick={toggleListening} className={`w-10 h-10 md:w-12 md:h-12 rounded-full border flex items-center justify-center transition-colors shrink-0 ${isListening ? "border-[#86e6d8] bg-[#86e6d8]/20 text-[#86e6d8]" : "border-[#29484b] bg-[#111c1d] hover:bg-[#29484b]/50 text-[#91a3a3] hover:text-[#dce8e1]"}`}>
                  {isListening ? <MicOff className="w-4 h-4 md:w-5 md:h-5" /> : <Mic className="w-4 h-4 md:w-5 md:h-5" />}
                </button>
                
                {/* Text Input Pill */}
                <div className="flex-1 relative">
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
                    placeholder={`Ask in ${countryConfig.name} style (e.g. "${starters[0] || 'How should I style this?'}")`}
                    className="w-full h-10 md:h-12 bg-[#111c1d] border border-[#29484b] rounded-full pl-4 md:pl-5 pr-10 md:pr-12 text-[#dce8e1] placeholder:text-[#91a3a3]/70 focus:outline-none focus:border-[#86e6d8]/50 text-xs md:text-sm"
                  />
                  <button
                    onClick={() => handleSend()}
                    disabled={isLoading || (!input.trim() && !selectedImage)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 md:w-8 md:h-8 flex items-center justify-center text-[#86e6d8] hover:text-white transition-colors disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Footer info */}
              <div className="flex items-center justify-between mt-3 px-1 md:px-2 text-[9px] md:text-[10px] text-[#91a3a3] font-mono">
                <div className="flex items-center gap-1"><span className="text-[#dce8e1] text-xs">💡</span> Tap Mic to speak, Camera to attach fit photos</div>
                <div>Slang: {countryConfig.name}</div>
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
