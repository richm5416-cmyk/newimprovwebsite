import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Coffee, 
  MapPin, 
  Clock, 
  ShoppingBag, 
  Wifi, 
  Compass, 
  Flame, 
  Sparkles, 
  X, 
  ChevronRight, 
  UserCheck2,
  Maximize2
} from "lucide-react";

import { MenuItem, CartItem } from "./types";
import { ARTISANAL_MENU } from "./data";

// Components
import CraftBar from "./components/CraftBar";
import AiBarista from "./components/AiBarista";
import CartDrawer from "./components/CartDrawer";

export default function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null);

  // Bag Management Functions
  const handleAddToBag = (item: Omit<CartItem, "cartId" | "quantity">) => {
    setCart((prev) => {
      // If it's a menu item, look if it already exists with identical specs
      const existingIndex = prev.findIndex(
        (i) => i.id === item.id && i.customizationDetails === item.customizationDetails
      );

      if (existingIndex > -1) {
        const copy = [...prev];
        copy[existingIndex].quantity += 1;
        return copy;
      }

      const randomSuffix = Math.random().toString(36).substring(2, 9);
      return [
        ...prev,
        {
          ...item,
          cartId: `${item.id}-${Date.now()}-${randomSuffix}`,
          quantity: 1
        }
      ];
    });
  };

  const handleUpdateQuantity = (cartId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.cartId === cartId) {
            const newQty = item.quantity + delta;
            return { ...item, quantity: newQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0);
    });
  };

  const handleRemoveItem = (cartId: string) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const totalCartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Menu Category Filtering
  const filteredMenu = activeCategory === "all"
    ? ARTISANAL_MENU
    : ARTISANAL_MENU.filter(item => item.category === activeCategory);

  return (
    <div className="min-h-screen bg-artistic-bg text-artistic-dark flex flex-col font-sans select-none antialiased selection:bg-artistic-accent selection:text-artistic-bg">
      
      {/* 1. STICKY APPLET HEADER */}
      <header className="sticky top-0 z-40 bg-artistic-bg/85 backdrop-blur-md border-b border-artistic-dark/12 px-4 py-5 md:px-12 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Brand/Subtitle with Artistic Flair style styling */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-artistic-dark rounded-xl flex items-center justify-center border border-artistic-dark shadow-md">
              <Coffee className="w-5 h-5 text-artistic-bg" />
            </div>
            <div>
              <h1 className="text-xl font-serif font-black tracking-tighter text-artistic-dark md:text-2xl">
                ELIXIR.
              </h1>
              <p className="text-[10px] text-artistic-muted font-mono tracking-wider space-x-2 block">
                <span>📍 arts district</span>
                <span className="inline">|</span>
                <span>☕ small-batch roastery</span>
              </p>
            </div>
          </div>

          {/* Nav Links Anchor Anchor Links */}
          <nav className="hidden md:flex items-center gap-8 font-sans text-xs uppercase tracking-[0.2em] font-semibold text-artistic-dark/80">
            <a href="#menu" className="hover:text-artistic-accent transition-colors">THE ROAST</a>
            <a href="#customizer-bar" className="hover:text-artistic-accent transition-colors">BREW BAR</a>
            <a href="#ai-matching-section" className="hover:text-artistic-accent transition-colors">ORIGINS</a>
            <a href="#roastery" className="hover:text-artistic-accent transition-colors">LOCATION</a>
          </nav>

          {/* Float Shopping Basket and Hours details */}
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex flex-col text-right font-mono text-[10px]">
              <span className="text-artistic-green font-bold uppercase flex items-center justify-end gap-1">
                <Clock className="w-3.5 h-3.5 text-artistic-accent" />
                DAILY ROAST
              </span>
              <span className="text-artistic-muted">7:00 AM — 10:00 PM</span>
            </div>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-3 rounded-full bg-artistic-stone/80 border border-artistic-dark/10 hover:border-artistic-accent hover:bg-artistic-stone text-artistic-dark hover:text-artistic-accent transition-all shadow-sm group"
            >
              <ShoppingBag className="w-5 h-5 group-hover:scale-105 transition-transform" />
              {totalCartItemsCount > 0 && (
                <div className="absolute -top-1 -right-1 bg-artistic-accent border border-artistic-bg text-artistic-bg text-[10px] font-mono font-bold w-5 h-5 rounded-full flex items-center justify-center animate-bounce">
                  {totalCartItemsCount}
                </div>
              )}
            </button>
          </div>

        </div>
      </header>

      {/* 2. PERSISTENT FLOATING ACTIONS */}
      {totalCartItemsCount > 0 && (
        <div className="fixed bottom-6 right-6 z-40 md:hidden">
          <button
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2 px-6 py-4 bg-artistic-accent hover:bg-artistic-accent/90 text-artistic-bg rounded-full shadow-2xl font-bold text-xs tracking-wider border border-transparent font-mono glow-gold-strong"
          >
            <ShoppingBag className="w-4 h-4" />
            CART ({totalCartItemsCount})
          </button>
        </div>
      )}

      {/* 3. HERO BANNER MODULE */}
      <section className="relative w-full min-h-[40rem] lg:h-[44rem] overflow-hidden flex items-center px-4 md:px-12 border-b border-artistic-dark/10">
        
        {/* Organic Background / Coffee Stain Artistic Element */}
        <div className="absolute top-1/2 right-10 lg:right-20 -translate-y-1/2 w-[400px] md:w-[600px] h-[400px] md:h-[650px] bg-artistic-stone/50 rounded-[60%_40%_70%_30%_/_50%_60%_40%_50%] -rotate-12 pointer-events-none mix-blend-multiply transition-all" />
        
        <div className="absolute inset-0 z-0">
          <img
            src="/src/assets/images/coffee_hero_banner_1781963123569.jpg"
            alt="Artisanal Espresso Bar"
            className="w-full h-full object-cover select-none scale-102 filter brightness-[0.88] contrast-[0.95] saturate-[0.80] mix-blend-luminosity opacity-20"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="relative max-w-7xl mx-auto w-full z-10 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Bold Typography */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-4">
                <span className="inline-flex px-3.5 py-1 rounded-full bg-artistic-green/10 border border-artistic-green/20 text-[10px] text-artistic-green font-mono font-bold uppercase tracking-widest">
                  🏆 Seasonal Micro-Lot Single-Origins
                </span>
                
                <h2 className="text-[80px] md:text-[120px] leading-[0.85] font-black tracking-tighter italic text-artistic-dark">
                  Wild<br />
                  <span className="text-artistic-green ml-12 md:ml-24 not-italic">Roots</span>
                </h2>
                
                <p className="font-sans text-[#5C554E] text-base md:text-lg max-w-lg leading-relaxed pt-4">
                  A curated sensory experience through small-batch single-origin beans, roasted daily in the heart of the arts district. Experienced in slow rituals or modern extraction.
                </p>
              </div>

              {/* Quick Stats Grid */}
              <div className="grid grid-cols-3 gap-6 py-4 border-y border-artistic-dark/10 text-left font-mono text-[10px] text-artistic-muted max-w-xl">
                <div>
                  <span className="text-artistic-accent block font-bold text-sm">93.5°C</span>
                  Optimal Extraction
                </div>
                <div>
                  <span className="text-artistic-accent block font-bold text-sm">1:16</span>
                  Filter Brew Ratio
                </div>
                <div>
                  <span className="text-artistic-accent block font-bold text-sm">18.0g</span>
                  Espresso Basket Charge
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                <a
                  href="#menu"
                  className="px-10 py-5 bg-artistic-dark text-artistic-bg font-sans uppercase text-xs tracking-widest hover:bg-artistic-accent transition-colors duration-300 text-center font-bold shadow-md"
                >
                  Book a Cupping Session
                </a>
                <a
                  href="#ai-matching-section"
                  className="px-10 py-5 border-2 border-artistic-dark/20 hover:border-artistic-dark text-artistic-dark font-sans uppercase text-xs tracking-widest transition-all text-center font-bold flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5 text-artistic-accent animate-pulse" />
                  Consult AI Barista
                </a>
              </div>
            </div>

            {/* Right Column: Abstract & Artistic Layout with Floating Cards */}
            <div className="lg:col-span-5 relative h-[360px] w-full hidden sm:block">
              {/* Floating Content Card 1: Signature Brew */}
              <div className="absolute top-0 right-4 w-72 bg-artistic-green p-6 text-white rotate-3 shadow-2xl rounded-sm border-b-4 border-artistic-dark/30">
                <div className="text-[9px] uppercase tracking-widest mb-3 opacity-80 font-mono">Signature Brew</div>
                <h3 className="text-2xl mb-2 italic font-serif">The Velvet Bloom</h3>
                <p className="font-sans text-xs opacity-90 leading-relaxed">Notes of hibiscus, dark honey, and charred citrus. Ethiopian Yirgacheffe base.</p>
              </div>

              {/* Floating Content Card 2: Daily Specialty */}
              <div className="absolute bottom-4 left-6 w-80 bg-white p-6 -rotate-2 shadow-xl border-l-8 border-artistic-accent rounded-sm">
                <div className="text-[9px] uppercase tracking-widest mb-3 text-artistic-accent font-mono font-bold">Daily Pastry</div>
                <h3 className="text-2xl mb-1 text-artistic-dark font-serif">Cardamom Bun</h3>
                <p className="font-sans text-xs text-artistic-muted leading-relaxed">Hand-laminated dough with toasted spice and a bourbon-vanilla glaze.</p>
                <div className="mt-3 font-sans text-lg font-light italic text-artistic-dark">$6.50</div>
              </div>

              {/* Aesthetic Accent badging */}
              <div className="absolute top-1/2 right-12 w-28 h-28 border-2 border-dashed border-artistic-accent rounded-full flex items-center justify-center">
                <div className="w-20 h-20 bg-artistic-accent/15 rounded-full flex items-center justify-center">
                  <span className="font-sans text-[9px] uppercase tracking-tighter font-extrabold text-artistic-accent rotate-12">Organic Origin</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. MODULAR SECTIONS COORDINATION CONTAINER */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-12 md:py-20 space-y-20 md:space-y-32">
        
        {/* SECTION A: THE ARTISANAL CURATED MENU */}
        <section id="menu" className="space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-artistic-dark/10">
            <div className="space-y-2">
              <span className="text-xs font-mono text-artistic-accent uppercase font-bold tracking-[0.2em]">The Sensory Card</span>
              <h3 className="text-3xl md:text-4xl font-serif text-artistic-dark font-black italic">Curated Roast Selections</h3>
              <p className="text-xs text-artistic-muted font-sans">
                Click a brew card to pull its sensory roast level profile page, terroir, and extraction diagnostics.
              </p>
            </div>

            {/* Menu Filtration buttons styled in Artistic Flair look */}
            <div className="flex flex-wrap gap-1.5 p-1.5 bg-artistic-stone/85 rounded-full border border-artistic-dark/8 font-mono text-[10px] font-bold">
              {["all", "espresso", "pour-over", "cold-brew", "signature"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4.5 py-2 rounded-full transition-all capitalize ${
                    activeCategory === cat 
                      ? "bg-artistic-dark font-black text-artistic-bg shadow-sm" 
                      : "text-artistic-muted hover:text-artistic-dark"
                  }`}
                >
                  {cat.replace("-", " ")}
                </button>
              ))}
            </div>
          </div>

          {/* Curated Grid of items with minor tilt alternating flairs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredMenu.map((item, index) => (
              <motion.div
                key={item.id}
                layoutId={`card-${item.id}`}
                onClick={() => setSelectedMenuItem(item)}
                className={`group cursor-pointer bg-artistic-stone/35 border border-artistic-dark/10 rounded-lg overflow-hidden hover:border-artistic-accent/40 shadow-sm hover:shadow-2xl hover:scale-[1.01] transition-all duration-300 flex flex-col justify-between ${
                  index % 3 === 0 
                    ? "rotate-1 border-l-4 border-l-artistic-accent" 
                    : index % 3 === 1 
                    ? "-rotate-1 border-l-4 border-l-artistic-green" 
                    : "border-l-4 border-l-artistic-dark/30"
                }`}
              >
                <div>
                  {/* Thumbnail Image */}
                  <div className="w-full h-52 bg-artistic-stone relative overflow-hidden">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      autoSave="true"
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 filter brightness-95"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-artistic-dark/30 via-transparent to-transparent" />
                    <div className="absolute top-3 right-3 px-3 py-1 bg-artistic-dark text-artistic-bg text-xs font-mono font-bold rounded-md shadow-md">
                      ${item.price.toFixed(2)}
                    </div>
                  </div>

                  {/* Body textual content */}
                  <div className="p-6 space-y-3">
                    <div>
                      <span className="text-[10px] font-mono text-artistic-accent tracking-widest uppercase block mb-1 font-bold">
                        {item.category.replace("-", " ")} | Roast: {item.roastLevel}
                      </span>
                      <h4 className="text-lg font-serif font-black text-artistic-dark group-hover:text-artistic-accent transition-colors">
                        {item.name}
                      </h4>
                    </div>
                    
                    <p className="text-xs text-artistic-muted leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Footer and diagnostic notes tags */}
                <div className="px-6 pb-6 pt-2 flex items-center justify-between border-t border-artistic-dark/5 mt-auto">
                  <div className="flex gap-1.5 overflow-hidden max-w-[190px]">
                    {item.notes.slice(0, 2).map((note, idx) => (
                      <span 
                        key={`${note}-${idx}`} 
                        className="text-[9px] font-mono text-artistic-muted shrink-0 capitalize truncate bg-artistic-bg px-2.5 py-1 rounded border border-artistic-dark/6 italic"
                      >
                        {note}
                      </span>
                    ))}
                  </div>

                  <span className="text-[10px] font-mono uppercase tracking-wider text-artistic-accent group-hover:translate-x-1.5 transition-transform flex items-center gap-0.5 font-bold">
                    View Specs
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* SECTION B: DYNAMIC VISUAL CRAFT BAR CUSTOMIZER */}
        <section id="customizer-bar" className="space-y-6 pt-6">
          <div className="space-y-2 border-b border-artistic-dark/10 pb-6">
            <span className="text-xs font-mono text-artistic-accent uppercase font-bold tracking-[0.2em]">The Laboratory</span>
            <h3 className="text-3xl md:text-4xl font-serif text-artistic-dark font-black italic">Interactive Brew Bar</h3>
            <p className="text-xs text-artistic-muted">
              Manipulate extraction bases, customize oat or whole milk, calibrate shot sizes, and review total physical statistics.
            </p>
          </div>

          {/* Embed the customizer */}
          <CraftBar onAddToBag={handleAddToBag} />
        </section>

        {/* SECTION C: AI MATCHMAKER AND ROAST BARISTA CONSULTANT */}
        <section id="ai-matching-section" className="space-y-6 pt-6">
          <div className="space-y-2 border-b border-artistic-dark/10 pb-6">
            <span className="text-xs font-mono text-artistic-accent uppercase font-bold tracking-[0.2em]">Cognitive Extraction</span>
            <h3 className="text-3xl md:text-4xl font-serif text-artistic-dark font-black italic">Bespoke AI Roastery Services</h3>
            <p className="text-xs text-artistic-muted">
              Run the flavor profile matching quiz to design customized single-regions, or continuously chat with Leo, our sensory expert roaster.
            </p>
          </div>

          <AiBarista onAddSpecialtyToBag={handleAddToBag} />
        </section>

        {/* SECTION D: COZY STUDY WORKSPACE (THE NOOK COZY SLOW LIVING) */}
        <section id="roastery" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center pt-6">
          
          {/* Half image display cozy corner generated crop matching daily pastry aesthetics */}
          <div className="lg:col-span-6 w-full h-[320px] lg:h-[420px] p-4 bg-white rounded-sm -rotate-2 shadow-2xl border-l-[12px] border-artistic-accent relative overflow-hidden transition-transform hover:rotate-0 duration-500">
            <img
              src="/src/assets/images/cozy_cafe_corner_1781963137740.jpg"
              alt="Cozy Study Corner"
              className="w-full h-full object-cover filter brightness-[0.9] saturate-[1.05]"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-artistic-dark/70 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-6 left-6 p-4 rounded bg-artistic-bg/95 border border-artistic-dark/10 text-xs text-artistic-dark font-serif font-black italic shadow-lg max-w-xs">
              "The Study Nook Coffee Corner - Reservable monthly"
            </div>
          </div>

          {/* Textual slow living bullet highlights */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <span className="text-xs font-mono text-artistic-accent uppercase tracking-[0.2em] font-extrabold block">The Atmosphere</span>
              <h3 className="text-3.5xl font-serif text-artistic-dark font-black tracking-tight italic">Handcrafted Quiet Living</h3>
              <p className="text-artistic-muted text-sm leading-relaxed">
                Whether pounding lines of code, cataloging books, or catching up on slow journal updates, our designated wood tables feature acoustic dampeners, plenty of natural light, and unlimited filter refills.
              </p>
            </div>

            {/* Cozy Nook Specs Bullet Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-left">
              <div className="p-4 rounded-lg border border-artistic-dark/10 bg-artistic-stone/25 hover:border-artistic-accent/30 transition-all space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-artistic-green font-bold">
                  <Wifi className="w-4 h-4 text-artistic-accent" />
                  GIGABIT WIFI
                </div>
                <p className="text-[10px] text-artistic-muted">Fast, low latency streaming and file uploads.</p>
              </div>

              <div className="p-4 rounded-lg border border-artistic-dark/10 bg-artistic-stone/25 hover:border-artistic-accent/30 transition-all space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-artistic-green font-bold">
                  <Coffee className="w-4 h-4 text-artistic-accent" />
                  REPLACE REFILLS
                </div>
                <p className="text-[10px] text-artistic-muted">$2 single-origin drip top-ups on workspace stays.</p>
              </div>

              <div className="p-4 rounded-lg border border-artistic-dark/10 bg-artistic-stone/25 hover:border-artistic-accent/30 transition-all space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-artistic-green font-bold">
                  <Clock className="w-4 h-4 text-artistic-accent" />
                  QUIET HOURS
                </div>
                <p className="text-[10px] text-artistic-muted">Noise limits applied beyond 6:00 PM for deep focus.</p>
              </div>

              <div className="p-4 rounded-lg border border-artistic-dark/10 bg-artistic-stone/25 hover:border-artistic-accent/30 transition-all space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-artistic-green font-bold">
                  <UserCheck2 className="w-4 h-4 text-artistic-accent" />
                  RESERVABLE BOOTHS
                </div>
                <p className="text-[10px] text-artistic-muted">Interactive workspace study booths with ports.</p>
              </div>
            </div>

            <div className="h-px bg-artistic-dark/10" />
            
            <p className="text-[11px] text-[#5C554E] italic block font-sans">
              💡 Stop in today. Enjoy real-time, zero HMR delay, handcrafted slow drips poured over pure raw copper.
            </p>
          </div>
        </section>

      </main>

      {/* 5. OVERLAY MODAL: SENSORY BEAN DIAGNOSTIC DETAILS PAGE */}
      <AnimatePresence>
        {selectedMenuItem && (
          <>
            {/* Backdrop cover overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedMenuItem(null)}
              className="fixed inset-0 bg-artistic-dark/60 z-50 backdrop-blur-md"
            />

            {/* Modal Body Container */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 md:max-w-2xl mx-auto bg-artistic-bg border border-artistic-dark/20 rounded-md shadow-2xl overflow-hidden z-50 flex flex-col md:flex-row max-h-[90vh]"
            >
              {/* Left Detail Image */}
              <div className="w-full md:w-1/2 h-56 md:h-auto relative shrink-0 bg-artistic-stone">
                <img
                   src={selectedMenuItem.imageUrl}
                   alt={selectedMenuItem.name}
                   className="w-full h-full object-cover filter brightness-[0.9] saturate-[1.10]"
                   referrerPolicy="no-referrer"
                />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-artistic-dark/30 to-transparent" />
                
                {/* Close Button styling */}
                <button
                  onClick={() => setSelectedMenuItem(null)}
                  className="absolute top-4 left-4 p-2 rounded-full bg-artistic-dark text-artistic-bg hover:bg-artistic-accent hover:scale-105 transition-all shadow-md"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Right diagnostics specs panels */}
              <div className="flex-1 p-6 md:p-8 flex flex-col justify-between overflow-y-auto">
                <div className="space-y-5">
                  <div>
                    <span className="text-[10px] font-mono text-artistic-accent uppercase tracking-widest block font-bold mb-1">
                      {selectedMenuItem.category.replace("-", " ")} SPECS
                    </span>
                    <h4 className="text-2xl font-serif text-artistic-dark font-black tracking-tight leading-tight capitalize">
                      {selectedMenuItem.name}
                    </h4>
                    <p className="text-xs text-artistic-muted mt-1 font-mono">
                      Origin: <strong className="text-artistic-dark font-extrabold">{selectedMenuItem.origin}</strong>
                    </p>
                  </div>

                  <p className="text-xs text-[#5C554E] leading-relaxed font-sans">
                    {selectedMenuItem.description}
                  </p>

                  {/* Meters Grid: Caffeine, Calories, Roast levels */}
                  <div className="space-y-3 pt-4 border-t border-artistic-dark/10 text-[10px] font-mono">
                    
                    {/* Roast Meter */}
                    <div className="space-y-1 pb-1">
                      <div className="flex justify-between text-artistic-muted">
                        <span>ROAST PROFILE LEVEL</span>
                        <span className="text-artistic-accent font-bold uppercase">{selectedMenuItem.roastLevel}</span>
                      </div>
                      <div className="w-full bg-[#EDE8E0] h-2 rounded-full overflow-hidden flex p-0.5">
                        {["Light", "Medium", "Medium-Dark", "Dark"].map((level, idx) => {
                          const isActive = selectedMenuItem.roastLevel.toLowerCase().includes(level.toLowerCase()) 
                            || (selectedMenuItem.roastLevel === "Light-Medium" && (level === "Light" || level === "Medium"));
                          return (
                            <div 
                              key={level} 
                              className={`flex-1 h-full rounded-sm transition-colors ${
                                isActive 
                                  ? idx === 0 
                                    ? "bg-[#D97D54]" 
                                    : idx === 1 
                                    ? "bg-[#D97D54]" 
                                    : idx === 2 
                                    ? "bg-[#4A5D4E]" 
                                    : "bg-artistic-dark"
                                  : "bg-transparent"
                              }`} 
                            />
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Caffeine Info */}
                      <div className="space-y-1">
                        <span className="text-artistic-muted">Caffeine density</span>
                        <div className="flex items-center gap-1.5">
                          <Coffee className="w-3.5 h-3.5 text-artistic-accent" />
                          <span className="text-artistic-dark font-bold text-xs">{selectedMenuItem.caffeine}</span>
                        </div>
                      </div>

                      {/* Calories Info */}
                      <div className="space-y-1">
                        <span className="text-artistic-muted">Caloric output</span>
                        <div className="flex items-center gap-1.5">
                          <Flame className="w-3.5 h-3.5 text-artistic-accent" />
                          <span className="text-artistic-dark font-bold text-xs">{selectedMenuItem.calories} kcal</span>
                        </div>
                      </div>
                    </div>

                    {/* Flavor Notes tag-pill elements */}
                    <div className="space-y-1.5 pt-2">
                      <span className="text-artistic-muted">Individual Flavor Core</span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedMenuItem.notes.map((note, idx) => (
                          <span key={`${note}-${idx}`} className="px-2.5 py-1 rounded bg-artistic-stone text-artistic-dark capitalize text-[9px] border border-artistic-dark/5 font-mono font-bold italic">
                            🍫 {note}
                          </span>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>

                {/* Confirm additions */}
                <div className="mt-8 pt-4 border-t border-artistic-dark/10 flex items-center justify-between gap-4">
                  <div className="font-mono text-left">
                    <span className="text-[10px] text-artistic-muted block uppercase font-bold">price</span>
                    <span className="text-2xl text-artistic-dark font-black tracking-tight">${selectedMenuItem.price.toFixed(2)}</span>
                  </div>

                  <button
                    onClick={() => {
                      handleAddToBag({
                        id: selectedMenuItem.id,
                        name: selectedMenuItem.name,
                        price: selectedMenuItem.price
                      });
                      setSelectedMenuItem(null);
                    }}
                    className="flex-1 py-4.5 px-6 bg-artistic-dark hover:bg-artistic-accent text-artistic-bg rounded-sm text-xs font-bold font-sans tracking-widest uppercase transition-all shadow-md text-center block"
                  >
                    Add to basket
                  </button>
                </div>

              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 6. MODULAR BASKET DRAWER */}
      <CartDrawer
         isOpen={isCartOpen}
         onClose={() => setIsCartOpen(false)}
         items={cart}
         onUpdateQuantity={handleUpdateQuantity}
         onRemoveItem={handleRemoveItem}
         onClearCart={handleClearCart}
      />

      {/* 7. APPLET FOOTER */}
      <footer className="w-full bg-artistic-dark text-artistic-stone border-t border-artistic-dark/20 mt-20 md:mt-32 py-12 md:py-16 px-6 md:px-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 font-mono text-xs">
          
          <div className="md:col-span-4 space-y-4">
            <span className="text-white font-serif font-black text-xl tracking-tight block">ELIXIR ROASTERS.</span>
            <p className="text-[11px] leading-relaxed text-artistic-stone/80 font-sans">
              We roast micro-lot specialty coffees of rigorous altitude density. Our focus is preserving authentic geographic terroir through meticulous slow-extraction techniques.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2 list-none text-artistic-stone/85">
            <span className="text-[11px] text-white font-bold block uppercase tracking-wider mb-2">Our Artisanal Nooks</span>
            <li>🗺️ Arts District - 742 Velvet Lane, SF</li>
            <li>🗺️ Espresso Gantry - 85 Coffee Row, Portland</li>
            <li>🗺️ Micro-Lot Vault - 101 Gantry, Seattle</li>
          </div>

          <div className="md:col-span-4 space-y-2 text-artistic-stone/85">
            <span className="text-[11px] text-white font-bold block uppercase tracking-wider mb-2">Extraction Measures</span>
            <p className="text-[10px]">Optimal Water Heat Calibration: <strong className="text-artistic-accent">93.5°C</strong></p>
            <p className="text-[10px]">Average Grind Micron Particle Density: <strong className="text-artistic-accent">220μm</strong></p>
            <p className="text-[10px]">Brew Standard: <strong className="text-artistic-accent">Terroir-Direct</strong></p>
          </div>

        </div>

        <div className="max-w-7xl mx-auto border-t border-artistic-stone/10 mt-10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-[10px] text-artistic-stone/40 font-mono">
            © 2026 Elixir Roastery Co. Sensory architecture under strict craft discipline.
          </span>
          <span className="text-[10px] text-artistic-stone/40 font-mono flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-artistic-accent animate-pulse" />
            AI studio sandbox verified
          </span>
        </div>
      </footer>

    </div>
  );
}
