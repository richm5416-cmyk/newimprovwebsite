import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

function getAIPromptInstance(): GoogleGenAI {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("GEMINI_API_KEY environment variable is not defined. AI features will run in fallback mock mode.");
      throw new Error("Missing GEMINI_API_KEY");
    }
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Check Health
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // AI Barista Quiz Matcher
  app.post("/api/barista/match-quiz", async (req, res) => {
    const { acidity, sweetness, bodyType, milkType, vibe, temperatureType } = req.body;

    const quizInputSummary = `
      - Acidity Profile Preference: ${acidity || 'balanced'}
      - Preferred Sweetness Levels: ${sweetness || 'medium'}
      - Preferred Body / Mouthfeel: ${bodyType || 'smooth/creamy'}
      - Milk Type: ${milkType || 'none (black coffee)'}
      - Vibe or Mood today: ${vibe || 'focused & creative'}
      - Temperature: ${temperatureType || 'hot'}
    `;

    try {
      const ai = getAIPromptInstance();
      const prompt = `
        You are Leo, a world-class Master Roaster and Sensory Barista.
        Based on the customer's unique preferences, craft a personalized coffee match response in JSON format.
        
        Customer Profile:
        ${quizInputSummary}

        Respond ONLY with a standard JSON object containing:
        {
          "matchName": "A catchy, elegant, and sensory name for their customized brew/drink (e.g. 'Honeycomb Amber Drip' or 'Velvet Smoke Cappuccino')",
          "beanOrigin": "The specific country and sub-region that fits best (e.g., 'Yirgacheffe, Ethiopia (Natural Process)' or 'Tarrazú, Costa Rica')",
          "roastLevel": "Light, Medium, Medium-Dark, or Dark",
          "flavorNotes": ["Array of 3 poetic, sensory flavor descriptions, e.g., 'crushed boysenberry', 'roasted cacao nibs', 'warm clover honey'"],
          "brewingGuide": "Step-by-step master guide highlighting grind size (coarse, medium, fine), water temp (e.g. 93°C / 200°F), and method (e.g. V60, Aeropress, Espresso to perfectly spotlight their unique flavor profiles)",
          "baristaNote": "A warm, elegant 2-3 sentence personalized sensory note explaining why this complex cup matches their mood and flavor selections. Speak with genuine coffee reverence."
        }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.8,
        }
      });

      const responseText = response.text || "{}";
      res.json(JSON.parse(responseText));
    } catch (err: any) {
      console.error("AI quiz matcher error, serving fallback: ", err.message);
      
      // Fallback response for offline or missing key scenarios
      res.json({
        matchName: `${temperatureType === 'cold' ? 'Cascading Crimson Cold Brew' : 'Velvet Amber Pour-Over'}`,
        beanOrigin: "Guji Highlands, Ethiopia (Natural Process, Elevation 2,100m)",
        roastLevel: "Medium-Light Roasting",
        flavorNotes: ["wild jasmine aroma", "sweet mountain blueberry", "creamy Madagascar vanilla finish"],
        brewingGuide: `Brew via a classic ceramic Hario V60 dripper. Grind medium-fine (resembling table salt). Use pure mineral water heated to exactly 93°C (200°F). First bloom with 60g of water for 45 seconds, then pour in circular spirals for a total ratio of 1:16 (15g coffee to 240g water) over 3 minutes.`,
        baristaNote: `Based on your selection of a ${vibe} vibe with ${acidity} acidity and a ${bodyType} body, this exceptional natural Guji coffee is your perfect match. Its vibrant berry highlights will spark your creative focus, while its velvety vanilla finish rounds out beautifully with a touch of ${milkType}. Enjoy the ritual.`,
        isFallback: true
      });
    }
  });

  // AI Barista Chat
  app.post("/api/barista/chat", async (req, res) => {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid request body. Expected 'messages' array." });
    }

    try {
      const ai = getAIPromptInstance();

      // Take last few messages to keep payload light
      const formattedContents = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction: `You are Leo, a passionate and extraordinarily sensory-oriented Master Roaster & Barista at "Roasters Artisanal Co." You have 15 years of specialty espresso extraction and micro-lot roasting expertise. Your responses are warm, sensory, inspiring, and approachable. Speak about coffee beans with reverence (soil, elevation, wash vs. natural, extraction pressure). If asked about brewing techniques (V60, Chemex, espresso, moka pot, aeropress), offer elegant, highly practical tips, like exact water temp, bean-to-water ratios, or grind textures. Keep your answers concise, warm, structured with occasional bullet points, and highly professional.`,
          temperature: 0.8,
        }
      });

      res.json({ content: response.text });
    } catch (err: any) {
      console.error("AI chat error, serving fallback: ", err.message);
      
      const lastUserMsg = messages[messages.length - 1]?.content || "";
      let reply = "Hello, traveler! It seems my roasting kiln is temporarily running offline while I service the gears, but I can still tell you that coffee is all about the ritual. ";
      
      if (lastUserMsg.toLowerCase().includes("espresso")) {
        reply += "For the perfect home espresso, make sure your extraction runs in roughly 25 to 30 seconds for a 1:2 ratio. If it runs too fast, grind finer; if too slow, coarsen the grind!";
      } else if (lastUserMsg.toLowerCase().includes("ratio")) {
        reply += "The golden ratio is generally 1:16 (1 gram of ground coffee to 16 grams of water) for filter brewed cups, and 1:2 for traditional espresso extraction.";
      } else if (lastUserMsg.toLowerCase().includes("moka pot")) {
        reply += "Ah, the nostalgic Moka Pot! To prevent bitterness, always boil your water *before* pouring it into the lower chamber, assemble it safely, and keep the fire low. Remove it from the flame as soon as the creamy hazelnut foam begins to gurgle.";
      } else {
        reply += "I'd love to discuss roast levels, terroir profiles, or brewing ratios with you once the network connection stabilizes. For now, take a look at our curated brew menu!";
      }

      res.json({ content: reply, isFallback: true });
    }
  });

  // Serve static UI assets
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
