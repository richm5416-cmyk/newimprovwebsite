import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Coffee, Flame, CupSoda, ShoppingBag, CheckCircle } from "lucide-react";
import { CustomDrink, CartItem } from "../types";

interface CraftBarProps {
  onAddToBag: (item: Omit<CartItem, "cartId" | "quantity">) => void;
}

const BASE_SPECS = {
  espresso: { name: "Artisanal Espresso", basePrice: 3.50, caffeine: 70, calories: 5, color: "bg-amber-950" },
  latte: { name: "Signature Velvet Latte", basePrice: 4.50, caffeine: 120, calories: 120, color: "bg-stone-700" },
  "pour-over": { name: "Hand-Brewed Pour Over", basePrice: 4.20, caffeine: 95, calories: 2, color: "bg-amber-900" },
  "cold-brew": { name: "Slow-Drip Cold Brew", basePrice: 4.00, caffeine: 185, calories: 3, color: "bg-stone-950" },
};

const MILK_SPECS = {
  none: { name: "Black (No Milk)", price: 0.00, calories: 0, color: null },
  whole: { name: "Organic Whole Milk", price: 0.00, calories: 95, color: "bg-orange-50/90" },
  oat: { name: "Barista Oat Milk", price: 0.60, calories: 120, color: "bg-yellow-50/80" },
  almond: { name: "Sprouted Almond Milk", price: 0.60, calories: 60, color: "bg-amber-50/70" },
};

const INTENSITY_SPECS = {
  single: { name: "Classic Single Shot", price: 0.00, multiplier: 1 },
  double: { name: "Intense Double Shot", price: 0.80, multiplier: 2 },
  triple: { name: "Overdrive Triple Shot", price: 1.50, multiplier: 3 },
};

const SWEETENER_SPECS = {
  none: { name: "Unsweetened", price: 0.00, calories: 0 },
  "raw-sugar": { name: "Demerara Raw Sugar", price: 0.15, calories: 15 },
  honey: { name: "Organic Clover Honey", price: 0.40, calories: 45 },
  vanilla: { name: "Madagascar Vanilla Syrup", price: 0.50, calories: 50 },
  caramel: { name: "Artisanal Sea-Salt Caramel", price: 0.50, calories: 55 },
};

const TOPPING_SPECS = {
  none: { name: "No Toppings", price: 0.00, calories: 0 },
  cocoa: { name: "Crimson Cocoa Dusting", price: 0.25, calories: 10 },
  cinnamon: { name: "Freshly Grated Cinnamon", price: 0.25, calories: 5 },
  "espresso-bean": { name: "Crushed Espresso Beans", price: 0.40, calories: 15 },
  "whipped-cream": { name: "House Vanilla Whipped Foam", price: 0.60, calories: 85 },
};

