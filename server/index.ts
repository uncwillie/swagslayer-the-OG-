import express from "express";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

let __dirname: string;
if (typeof __dirname === "undefined") {
  const __filename = fileURLToPath(import.meta.url);
  __dirname = path.dirname(__filename);
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function generateContentWithRetry(request: any, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await ai.models.generateContent(request);
    } catch (error: any) {
      const errorStr = String(error.message || error);
      const isOverloaded = errorStr.includes('503') || errorStr.includes('high demand');
      if (isOverloaded && i < maxRetries - 1) {
        console.log(`Gemini API overloaded (503), retrying in ${Math.pow(2, i)}s... (${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)));
        continue;
      }
      throw error;
    }
  }
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  
  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { message } = req.body;
      const response = await generateContentWithRetry({
        model: "gemini-3.6-flash",
        contents: message,
      });
      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate content" });
    }
  });

  app.post("/api/gemini/rate-outfit", async (req, res) => {
    try {
      const { image, mimeType } = req.body;

      if (!image || !mimeType) {
        return res.status(400).json({ error: "Missing image or mimeType" });
      }

      // Convert base64 to inline data for Gemini
      const base64Data = image.replace(/^data:image\/\w+;base64,/, "");

      const prompt = `You are an expert fashion stylist and a brutally honest but fun streetwear critic. 
Analyze the outfit in this image.
Provide a JSON response with the following structure exactly (do NOT wrap it in markdown code blocks, just raw JSON):
{
  "rating": number (1-10),
  "feedback": "A punchy, fun, short verdict about the outfit.",
  "vibe": "What specific aesthetic/vibe does this give off? (e.g. 'Y2K Cyberpunk', 'Cozy Minimalist')",
  "ratingExplanation": "A 1-2 sentence explanation of why you gave this rating.",
  "suggestions": [
    "Suggestion 1 to improve the fit",
    "Suggestion 2"
  ]
}`;

      const response = await generateContentWithRetry({
        model: "gemini-3.6-flash",
        contents: [
          prompt,
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
        ],
        config: {
          responseMimeType: "application/json",
        },
      });

      const resultText = response.text || "{}";
      const parsedResult = JSON.parse(resultText);

      res.json(parsedResult);
    } catch (error: any) {
      console.error("Gemini API Rating Error:", error);
      res.status(500).json({ error: error.message || "Failed to analyze outfit" });
    }
  });

  // Serve static files / Vite middleware
  if (process.env.NODE_ENV !== "production") {
    // Dynamic import to avoid including Vite in production bundle
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In production, we are in dist/server.cjs.
    // The dist static files are in dist/public (from Vite build).
    const staticPath = path.resolve(__dirname, "public");
    app.use(express.static(staticPath));
    // Catch-all route for React Router
    app.get("*", (req, res) => {
      res.sendFile(path.join(staticPath, "index.html"));
    });
  }

  const port = process.env.PORT || 3000;

  server.listen(port, () => {
    console.log(`Server running on http://0.0.0.0:${port}/`);
  });
}

startServer().catch(console.error);
