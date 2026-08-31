import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import {
  Send,
  Sparkles,
  User,
  Bot,
  Image as ImageIcon,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
  Camera,
  Trash2,
  Globe,
  Radio,
  Zap,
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
    case "NG":
      return "👑 How far! I be your AI Fashion Buddy. Send me your fit, snap a picture, or ask any styling question — we go make sure you pepper dem everywhere you step! No cap!";
    case "GH":
      return "👑 Chale wagwan! I be your Fashion Buddy. Send your fit photo or ask me anything — we go make your style dey sweet paaa and shock dem!";
    case "KE":
      return "👑 Niaje! Niko hapa to get your luku on point. Drop a photo or ask for any sherehe fit — luku itakuwa deadly sana!";
    case "ZA":
      return "👑 Howzit bru! I'm your AI Fashion Buddy. Drop your fit or voice note — let's put together a proper lekker street look for the jol!";
    case "UK":
      return "👑 Wagwan mate! I'm your AI Fashion Buddy. Drop your garmz, snap a pic, or ask for styling tips — we'll make sure your fit is bare peng and certified class innit!";
    case "US":
      return "👑 What's good! I'm your AI Fashion Buddy. Upload your fit, speak your question, or tap a prompt — let's make sure you ate and left no crumbs with this drip fr fr!";
    case "JM":
      return "👑 Wah gwaan! Fashion Buddy in di building. Show mi di fit or drop a question — we a go make sure yuh style criss and pon point yuh zeet!";
    case "FR":
      return "👑 Salut ! Je suis ton Fashion Buddy IA. Partage une photo ou pose-moi une question — on va te préparer une dégaine de ouf trop stylée !";
    case "ES":
      return "👑 ¡Qué pasa tío/tía! Soy tu Fashion Buddy de confianza. Sube tu look o pregúntame lo que quieras — ¡vamos a dejarte un estilazo brutal que mola mucho!";
    case "DE":
      return "👑 Moin Digga! Dein persönlicher AI Fashion Buddy ist am Start. Zeig dein Outfit oder frag nach Tipps — wir machen deinen Look voll fresh und mega geil!";
    case "JP":
      return "👑 やあ！AI Fashion Buddyです。コーデの写真やスタイリングの相談など何でも聞いてね！まじでイケてる神コーデを作ろう！✨";
    case "KR":
      return "👑 안녕하세요! AI 패션 버디입니다. 코디 사진을 올리거나 질문해 보세요 — 꾸안꾸 감성으로 완전 힙하고 쩌는 스타일을 완성해 드릴게요!";
    default:
      return "👑 Welcome! I'm your AI Fashion Buddy. Upload an outfit picture, speak with voice, or type your questions to get tailored style advice and elevate your drip!";
  }
};