export default function CraftBar({ onAddToBag }: CraftBarProps) {
  const [drink, setDrink] = useState<CustomDrink>({
    base: "latte",
    milk: "oat",
    intensity: "double",
    sweetener: "none",
    topping: "none",
  });
  
  const [notif, setNotif] = useState(false);

  const calculatedCaffeine = BASE_SPECS[drink.base].caffeine * (drink.base === "espresso" ? INTENSITY_SPECS[drink.intensity].multiplier : 1);
  const calculatedCalories = BASE_SPECS[drink.base].calories + MILK_SPECS[drink.milk].calories + SWEETENER_SPECS[drink.sweetener].calories + TOPPING_SPECS[drink.topping].calories;
  const calculatedPrice = BASE_SPECS[drink.base].basePrice + MILK_SPECS[drink.milk].price + INTENSITY_SPECS[drink.intensity].price + SWEETENER_SPECS[drink.sweetener].price + TOPPING_SPECS[drink.topping].price;

  const getCustomizedName = () => {
    const baseName = BASE_SPECS[drink.base].name;
    const milkName = drink.milk !== "none" ? `${drink.milk.charAt(0).toUpperCase() + drink.milk.slice(1)} Milk` : "Black";
    const intensityLabel = drink.intensity !== "single" ? `${drink.intensity.charAt(0).toUpperCase() + drink.intensity.slice(1)} Shot` : "";
    const sweetenerLabel = drink.sweetener !== "none" ? `${SWEETENER_SPECS[drink.sweetener].name}` : "";
    const toppingLabel = drink.topping !== "none" ? `w/ ${TOPPING_SPECS[drink.topping].name}` : "";

    return `Bespoke ${intensityLabel} ${milkName} ${baseName} ${sweetenerLabel ? `+ ${sweetenerLabel}` : ""} ${toppingLabel}`.replace(/\s+/g, " ").trim();
  };

  const handleAddToOrder = () => {
    const randomSuffix = Math.random().toString(36).substring(2, 9);
    onAddToBag({
      id: `custom-${Date.now()}-${randomSuffix}`,
      name: getCustomizedName(),
      price: calculatedPrice,
      customizationDetails: `${drink.intensity} shot | ${drink.milk} milk | syrup: ${drink.sweetener} | topping: ${drink.topping}`
    });
    setNotif(true);
    setTimeout(() => setNotif(false), 3000);
  };

  return (
    <section id="craft-bar" className="w-full bg-artistic-stone/25 border border-artistic-dark/10 rounded-md p-6 lg:p-10 shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        
        {/* Left Interactive SVG/Liquid Visualizer */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center bg-[#EDE8E0] p-8 rounded-sm -rotate-1 border border-artistic-dark/12 min-h-[420px] relative overflow-hidden shadow-sm">
          <div className="absolute inset-0 bg-gradient-to-t from-artistic-accent/5 via-transparent to-transparent opacity-65 pointer-events-none" />
          
          <span className="text-xs font-mono text-artistic-accent font-bold tracking-widest uppercase mb-4">The Craft Glass</span>
          
          {/* Glass Cup Outer Body */}
          <div className="relative w-44 h-64 border-x-4 border-b-4 border-artistic-dark/30 rounded-b-3xl bg-artistic-bg/60 p-1 flex flex-col justify-end overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-4 border-b border-artistic-dark/10 border-dashed opacity-50" />
            
            {/* Liquid Layers Renderer */}
            <AnimatePresence mode="popLayout animate">
              {/* Topping Whipped Cream Foam Layer if chosen */}
              {drink.topping === "whipped-cream" && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "18%", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="w-full bg-white rounded-t-xl shadow-inner border-b-2 border-dashed border-[#EDE8E0] flex items-center justify-center text-[10px] font-mono text-[#5C554E] z-30 font-bold"
                >
                  Vanilla Foam
                </motion.div>
              )}

              {/* Spun Microfoam milk layer (if Milk is chosen and drink isn't pure black) */}
              {drink.milk !== "none" && drink.base === "latte" && (
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: "45%" }}
                  exit={{ height: 0 }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                  className={`w-full ${MILK_SPECS[drink.milk].color} border-b border-white/20 transition-colors duration-300 shadow-inner flex flex-col items-center justify-center z-20`}
                >
                  <span className="text-[10px] font-mono text-artistic-dark/80 font-bold tracking-wider uppercase">Spun Microfoam</span>
                  <div className="flex gap-1 mt-1 opacity-65">
                    <span className="w-1 h-3 rounded bg-white animate-pulse" />
                    <span className="w-1.5 h-3.5 rounded bg-white animate-pulse" />
                    <span className="w-1 h-2.5 rounded bg-white animate-pulse" />
                  </div>
                </motion.div>
              )}

              {/* Rich Brew layer */}
              <motion.div 
                layout
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className={`w-full ${BASE_SPECS[drink.base].color} transition-colors duration-300 shadow-inner flex flex-col items-center justify-center relative`}
                style={{ 
                  height: drink.milk !== "none" && drink.base === "latte" ? "37%" : drink.topping === "whipped-cream" ? "82%" : "100%" 
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40" />
                
                {/* Visual Sweetener Swirl Indicators */}
                {drink.sweetener !== "none" && (
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                    className="absolute w-12 h-12 border border-dashed border-artistic-accent/40 rounded-full flex items-center justify-center"
                  >
                    <div className="w-6 h-1 border border-dashed border-artistic-accent/20" />
                  </motion.div>
                )}
                
                <span className="text-xs font-serif font-black text-white/95 tracking-wide drop-shadow-sm z-10">
                  {BASE_SPECS[drink.base].name}
                </span>

                <span className="text-[9px] font-mono text-white/80 font-bold tracking-widest uppercase z-10 mt-1">
                  {drink.intensity.toUpperCase()} SHOT
                </span>
              </motion.div>
            </AnimatePresence>

            {/* Custom topping specs particle marker */}
            {drink.topping !== "none" && drink.topping !== "whipped-cream" && (
              <div className="absolute top-2 inset-x-0 flex justify-center gap-1.5 z-40">
                <span className="w-1.5 h-1.5 rounded-full bg-artistic-accent animate-bounce" />
                <span className="w-2 h-1 rounded bg-artistic-accent animate-ping" />
                <span className="w-1 h-1 rounded-full bg-white" />
              </div>
            )}
          </div>
          
          {/* Glass Base handle */}
          <div className="w-24 h-4 bg-artistic-dark/40 border border-artistic-dark/10 rounded-b-xl -mt-[2px] opacity-70" />

          {/* Calorie & Caffeine Badges */}
          <div className="flex gap-4 mt-6">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F9F7F2] border border-artistic-dark/10">
              <Flame className="w-4 h-4 text-artistic-accent" />
              <div className="text-artistic-dark text-xs font-mono">
                <span className="text-artistic-dark font-black">{calculatedCalories}</span> kcal
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F9F7F2] border border-artistic-dark/10">
              <Coffee className="w-4 h-4 text-artistic-accent" />
              <div className="text-artistic-dark text-xs font-mono">
                <span className="text-artistic-dark font-black">{calculatedCaffeine}</span> mg
              </div>
            </div>
          </div>
        </div>

        {/* Right Configuration Panel */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="mb-6">
              <h3 className="text-2.5xl font-serif text-artistic-dark font-black italic tracking-tight">The Brew Customizer</h3>
              <p className="text-artistic-muted text-sm mt-1">
                Calibrate every fluid variable to construct coffee engineered exactly to your taste profiling.
              </p>
            </div>

            <div className="space-y-6">
              {/* Variable 1: Brewing Base */}
              <div>
                <span className="text-xs font-bold text-artistic-accent tracking-widest font-mono uppercase">1. Extraction Base</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-2">
                  {(Object.keys(BASE_SPECS) as Array<keyof typeof BASE_SPECS>).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        setDrink(prev => {
                          const isLatte = opt === "latte";
                          return { ...prev, base: opt, milk: isLatte ? "oat" : "none" };
                        });
                      }}
                      className={`px-3 py-3 rounded-lg border text-left transition-all ${
                        drink.base === opt 
                          ? "border-artistic-accent bg-[#EDE8E0] text-artistic-dark font-bold shadow-sm" 
                          : "border-artistic-dark/10 bg-artistic-bg text-artistic-muted hover:border-artistic-accent/40 hover:text-artistic-dark"
                      }`}
                    >
                      <div className="text-[10px] uppercase tracking-wider font-mono font-bold text-artistic-accent">
                        ${BASE_SPECS[opt].basePrice.toFixed(2)}
                      </div>
                      <div className="text-xs font-serif font-black mt-1 leading-tight">{opt.replace("-", " ").toUpperCase()}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Variable 2: Steam Milk Texture */}
              <div>
                <span className="text-xs font-bold text-artistic-accent tracking-widest font-mono uppercase">2. Milk Texturing</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-2">
                  {(Object.keys(MILK_SPECS) as Array<keyof typeof MILK_SPECS>).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setDrink(prev => ({ ...prev, milk: opt }))}
                      disabled={drink.base === "pour-over" || drink.base === "cold-brew"}
                      className={`px-3 py-3 rounded-lg border text-left transition-all ${
                        drink.milk === opt 
                          ? "border-artistic-accent bg-[#EDE8E0] text-artistic-dark font-bold shadow-sm" 
                          : "border-artistic-dark/10 bg-artistic-bg text-artistic-muted hover:border-artistic-accent/40 hover:text-artistic-dark"
                      } disabled:opacity-30 disabled:cursor-not-allowed`}
                    >
                      <div className="text-[10px] uppercase tracking-wider font-mono font-bold text-artistic-accent">
                        {MILK_SPECS[opt].price > 0 ? `+$${MILK_SPECS[opt].price.toFixed(2)}` : "FREE"}
                      </div>
                      <div className="text-xs font-serif font-black mt-1 leading-tight">{opt.toUpperCase()}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Variable 3: Shot Count */}
              <div>
                <span className="text-xs font-bold text-artistic-accent tracking-widest font-mono uppercase">3. Extraction Intensity</span>
                <div className="grid grid-cols-3 gap-2.5 mt-2">
                  {(Object.keys(INTENSITY_SPECS) as Array<keyof typeof INTENSITY_SPECS>).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setDrink(prev => ({ ...prev, intensity: opt }))}
                      className={`px-3 py-3 rounded-lg border text-left transition-all ${
                        drink.intensity === opt 
                          ? "border-artistic-accent bg-[#EDE8E0] text-artistic-dark font-bold shadow-sm" 
                          : "border-artistic-dark/10 bg-artistic-bg text-artistic-muted hover:border-artistic-accent/40 hover:text-artistic-dark"
                      }`}
                    >
                      <div className="text-[10px] uppercase tracking-wider font-mono font-bold text-artistic-accent">
                        {INTENSITY_SPECS[opt].price > 0 ? `+$${INTENSITY_SPECS[opt].price.toFixed(2)}` : "FREE"}
                      </div>
                      <div className="text-xs font-serif font-black mt-1 leading-tight">{opt.toUpperCase()}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Variable 4: Sweetener Syrups */}
              <div>
                <span className="text-xs font-bold text-artistic-accent tracking-widest font-mono uppercase">4. Aromas & Sweeteners</span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-2">
                  {(Object.keys(SWEETENER_SPECS) as Array<keyof typeof SWEETENER_SPECS>).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setDrink(prev => ({ ...prev, sweetener: opt }))}
                      className={`px-2.5 py-2.5 rounded-md border text-left transition-all ${
                        drink.sweetener === opt 
                          ? "border-artistic-accent bg-[#EDE8E0] text-artistic-dark" 
                          : "border-artistic-dark/10 bg-artistic-bg text-artistic-muted hover:border-artistic-accent/20"
                      }`}
                    >
                      <div className="text-[9px] font-mono text-artistic-accent font-bold">
                        {SWEETENER_SPECS[opt].price > 0 ? `+$${SWEETENER_SPECS[opt].price.toFixed(2)}` : "FREE"}
                      </div>
                      <div className="text-[11px] font-serif font-black truncate mt-0.5">{opt.toUpperCase()}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Variable 5: Finishes & Toppings */}
              <div>
                <span className="text-xs font-bold text-artistic-accent tracking-widest font-mono uppercase">5. Finishes & Spices</span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-2">
                  {(Object.keys(TOPPING_SPECS) as Array<keyof typeof TOPPING_SPECS>).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setDrink(prev => ({ ...prev, topping: opt }))}
                      className={`px-2.5 py-2.5 rounded-md border text-left transition-all ${
                        drink.topping === opt 
                          ? "border-artistic-accent bg-[#EDE8E0] text-artistic-dark" 
                          : "border-artistic-dark/10 bg-artistic-bg text-artistic-muted hover:border-artistic-accent/20"
                      }`}
                    >
                      <div className="text-[9px] font-mono text-artistic-accent font-bold">
                        {TOPPING_SPECS[opt].price > 0 ? `+$${TOPPING_SPECS[opt].price.toFixed(2)}` : "FREE"}
                      </div>
                      <div className="text-[11px] font-serif font-black truncate mt-0.5">{opt.toUpperCase()}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Checkout/Add section */}
          <div className="mt-8 pt-6 border-t border-artistic-dark/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <span className="text-xs font-mono text-artistic-accent uppercase tracking-wider block font-bold">Artisanal Valuation</span>
              <span className="text-3xl font-mono text-artistic-dark font-black tracking-tight">
                ${calculatedPrice.toFixed(2)}
              </span>
            </div>

            <div className="w-full sm:w-auto relative">
              <button
                onClick={handleAddToOrder}
                className="w-full sm:w-auto px-10 py-4 bg-artistic-dark hover:bg-artistic-accent text-artistic-bg rounded-sm font-sans uppercase font-bold text-xs tracking-widest transition-all shadow-md flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                Add Brew to Basket
              </button>

              <AnimatePresence>
                {notif && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="absolute -top-12 left-0 right-0 py-2.5 px-4 rounded bg-artistic-dark text-artistic-bg text-[10px] text-center font-mono font-bold flex items-center justify-center gap-1.5 shadow-lg border border-transparent uppercase tracking-wider"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Custom Brew Added!
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
