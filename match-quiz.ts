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
    res.status(200).json(JSON.parse(responseText));
  } catch (err: any) {
    console.error("AI quiz matcher error, serving fallback: ", err.message);
    
    // Fallback response for offline or missing key scenarios
    res.status(200).json({
      matchName: `${temperatureType === 'cold' ? 'Cascading Crimson Cold Brew' : 'Velvet Amber Pour-Over'}`,
      beanOrigin: "Guji Highlands, Ethiopia (Natural Process, Elevation 2,100m)",
      roastLevel: "Medium-Light Roasting",
      flavorNotes: ["wild jasmine aroma", "sweet mountain blueberry", "creamy Madagascar vanilla finish"],
      brewingGuide: `Brew via a classic ceramic Hario V60 dripper. Grind medium-fine (resembling table salt). Use pure mineral water heated to exactly 93°C (200°F). First bloom with 60g of water for 45 seconds, then pour in circular spirals for a total ratio of 1:16 (15g coffee to 240g water) over 3 minutes.`,
      baristaNote: `Based on your selection of a ${vibe} vibe with ${acidity} acidity and a ${bodyType} body, this exceptional natural Guji coffee is your perfect match. Its vibrant berry highlights will spark your creative focus, while its velvety vanilla finish rounds out beautifully with a touch of ${milkType}. Enjoy the ritual.`,
      isFallback: true
    });
  }
}
