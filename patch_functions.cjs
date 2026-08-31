const fs = require('fs');

const code = fs.readFileSync('server/index.ts', 'utf8');

const replacement = `
  const invokeGeminiJSON = async (prompt, mockData) => {
    if (!process.env.GEMINI_API_KEY) return mockData;
    try {
      const response = await generateWithGemini({
        contents: [prompt],
        config: { responseMimeType: "application/json" }
      });
      const text = response.text || "{}";
      const cleaned = text.replace(/\\x60\\x60\\x60json/g, "").replace(/\\x60\\x60\\x60/g, "").trim();
      const match = cleaned.match(/\\{[\\s\\S]*\\}|\\[[\\s\\S]*\\]/);
      return JSON.parse(match ? match[0] : cleaned);
    } catch (e) {
      console.error("Gemini JSON error:", e);
      return mockData;
    }
  };

  // Universal Function Handler for Edge Function mocks & Gemini-powered intelligence
  const handleFunctionInvoke = async (functionName: string, body: any, res: express.Response) => {
    try {
      if (functionName === "analyze-wardrobe") {
        const { analysisType, wardrobeItems, countryCode = "NG" } = body;
        const slangConfig = getCountrySlangConfig(countryCode);
        
        if (analysisType === "smart_matches") {
          const mock = [
            {
              name: "Urban Explorer Outfit",
              item_ids: Array.isArray(wardrobeItems) ? wardrobeItems.slice(0, 2).map((i: any) => i.id) : [],
              match_score: 94,
              explanation: "Top and bottom complement each other with strong color harmony and modern street proportions.",
              occasion: "Casual Street / Night Out",
            }
          ];
          const prompt = \`You are a streetwear stylist. Create smart matches from these wardrobe items: \${JSON.stringify(wardrobeItems)}. 
Return a JSON array of outfits. Format: [{"name":"Name","item_ids":["id1","id2"],"match_score":95,"explanation":"Slang explanation","occasion":"Occasion"}]\`;
          return res.json(await invokeGeminiJSON(prompt, mock));
        }

        const mock = {
          category: "Topwear",
          colors: ["#1F2937", "#111827"],
          style: "Streetwear",
          material: "Cotton",
          pattern: "Solid",
          wear_condition: "good",
          description: "Contemporary fashion piece with clean cut and premium finish.",
        };
        const prompt = \`Analyze this clothing item data and return JSON describing it: {"category":"...","colors":["#HEX"],"style":"...","material":"...","pattern":"...","wear_condition":"...","description":"..."}\`;
        return res.json(await invokeGeminiJSON(prompt, mock));
      }

      if (functionName === "generate-outfit") {
        const { vibe, event, customDescription, city = "Lagos", countryCode = "NG" } = body;
        const slangConfig = getCountrySlangConfig(countryCode);
        const mock = {
          canFulfill: true,
          weather: { temp: 26, description: "Partly Cloudy", humidity: 65, feels_like: 28, city },
          outfits: [
            {
              name: \`\${vibe || "Fresh"} \${event || "Vibe"} Fit\`,
              items: ["Essential Top", "Relaxed Fit Bottoms", "Signature Footwear"],
              tips: "Roll the cuffs slightly and pair with minimal silver accessories to elevate the look.",
              weather_note: "Lightweight layering keeps you comfortable in mild weather.",
              vibe_score: 95,
            }
          ],
          internet_outfit: {
            outfit_name: "Curated Statement Look",
            description: "A trend-forward ensemble curated to match your vibe.",
            styling_tips: "Keep accessories monochromatic for an effortless high-fashion aesthetic.",
            shopping_items: [
              {
                item_type: "Oversized Denim Jacket",
                description: "Vintage wash heavyweight denim with dropped shoulders",
                why: "Adds structural volume and timeless street presence",
                search_query: "vintage oversized denim jacket",
                links: [{ name: "Explore Styles", url: "https://www.google.com/search?q=oversized+denim+jacket" }],
              },
            ],
          },
        };
        const prompt = \`You are an expert streetwear stylist for SwagSlayer.
CRITICAL INSTRUCTION - COUNTRY SLANG & DIALECT (\${countryCode}):
\${slangConfig.prompt}
Generate an outfit recommendation based on: Vibe: "\${vibe}", Event: "\${event}", Description: "\${customDescription}". Weather in \${city} is partly cloudy, 26C.
Provide JSON exactly like this:
{
  "canFulfill": true,
  "weather": { "temp": 26, "description": "Partly Cloudy", "humidity": 65, "feels_like": 28, "city": "\${city}" },
  "outfits": [
    { "name": "Outfit Name", "items": ["Item 1", "Item 2"], "tips": "Styling tip in slang", "weather_note": "Weather tip in slang", "vibe_score": 95 }
  ],
  "internet_outfit": {
    "outfit_name": "Name", "description": "Desc in slang", "styling_tips": "Tips",
    "shopping_items": [
      { "item_type": "Jacket", "description": "Desc", "why": "Why in slang", "search_query": "search query", "links": [{"name":"Search","url":"url"}] }
    ]
  }
}\`;
        return res.json(await invokeGeminiJSON(prompt, mock));
      }

      if (functionName === "wardrobe-intelligence") {
        const mock = {
          wardrobe_score: 92,
          wardrobe_trend_percentage: 86,
          wardrobe_vibe: { name: "Modern Street Minimalist", description: "Elevated streetwear staples." },
          wardrobe_stats: { versatility: 88, color_balance: 91, trend_alignment: 87, total_outfit_combinations: 18 },
          top_outfit_combinations: [],
          total_outfits_generated: 12,
        };
        const prompt = \`Analyze wardrobe stats. Return JSON with wardrobe_score, wardrobe_trend_percentage, wardrobe_vibe {name, description}, wardrobe_stats {versatility, color_balance, trend_alignment, total_outfit_combinations}\`;
        return res.json(await invokeGeminiJSON(prompt, mock));
      }

      if (functionName === "trend-analysis") {
        const { style, city, countryCode = "NG" } = body;
        const slangConfig = getCountrySlangConfig(countryCode);
        const mock = {
          summary: \`Current \${style || "Streetwear"} fashion landscape in \${city || "Global Hubs"} showcases heavy utility aesthetics, relaxed tailoring, and retro-futuristic footwear.\`,
          outfitMatchScore: 89,
          trends: [
            { name: "Relaxed Utility Cargoes", percentage: 88, description: "Structured pockets with drapey technical fabrics." },
          ],
          topColors: ["#1F2937", "#4B5563", "#06B6D4", "#EC4899"],
          priceRange: "$$ - Moderate / Accessible Luxury",
          whereToShop: ["Urban Outfitters", "SSENSE", "Zara Man", "Local Thrift & Boutiques"],
          outfitAnalysis: {
            whatsTrending: ["Relaxed tailoring", "Monochrome layering", "Chunky soles"],
            whatsMissing: ["Layered chain jewelry", "Textured outerwear"],
            verdict: "High-tier street presence with standout color balance.",
          },
        };
        const prompt = \`You are a streetwear trend analyst.
CRITICAL INSTRUCTION - COUNTRY SLANG & DIALECT (\${countryCode}):
\${slangConfig.prompt}
Analyze the latest \${style || "streetwear"} trends in \${city || "Global Hubs"}.
Provide JSON exactly like this:
{
  "summary": "Summary in slang",
  "outfitMatchScore": 89,
  "trends": [{ "name": "Trend", "percentage": 88, "description": "Desc in slang" }],
  "topColors": ["#HEX1", "#HEX2", "#HEX3", "#HEX4"],
  "priceRange": "$$ - $$$",
  "whereToShop": ["Store 1", "Store 2"],
  "outfitAnalysis": {
    "whatsTrending": ["Trend 1"],
    "whatsMissing": ["Missing 1"],
    "verdict": "Verdict in slang"
  }
}\`;
        return res.json(await invokeGeminiJSON(prompt, mock));
      }

      if (functionName === "calendar-suggestions") {
        const mock = {
          suggestions: [
            {
              name: "Statement Event Fit",
              items: ["Tailored Overshirt", "Pleated Trousers", "Derby Shoes"],
              score: 93,
              reason: "Respects the event etiquette while maintaining sharp personal style.",
              visualDesc: "A crisp, sleek silhouette with elevated texture.",
            },
          ],
        };
        const prompt = \`Suggest a calendar event outfit. Return JSON: {"suggestions": [{"name": "Fit Name", "items": ["Item1", "Item2"], "score": 90, "reason": "Reasoning", "visualDesc": "Description"}]}\`;
        return res.json(await invokeGeminiJSON(prompt, mock));
      }

      // Default fallback
      return res.json({ success: true, data: {} });
    } catch (err: any) {
      console.error(\`Error in function \${functionName}:\`, err);
      return res.status(500).json({ error: err.message || "Internal function error" });
    }
  };
`;

const startIndex = code.indexOf('  // Universal Function Handler for Edge Function mocks & Gemini-powered intelligence');
const endIndex = code.indexOf('  // Route support for Supabase Edge Function calls');

if (startIndex !== -1 && endIndex !== -1) {
  const newCode = code.substring(0, startIndex) + replacement + '\n' + code.substring(endIndex);
  fs.writeFileSync('server/index.ts', newCode);
  console.log("Patched successfully");
} else {
  console.log("Could not find markers", startIndex, endIndex);
}
