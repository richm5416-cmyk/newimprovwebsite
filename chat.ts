import { GoogleGenAI } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

function getAIPromptInstance() {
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

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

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

    res.status(200).json({ content: response.text });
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

    res.status(200).json({ content: reply, isFallback: true });
  }
}