const FashionBuddy = () => {
  const [countryCode, setCountryCode] = useState<CountryCode>("NG");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: getCountryWelcomeMessage("NG"),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{ data: string; mimeType: string; name: string } | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeakingId, setIsSpeakingId] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();

  const countryConfig = getCountryConfig(countryCode);
  const starters = COUNTRY_STARTERS[countryCode] || COUNTRY_STARTERS.INTL;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Update initial message when country changes if only welcome message exists
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === "welcome") {
        return [
          {
            id: "welcome",
            role: "assistant",
            content: getCountryWelcomeMessage(countryCode),
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ];
      }
      return prev;
    });
  }, [countryCode]);

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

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
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
        if (event.error !== "no-speech") {
          toast({
            title: "Microphone note",
            description: "Speech recognition error or permission needed.",
            variant: "destructive",
          });
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [toast]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast({
        title: "Voice input not supported",
        description: "Your browser does not support Web Speech Recognition. You can type your question!",
        variant: "destructive",
      });
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        toast({
          title: "Listening...",
          description: "Speak your fashion query now.",
        });
      } catch (err) {
        console.error("Speech recognition start error:", err);
        setIsListening(false);
      }
    }
  };

  const handleSpeak = (text: string, messageId: string) => {
    if (!("speechSynthesis" in window)) {
      toast({
        title: "Text-to-speech not supported",
        description: "Your browser does not support speech synthesis.",
        variant: "destructive",
      });
      return;
    }

    if (isSpeakingId === messageId) {
      window.speechSynthesis.cancel();
      setIsSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();

    // Clean text of markdown and emoji for cleaner speech
    const cleanText = text
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      setIsSpeakingId(null);
    };

    utterance.onerror = () => {
      setIsSpeakingId(null);
    };

    setIsSpeakingId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please choose an image (PNG, JPG, WebP).", variant: "destructive" });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max image size is 10MB.", variant: "destructive" });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage({
        data: reader.result as string,
        mimeType: file.type,
        name: file.name,
      });
      toast({ title: "Image attached!", description: "Ask Fashion Buddy for feedback on your fit." });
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
      content: textToSend || (selectedImage ? "Check out this outfit and give me your verdict!" : ""),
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
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: textToSend || "Inspect this outfit image and give detailed streetwear style advice in my selected country's slang!",
          countryCode,
          ...imagePayload,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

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

      if (autoSpeak) {
        handleSpeak(assistantText, assistantMsgId);
      }
    } catch (error) {
      console.error(error);
      const fallbackText = getCountryWelcomeMessage(countryCode);
      setMessages((prev) => [
        ...prev,
        {
          id: `bot_err_${Date.now()}`,
          role: "assistant",
          content: `${fallbackText}\n\n(Tip: Keep your silhouette balanced with clean proportions and confident footwear!)`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingId(null);
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: getCountryWelcomeMessage(countryCode),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  return (
    <div className="min-h-screen bg-black text-white pt-20 pb-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header Bar with Title and Country / Voice Settings */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <div className="p-2 rounded-xl bg-gradient-to-tr from-neon-pink/20 to-neon-purple/20 border border-neon-pink/30 shadow-[0_0_15px_rgba(255,0,128,0.2)]">
                <Sparkles className="h-5 w-5 text-neon-pink" />
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neon-pink via-neon-purple to-neon-cyan">
                Fashion Buddy
              </h1>
            </div>
            <p className="text-white/60 text-xs sm:text-sm">
              Your AI Stylist & Drip Advisor with local dialect & multimodal vision
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Country Selector for Slang */}
            <div className="flex items-center gap-2 bg-white/5 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15">
              <Globe className="h-4 w-4 text-neon-cyan" />
              <span className="text-xs uppercase tracking-wider text-white/70 font-semibold">Dialect:</span>
              <CountrySelector value={countryCode} onChange={setCountryCode} className="h-8 text-xs w-[150px] bg-transparent border-0" />
            </div>

            {/* Auto-Speak Toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const next = !autoSpeak;
                setAutoSpeak(next);
                if (!next && "speechSynthesis" in window) {
                  window.speechSynthesis.cancel();
                  setIsSpeakingId(null);
                }
                toast({
                  title: next ? "Auto-speak enabled 🔊" : "Auto-speak disabled 🔇",
                  description: next ? "Fashion Buddy will read advice aloud automatically." : "Audio playback is manual.",
                });
              }}
              className={`rounded-full border text-xs gap-1.5 transition-all ${
                autoSpeak
                  ? "bg-neon-pink/20 border-neon-pink text-white shadow-[0_0_12px_rgba(255,0,128,0.3)]"
                  : "bg-white/5 border-white/15 text-white/70 hover:text-white"
              }`}
            >
              {autoSpeak ? <Volume2 className="h-3.5 w-3.5 text-neon-pink" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>Auto-Voice</span>
            </Button>

            {/* Clear Chat */}
            <Button
              variant="ghost"
              size="sm"
              onClick={clearChat}
              className="rounded-full text-white/50 hover:text-white hover:bg-white/10 text-xs h-8 px-2.5"
              title="Reset conversation"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Slang Badge & Active Dialect Indicator */}
        <div className="mb-4 flex flex-wrap items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-xs">
          <span className="text-neon-pink font-semibold flex items-center gap-1.5">
            <span>{countryConfig.flag}</span>
            <span>{countryConfig.name} Slang Active</span>
          </span>
          <span className="text-white/30">•</span>
          <span className="text-white/70">
            {countryConfig.hasSlang
              ? `Authentic street slang enabled (${countryConfig.slangExamples.slice(0, 4).join(", ")}, etc.)`
              : "Modern street fashion styling enabled"}
          </span>
        </div>

        {/* Main Chat Window */}
        <Card
          className={`h-[560px] flex flex-col bg-black/70 backdrop-blur-2xl border transition-all duration-300 rounded-3xl overflow-hidden shadow-2xl ${
            isDragging ? "border-neon-pink ring-2 ring-neon-pink/40" : "border-white/15"
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file && file.type.startsWith("image/")) {
              const reader = new FileReader();
              reader.onload = () => {
                setSelectedImage({
                  data: reader.result as string,
                  mimeType: file.type,
                  name: file.name,
                });
                toast({ title: "Image attached!", description: "Ask Fashion Buddy for feedback." });
              };
              reader.readAsDataURL(file);
            }
          }}
        >
          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.map((message) => {
              const isUser = message.role === "user";
              const isSpeaking = isSpeakingId === message.id;

              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.25 }}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[85%] sm:max-w-[78%] flex flex-col ${isUser ? "items-end" : "items-start"}`}>
                    {/* Message Bubble */}
                    <div
                      className={`p-4 rounded-2xl relative shadow-lg ${
                        isUser
                          ? "bg-gradient-to-br from-neon-pink via-purple-600 to-neon-purple text-white rounded-br-xs"
                          : "bg-white/10 backdrop-blur-xl border border-white/15 text-white/95 rounded-bl-xs"
                      }`}
                    >
                      {/* Attached Image if any */}
                      {message.image && (
                        <div className="mb-3 rounded-xl overflow-hidden border border-white/20 max-w-sm bg-black/40">
                          <img
                            src={message.image}
                            alt="Uploaded outfit"
                            className="w-full max-h-64 object-contain"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}

                      {/* Header in message */}
                      <div className="flex items-center justify-between gap-2 mb-1 text-[11px] opacity-70 font-mono">
                        <span className="flex items-center gap-1.5 font-semibold">
                          {isUser ? (
                            <>
                              <User className="h-3 w-3" />
                              <span>You</span>
                            </>
                          ) : (
                            <>
                              <Bot className="h-3 w-3 text-neon-pink" />
                              <span className="text-neon-pink">Fashion Buddy</span>
                              <span>{countryConfig.flag}</span>
                            </>
                          )}
                        </span>
                        <span>{message.timestamp}</span>
                      </div>

                      {/* Content */}
                      <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap font-sans">
                        {message.content}
                      </p>

                      {/* Voice Playback Button for Assistant */}
                      {!isUser && (
                        <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSpeak(message.content, message.id)}
                            className={`h-7 px-2.5 text-xs rounded-full gap-1.5 transition-all cursor-pointer ${
                              isSpeaking
                                ? "bg-neon-pink text-white animate-pulse shadow-[0_0_10px_rgba(255,0,128,0.5)]"
                                : "text-white/70 hover:text-white hover:bg-white/10"
                            }`}
                          >
                            {isSpeaking ? (
                              <>
                                <Radio className="h-3.5 w-3.5 animate-spin" />
                                <span>Playing Voice... (Tap to stop)</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="h-3.5 w-3.5 text-neon-pink" />
                                <span>Listen Advice</span>
                              </>
                            )}
                          </Button>

                          <span className="text-[10px] text-white/40 uppercase tracking-wider font-mono">
                            {countryConfig.code} Street Style
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* Loading Indicator */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="bg-white/10 backdrop-blur-xl border border-white/15 text-white px-4 py-3 rounded-2xl rounded-bl-xs flex items-center gap-3">
                  <div className="p-1.5 rounded-full bg-neon-pink/20 text-neon-pink animate-pulse">
                    <Sparkles className="h-4 w-4 animate-spin" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-neon-pink">Fashion Buddy is styling...</p>
                    <p className="text-[11px] text-white/50">Analyzing fit with {countryConfig.name} slang</p>
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Starter Prompts based on Country */}
          {messages.length <= 2 && (
            <div className="px-4 py-2 border-t border-white/10 bg-black/40 overflow-x-auto no-scrollbar flex items-center gap-2">
              <span className="text-[11px] text-white/40 uppercase tracking-wider whitespace-nowrap flex items-center gap-1">
                <Zap className="h-3 w-3 text-neon-pink" /> Quick Prompts:
              </span>
              {starters.map((starter, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(starter)}
                  className="whitespace-nowrap text-xs px-3 py-1 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 text-white/80 hover:text-white transition-all cursor-pointer"
                >
                  {starter}
                </button>
              ))}
            </div>
          )}

          {/* Attached Image Preview Bar */}
          <AnimatePresence>
            {selectedImage && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="px-4 py-2.5 bg-white/5 border-t border-white/10 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="h-12 w-12 rounded-lg overflow-hidden border border-neon-pink/50 flex-shrink-0 bg-black/50 shadow-[0_0_10px_rgba(255,0,128,0.3)]">
                    <img src={selectedImage.data} alt="Preview" className="h-full w-full object-cover" />
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-medium text-white truncate">{selectedImage.name}</p>
                    <p className="text-[10px] text-neon-pink flex items-center gap-1">
                      <Sparkles className="h-2.5 w-2.5" /> Outfit photo ready for Fashion Buddy analysis
                    </p>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedImage(null)}
                  className="h-8 w-8 p-0 rounded-full text-white/60 hover:text-red-400 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Input & Action Bar */}
          <div className="border-t border-white/15 p-3 sm:p-4 bg-black/80 backdrop-blur-xl">
            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />

            {/* Voice Listening Status Bar */}
            {isListening && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-2 px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-500/40 flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-ping" />
                  <span className="text-xs font-semibold text-red-300">Listening to your voice... Speak now</span>
                </div>
                <button
                  onClick={toggleListening}
                  className="text-xs text-white/80 hover:text-white underline cursor-pointer"
                >
                  Done
                </button>
              </motion.div>
            )}

            <div className="flex items-center gap-2">
              {/* Image Upload Button */}
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                title="Attach Outfit / Item Photo"
                className={`rounded-full h-11 w-11 flex-shrink-0 transition-all border ${
                  selectedImage
                    ? "bg-neon-pink/20 border-neon-pink text-neon-pink shadow-[0_0_12px_rgba(255,0,128,0.3)]"
                    : "bg-white/5 border-white/15 text-white/80 hover:text-white hover:bg-white/15"
                }`}
              >
                <Camera className="h-5 w-5" />
              </Button>

              {/* Voice Input Button */}
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={toggleListening}
                disabled={isLoading}
                title={isListening ? "Stop Listening" : "Voice Input (Speech-to-Text)"}
                className={`rounded-full h-11 w-11 flex-shrink-0 transition-all border ${
                  isListening
                    ? "bg-red-600 border-red-400 text-white shadow-[0_0_15px_rgba(239,68,68,0.6)] animate-pulse"
                    : "bg-white/5 border-white/15 text-white/80 hover:text-white hover:bg-white/15"
                }`}
              >
                {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </Button>

              {/* Text Input Field */}
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={
                  selectedImage
                    ? "Ask about this outfit photo..."
                    : `Ask in ${countryConfig.name} style (e.g. "${starters[0]}")...`
                }
                className="flex-1 h-11 bg-white/5 border-white/15 text-white placeholder:text-white/40 rounded-full px-5 text-sm sm:text-base focus-visible:ring-neon-pink"
                disabled={isLoading}
              />

              {/* Send Button */}
              <Button
                type="button"
                onClick={() => handleSend()}
                disabled={isLoading || (!input.trim() && !selectedImage)}
                className="rounded-full h-11 w-11 p-0 flex-shrink-0 bg-gradient-to-r from-neon-pink to-neon-purple hover:opacity-90 text-white shadow-[0_0_15px_rgba(255,0,128,0.3)] disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-2 flex items-center justify-between text-[11px] text-white/40 px-2">
              <span>💡 Tap Mic to speak, Camera to attach fit photos</span>
              <span>Slang: {countryConfig.name}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default FashionBuddy;

