import re

with open('client/src/pages/FashionBuddy.tsx', 'r') as f:
    content = f.read()

# 1. Restore COUNTRY_STARTERS and getCountryWelcomeMessage
old_starters = """const COUNTRY_STARTERS: Record<string, string[]> = {
  NG: ["Should I wear a tie?", "What's the occasion?", "Dinner with friends"],
  INTL: ["Should I wear a tie?", "What's the occasion?", "Dinner with friends"],
};

const getCountryWelcomeMessage = (code: CountryCode): string => {
  return "How can I help with your style today?";
};"""

new_starters = """const COUNTRY_STARTERS: Record<string, string[]> = {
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
};"""

content = content.replace(old_starters, new_starters)

# 2. Update state to use the welcome message and fetch all wardrobe items
old_state = """  const [messages, setMessages] = useState<Message[]>([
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
  const [wardrobeItems, setWardrobeItems] = useState<any[]>([]);"""

new_state = """  const [messages, setMessages] = useState<Message[]>([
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
  }, [countryCode]);"""

content = content.replace(old_state, new_state)

# 3. Update wardrobe fetch limit
old_fetch = """      const { data } = await supabase
        .from("wardrobe_items")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(4);"""
new_fetch = """      const { data } = await supabase
        .from("wardrobe_items")
        .select("*")
        .order("created_at", { ascending: false });"""
content = content.replace(old_fetch, new_fetch)


# 4. Insert quick prompts UI above the input area
# Looking for: {/* Input Area */}
input_area_marker = "{/* Input Area */}"
quick_prompts_code = """{/* Quick Prompts */}
            {messages.length <= 2 && (
              <div className="relative z-20 mb-3 flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
                <span className="text-[10px] text-[#86e6d8] uppercase tracking-wider whitespace-nowrap font-medium px-2">
                  Suggestions:
                </span>
                {starters.map((starter, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(starter)}
                    className="whitespace-nowrap text-xs px-3 py-1.5 rounded-full bg-[#111c1d] border border-[#29484b] text-[#dce8e1] hover:bg-[#29484b]/50 transition-colors"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            )}
            
            {/* Input Area */}"""

content = content.replace(input_area_marker, quick_prompts_code)

with open('client/src/pages/FashionBuddy.tsx', 'w') as f:
    f.write(content)
