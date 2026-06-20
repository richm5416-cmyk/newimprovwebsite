import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Trash2, Plus, Minus, Coffee, X, ShoppingBag, ArrowRight, ShieldCheck, ChefHat } from "lucide-react";
import { CartItem } from "../types";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  onClearCart: () => void;
}

const BREW_STEPS = [
  { id: 1, label: "Filing Order Ticket", desc: "Printing order details onto our classic roastery ticket spike..." },
  { id: 2, label: "Weighing & Burr Grinding", desc: "Milling fresh micro-lot beans of your selection to exact particle microns..." },
  { id: 3, label: "Handcrafted Pull Extraction", desc: "Extracting thick gold crema syrupy shots and steaming dense velvety milk..." },
  { id: 4, label: "Placed at Roasters Counter!", desc: "Your tailored sensory extraction is hot, fresh, and ready for you under the pickup heat lamp." }
];

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart
}: CartDrawerProps) {
  const [isBrewingOrder, setIsBrewingOrder] = useState(false);
  const [activeBrewStep, setActiveBrewStep] = useState(0);

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalSubtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const salesTax = totalSubtotal * 0.08; // 8% tax
  const finalTotal = totalSubtotal + salesTax;

  // Brewing Ticker Simulator Effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isBrewingOrder) {
      if (activeBrewStep < BREW_STEPS.length - 1) {
        timer = setTimeout(() => {
          setActiveBrewStep(prev => prev + 1);
        }, 3200);
      }
    }
    return () => clearTimeout(timer);
  }, [isBrewingOrder, activeBrewStep]);

  const handlePlaceOrder = () => {
    setIsBrewingOrder(true);
    setActiveBrewStep(0);
  };

  const handleResetOrderTracker = () => {
    setIsBrewingOrder(false);
    setActiveBrewStep(0);
    onClearCart();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-stone-950 z-50 backdrop-blur-sm"
          />

          {/* Drawer body container */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-stone-900 border-l border-stone-800 shadow-2xl z-50 flex flex-col justify-between"
          >
            {/* Header section */}
            <div className="p-5 border-b border-stone-800 flex items-center justify-between bg-stone-950/20">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-500" />
                <h4 className="text-lg font-serif font-semibold text-stone-100">Roasters Basket</h4>
                {totalQuantity > 0 && (
                  <span className="bg-amber-600/20 text-amber-500 border border-amber-500/30 text-xs px-2.5 py-0.5 rounded-full font-mono font-bold">
                    {totalQuantity}
                  </span>
                )}
              </div>
              <button 
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-stone-800 hover:text-stone-200 text-stone-400 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Middle panel content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              
              {/* STATE A: ACTIVE BREWING PROGRESS TICKER */}
              {isBrewingOrder ? (
                <div className="h-full flex flex-col justify-between py-6">
                  <div className="space-y-6">
                    <div className="text-center space-y-1">
                      <div className="inline-flex p-3 rounded-full bg-amber-950/50 border border-amber-600/30 mb-2">
                        <Coffee className="w-6 h-6 text-amber-500 animate-pulse" />
                      </div>
                      <h5 className="text-xl font-serif text-stone-100 font-semibold">Specialty Brewing Tracker</h5>
                      <p className="text-stone-400 text-xs max-w-xs mx-auto">
                        Your custom coffee formula is being crafted in real-time by our master baristas.
                      </p>
                    </div>

                    {/* Stepper Progress */}
                    <div className="space-y-6 relative pl-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-stone-800">
                      {BREW_STEPS.map((step, idx) => {
                        const isCompleted = idx < activeBrewStep;
                        const isActive = idx === activeBrewStep;
                        const isFuture = idx > activeBrewStep;

                        return (
                          <div key={step.id} className="relative space-y-1">
                            {/* Circle Node indicator */}
                            <div className={`absolute -left-[28px] top-1.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 font-mono text-[9px] font-bold ${
                              isCompleted 
                                ? "bg-amber-600 border-amber-500 text-stone-950" 
                                : isActive 
                                ? "bg-stone-950 border-amber-500 text-amber-500 animate-pulse shadow-md" 
                                : "bg-stone-900 border-stone-800 text-stone-500"
                            }`}>
                              {isCompleted ? "✓" : step.id}
                            </div>

                            <span className={`text-xs font-semibold block transition-colors ${
                              isActive ? "text-amber-500" : isCompleted ? "text-stone-300" : "text-stone-500"
                            }`}>
                              {step.label}
                            </span>
                            <p className="text-[11px] text-stone-400 leading-relaxed font-sans">
                              {step.desc}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Finish / Dismiss button */}
                  {activeBrewStep === BREW_STEPS.length - 1 && (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-3"
                    >
                      <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-800/30 flex items-start gap-2.5">
                        <ChefHat className="w-5 h-5 text-amber-500 shrink-0" />
                        <div>
                          <span className="text-xs font-semibold text-stone-100 block">Ceremony Completed</span>
                          <p className="text-[11px] text-stone-450 mt-0.5">
                            Please approach the front counter bar with order ticket code <strong className="font-mono text-amber-500">#{Math.floor(Math.random() * 8000) + 1000}</strong>.
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={handleResetOrderTracker}
                        className="w-full py-3 bg-stone-100 hover:bg-stone-200 text-stone-950 font-bold rounded-xl text-center text-xs transition-all tracking-wide block font-mono"
                      >
                        GOT IT, BUCKET CLEARED
                      </button>
                    </motion.div>
                  )}
                </div>
              ) : (
                <>
                  {/* STATE B: EMPTY TRASH STATE */}
                  {items.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-20 gap-4">
                      <div className="w-16 h-16 rounded-full bg-stone-950 flex items-center justify-center border border-stone-800 text-stone-600">
                        <Coffee className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <h5 className="text-sm font-semibold text-stone-200">The basket is empty</h5>
                        <p className="text-xs text-stone-500 max-w-[200px] leading-relaxed">
                          Browse our curated single-origin list or assemble your custom brew parameters!
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* STATE C: ACTIVE ITEMS LIST */
                    <div className="space-y-3">
                      <AnimatePresence mode="popLayout animate">
                        {items.map((item) => (
                          <motion.div
                            key={item.cartId}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="p-3 rounded-xl border border-stone-800/80 bg-stone-950/30 flex items-center justify-between gap-3"
                          >
                            <div className="flex-1 min-w-0">
                              <span className="text-[10px] font-mono text-amber-500 font-bold uppercase tracking-wider">
                                Item ID: {item.id.includes("custom") ? "CUSTOM" : "MENU"}
                              </span>
                              <h5 className="text-xs font-semibold text-stone-100 truncate mt-0.5">
                                {item.name}
                              </h5>
                              {item.customizationDetails && (
                                <p className="text-[10px] text-stone-400 capitalize truncate mt-0.5 font-mono">
                                  ⚙️ {item.customizationDetails}
                                </p>
                              )}
                              <div className="text-xs font-mono font-semibold text-stone-300 mt-1">
                                ${item.price.toFixed(2)}
                              </div>
                            </div>

                            {/* Quantity Trigger Buttons and Trash */}
                            <div className="flex items-center gap-2">
                              <div className="flex items-center bg-stone-900 border border-stone-850 rounded-lg p-0.5 shrink-0">
                                <button
                                  onClick={() => onUpdateQuantity(item.cartId, -1)}
                                  className="p-1 rounded text-stone-450 hover:bg-stone-800 hover:text-stone-200"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="px-2 text-xs font-mono font-bold text-stone-200 text-center min-w-[20px]">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() => onUpdateQuantity(item.cartId, 1)}
                                  className="p-1 rounded text-stone-450 hover:bg-stone-800 hover:text-stone-200"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <button
                                onClick={() => onRemoveItem(item.cartId)}
                                className="p-1.5 rounded-lg border border-transparent hover:border-red-950 hover:bg-red-950/20 text-stone-500 hover:text-red-400 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Bottom summary and billing */}
            {!isBrewingOrder && items.length > 0 && (
              <div className="p-5 border-t border-stone-800 bg-stone-950/40 space-y-4">
                <div className="space-y-1.5 text-xs text-stone-400 font-mono">
                  <div className="flex justify-between">
                    <span>Bean Subtotal</span>
                    <span className="text-stone-300">${totalSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sensory Sales Tax (8%)</span>
                    <span className="text-stone-300">${salesTax.toFixed(2)}</span>
                  </div>
                  <div className="h-px bg-stone-800 my-2" />
                  <div className="flex justify-between text-sm font-sans font-bold text-stone-100">
                    <span>Aggregate Total</span>
                    <span className="text-amber-500 font-mono">${finalTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Final ordering trigger */}
                <button
                  onClick={handlePlaceOrder}
                  className="w-full py-3.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-100 rounded-xl font-bold text-xs tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-lg group font-mono uppercase"
                >
                  Confirm & Construct Order
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[10px] text-stone-500 font-mono">
                  <ShieldCheck className="w-3.5 h-3.5 text-stone-600" />
                  Simulated local roastery payment engine.
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
