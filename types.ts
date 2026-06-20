export interface MenuItem {
  id: string;
  name: string;
  category: "espresso" | "pour-over" | "cold-brew" | "signature";
  price: number;
  description: string;
  imageUrl: string;
  origin: string;
  roastLevel: "Light" | "Medium" | "Medium-Dark" | "Dark";
  caffeine: string; // e.g., "120mg"
  calories: number;
  notes: string[];
}

export interface CustomDrink {
  base: "espresso" | "latte" | "pour-over" | "cold-brew";
  milk: "whole" | "oat" | "almond" | "none";
  intensity: "single" | "double" | "triple";
  sweetener: "none" | "raw-sugar" | "honey" | "vanilla" | "caramel";
  topping: "none" | "cocoa" | "cinnamon" | "espresso-bean" | "whipped-cream";
}

export interface CartItem {
  cartId: string;
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  customizationDetails?: string;
}

export interface QuizAnswers {
  acidity: string;
  sweetness: string;
  bodyType: string;
  milkType: string;
  vibe: string;
  temperatureType: string;
}

export interface QuizResult {
  matchName: string;
  beanOrigin: string;
  roastLevel: string;
  flavorNotes: string[];
  brewingGuide: string;
  baristaNote: string;
  isFallback?: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
