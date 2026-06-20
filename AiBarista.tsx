import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Coffee, Brain, Send, Compass, Sparkles, BookOpen, AlertCircle, ShoppingCart } from "lucide-react";
import { QuizAnswers, QuizResult, ChatMessage } from "../types";
import { BARISTA_STEPS } from "../data";

interface AiBaristaProps {
  onAddSpecialtyToBag: (item: { id: string; name: string; price: number; customizationDetails: string }) => void;
}

const QUIZ_STEPS_CONFIG = [
  {
    key: "acidity",
    title: "Olfactory Acidity",
    subtitle: "How do you prefer the bright sparkle of your brew?",
    options: [
      { value: "bright", label: "Bright & Citrusy", desc: "Crisp notes resembling lemon rind or green apples" },
      { value: "pleasant", label: "Balanced Sweet", desc: "Mild, soft spark mimicking ripe stone fruits" },
      { value: "none", label: "Low & Earthy", desc: "Non-acidic, exceptionally smooth dark chocolate notes" }
    ]
  },
  {
    key: "sweetness",
    title: "Sweetness Structure",
    subtitle: "What sugary foundation fits your preference?",
    options: [
      { value: "jammy", label: "Jammy & Fruity", desc: "Natural sugars highlighting dark berries and plum" },
      { value: "caramelized", label: "Caramel & Brown Sugar", desc: "Rich molasses, toasted marshmallow, and honey" },
      { value: "rustic", label: "Rustic Unsweetened", desc: "Bold, nutty, unembellished roasted bean sugars" }
    ]
  },
  {
    key: "bodyType",
    title: "Mouthfeel & Body",
    subtitle: "How heavy should the liquid sit on the palate?",
    options: [
      { value: "silk", label: "Silky Creamy", desc: "Velvety, buttery texturing that glides easily" },
      { value: "tea", label: "Tea-Like & Crisp", desc: "Lightweight, refreshing, allowing fine terroir notes to pop" },
      { value: "syrup", label: "Heavy & Syrupy", desc: "Viscous, intense body with a lingering dark roast finish" }
    ]
  },
  {
    key: "milkType",
    title: "Milk Composure",
    subtitle: "Which base complements your extraction?",
    options: [
      { value: "none", label: "Pure Black (Purist)", desc: "Exposing the raw unadulterated terroir of the bean" },
      { value: "oat", label: "Barista Oat Milk", desc: "Creamy grain sweetness, excellent for latte visual arts" },
      { value: "almond", label: "Chilled Almond Milk", desc: "Nutty, lightweight texture with low caloric impact" },
      { value: "whole", label: "Organic Whole Milk", desc: "Traditional sweet, rich dense double-steam texture" }
    ]
  },
  {
    key: "vibe",
    title: "Creative Vibe & Mood",
    subtitle: "What mental state are we fueling today?",
    options: [
      { value: "code", label: "Focused Code Grind", desc: "Sustained intellectual power, sharp cognitive clarity" },
      { value: "dream", label: "Dreamy Book Reading", desc: "Cozy, reflective, inspiring, and comfortable" },
      { value: "energy", label: "Metropolitan Speed Booster", desc: "High octane kick, rapid physical and mental energy" },
      { value: "calm", label: "Slow Living & Reset", desc: "Relaxing, therapeutic, mindful ritual pacing" }
    ]
  },
  {
    key: "temperatureType",
    title: "Extraction Temperature",
    subtitle: "Chilled or Steamed close comfort?",
    options: [
      { value: "hot", label: "Cozy Steamed Hot", desc: "Releasing full aromatic aromatics at 93°C" },
      { value: "cold", label: "Chilled / Slow-Ice Drip", desc: "Crisp, sweet, and highly refreshing" }
    ]
  }
];

export default function AiBarista({ onAddSpecialtyToBag }: AiBaristaProps) {
  const [activeTab, setActiveTab] = useState<"matcher" | "consultant">("matcher");

  // MATCHER STATE
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const [isBrewingMatcher, setIsBrewingMatcher] = useState(false);
  const [brewingStepIndex, setBrewingStepIndex] = useState(0);
  const [matchResult, setMatchResult] = useState<QuizResult | null>(null);

  // CONSULTANT STATE
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Hello! Cup of coffee in hand? I am Leo, Master Roaster at Roasters Artisanal. I live for the sensory extraction of specialty beans. Ask me anything about grind settings, optimal brewing temperature, washed vs. honey honey-process methods, or how to get the perfect extraction ratios!",
      timestamp: "06:44 AM"
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatTyping, setIsChatTyping] = useState(false);
  const [errorNotif, setErrorNotif] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isChatTyping]);

  // Brew Step Loop Animation
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isBrewingMatcher) {
      if (brewingStepIndex < BARISTA_STEPS.length) {
        timer = setTimeout(() => {
          setBrewingStepIndex(prev => prev + 1);
        }, 1200);
      } else {
        // Submit answers
        fetchMatchResult();
      }
    }
    return () => clearTimeout(timer);
  }, [isBrewingMatcher, brewingStepIndex]);

  const handleSelectOption = (value: string) => {
    const key = QUIZ_STEPS_CONFIG[currentStep].key as keyof QuizAnswers;
    setAnswers(prev => ({ ...prev, [key]: value }));
    
    if (currentStep < QUIZ_STEPS_CONFIG.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      setIsBrewingMatcher(true);
      setBrewingStepIndex(0);
    }
  };

  const fetchMatchResult = async () => {
    try {
      const response = await fetch("/api/barista/match-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers),
      });
      const data = await response.json();
      setMatchResult(data);
    } catch (err) {
      console.error(err);
      setErrorNotif("Failed to sync with roastery servers. Serving bespoke blend.");
    } finally {
      setIsBrewingMatcher(false);
    }
  };

  const handleResetQuiz = () => {
    setCurrentStep(0);
    setAnswers({});
    setMatchResult(null);
    setBrewingStepIndex(0);
    setErrorNotif("");
  };

  // Chat logic
  const handleSendChat = async (textToSend?: string) => {
    const content = textToSend || chatInput;
    if (!content.trim()) return;

    if (!textToSend) setChatInput("");

    const randomSuffix = Math.random().toString(36).substring(2, 9);
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}-${randomSuffix}`,
      role: "user",
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setIsChatTyping(true);

    try {
      // Send the history
      const historyPayload = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/barista/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: historyPayload })
      });
      const data = await res.json();

      const responseSuffix = Math.random().toString(36).substring(2, 9);
      setMessages(prev => [...prev, {
        id: `leo-${Date.now()}-${responseSuffix}`,
        role: "assistant",
        content: data.content,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsChatTyping(false);
    }
  };

  const quickQuestions = [
    { text: "What's the difference between Washed and Natural beans?", label: "Washed vs Natural" },
    { text: "How can I brew coffee in a Moka Pot without bitterness?", label: "Perfect Moka Pot" },
    { text: "What is the standard golden filter extraction ratio?", label: "The Golden Ratio" },
    { text: "What temperature yields the most flavor extraction?", label: "Optimizing Temperature" }
  ];

  const [addedQuizDrink, setAddedQuizDrink] = useState(false);

  const handleAddQuizMatchToCart = () => {
    if (!matchResult) return;
    const randomSuffix = Math.random().toString(36).substring(2, 9);
    onAddSpecialtyToBag({
      id: `ai-${Date.now()}-${randomSuffix}`,
      name: matchResult.matchName,
      price: 6.20,
      customizationDetails: `${matchResult.roastLevel} | ${matchResult.beanOrigin}`
    });
    setAddedQuizDrink(true);
    setTimeout(() => setAddedQuizDrink(false), 3500);
  };

  return (
    <div id="ai-barista" className="w-full bg-artistic-stone/25 border border-artistic-dark/10 rounded-md overflow-hidden shadow-sm">
      
      {/* Tab Navigation header */}
      <div className="flex border-b border-artistic-dark/10 bg-[#EDE8E0]/40 font-mono text-xs">
        <button
          onClick={() => setActiveTab("matcher")}
          className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 border-b-2 transition-all font-bold tracking-wider ${
            activeTab === "matcher" 
              ? "border-artistic-accent text-artistic-dark bg-[#EDE8E0]/90 font-black" 
              : "border-transparent text-artistic-muted hover:text-artistic-dark"
          }`}
        >
          <Compass className="w-4 h-4 text-artistic-accent" />
          SENSORY BEAN MATCHMAKER
        </button>
        <button
          onClick={() => setActiveTab("consultant")}
          className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 border-b-2 transition-all font-bold tracking-wider ${
            activeTab === "consultant" 
              ? "border-artistic-accent text-artistic-dark bg-[#EDE8E0]/90 font-black" 
              : "border-transparent text-artistic-muted hover:text-artistic-dark"
          }`}
        >
          <Brain className="w-4 h-4 text-artistic-accent" />
          CONSULT WITH LEO
        </button>
      </div>

      <div className="p-6 lg:p-10 min-h-[460px] flex flex-col justify-between">
        
        {/* TAB 1: SENSORY MATCHMAKER */}
        {activeTab === "matcher" && (
          <div className="w-full">
            <AnimatePresence mode="wait">
              
              {/* STATE A: QUIZ STEPS */}
              {!isBrewingMatcher && !matchResult && (
                <motion.div
                  key="quiz"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col gap-6"
                >
                  {/* Step Progress indicators */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-artistic-accent uppercase tracking-widest font-bold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-artistic-accent animate-pulse" />
                      Step {currentStep + 1} of {QUIZ_STEPS_CONFIG.length}
                    </span>
                    <span className="text-xs font-mono text-artistic-muted font-bold">
                      Targeting Flavor Spectrum
                    </span>
                  </div>

                  {/* Top Bar Slider Tracker */}
                  <div className="w-full bg-[#EDE8E0] h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-artistic-accent h-full transition-all duration-300"
                      style={{ width: `${((currentStep + 1) / QUIZ_STEPS_CONFIG.length) * 100}%` }}
                    />
                  </div>

                  {/* Quiz Instructions */}
                  <div>
                    <h4 className="text-2xl font-serif text-artistic-dark font-black italic tracking-tight">
                      {QUIZ_STEPS_CONFIG[currentStep].title}
                    </h4>
                    <p className="text-artistic-muted text-sm mt-1">
                      {QUIZ_STEPS_CONFIG[currentStep].subtitle}
                    </p>
                  </div>
                  {/* Options Selection Buttons */}
                  <div className="flex flex-col gap-3 py-2">
                    {QUIZ_STEPS_CONFIG[currentStep].options.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => handleSelectOption(opt.value)}
                        className="w-full p-4 rounded-lg border border-artistic-dark/10 bg-artistic-bg text-left hover:border-artistic-accent/60 hover:bg-[#EDE8E0] group transition-all duration-300 shadow-sm"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-artistic-dark group-hover:text-artistic-accent font-sans transition-colors">
                            {opt.label}
                          </span>
                          <span className="w-4 h-4 rounded-full border border-artistic-dark/20 flex items-center justify-center group-hover:border-artistic-accent">
                            <span className="w-1.5 h-1.5 rounded-full bg-transparent group-hover:bg-artistic-accent transition-colors" />
                          </span>
                        </div>
                        <p className="text-xs text-artistic-muted mt-1">{opt.desc}</p>
                      </button>
                    ))}
                  </div>

                  {/* Back tracking buttons */}
                  {currentStep > 0 && (
                    <button
                      onClick={() => setCurrentStep(prev => prev - 1)}
                      className="text-xs text-artistic-muted hover:text-artistic-accent font-mono text-left w-max py-1 border-b border-transparent hover:border-artistic-accent/40 font-bold"
                    >
                      ← Previous sensory variable
                    </button>
                  )}
                </motion.div>
              )}

              {/* STATE B: COFFEE BREWING LOADER */}
              {isBrewingMatcher && (
                <motion.div
                  key="brewing-loader"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center text-center py-12 gap-6 min-h-[350px]"
                >
                  <div className="relative flex items-center justify-center">
                    {/* Ring animation */}
                    <div className="absolute w-24 h-24 border-4 border-artistic-accent/10 rounded-full" />
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                      className="absolute w-24 h-24 border-4 border-t-artistic-accent border-x-transparent border-b-transparent rounded-full"
                    />
                    <Coffee className="w-10 h-10 text-artistic-accent animate-bounce" />
                  </div>

                  <div className="space-y-2 mt-4">
                    <h5 className="text-lg font-serif text-artistic-dark font-black italic">レオ (Leo) is Roasting & Calibrating...</h5>
                    
                    <div className="h-6 overflow-hidden">
                      <AnimatePresence mode="wait">
                        <motion.p
                          key={brewingStepIndex}
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -15 }}
                          className="text-artistic-accent text-xs font-mono font-bold max-w-sm mx-auto"
                        >
                          {BARISTA_STEPS[Math.min(brewingStepIndex, BARISTA_STEPS.length - 1)]}
                        </motion.p>
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STATE C: MATCH RESULT GENERATION */}
              {matchResult && (
                <motion.div
                  key="match-result"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col gap-6"
                >
                  <div className="flex flex-col lg:flex-row items-stretch justify-between gap-6 bg-[#EDE8E0] p-6 rounded-md border border-artistic-dark/15 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-3 bg-artistic-accent/10 border-l border-b border-artistic-dark/10 text-[10px] font-mono font-bold text-artistic-accent tracking-widest uppercase font-bold">
                      BESPOKE PROFILE
                    </div>

                    <div className="flex-1 space-y-4">
                      {/* Name & Badges */}
                      <div>
                        <span className="text-[10px] font-mono text-artistic-accent tracking-widest uppercase font-bold">Your Roastery Match</span>
                        <h4 className="text-3xl font-serif text-artistic-dark font-black italic tracking-tight leading-tight">
                          {matchResult.matchName}
                        </h4>
                        
                        <div className="flex flex-wrap gap-2 mt-2">
                          <span className="px-2.5 py-1 rounded bg-artistic-bg border border-artistic-dark/15 text-[11px] font-mono text-artistic-muted text-stone-750">
                            Origin: <strong className="text-artistic-dark">{matchResult.beanOrigin}</strong>
                          </span>
                          <span className="px-2.5 py-1 rounded bg-artistic-bg border border-artistic-dark/15 text-[11px] font-mono text-artistic-muted text-stone-750">
                            Roast: <strong className="text-artistic-dark">{matchResult.roastLevel}</strong>
                          </span>
                        </div>
                      </div>

                      {/* Flavor profiles */}
                      <div>
                        <span className="text-[10px] font-mono text-artistic-muted tracking-widest uppercase font-bold block mb-1.5">Sensory Flavor Notes</span>
                        <div className="flex flex-wrap gap-1.5">
                          {matchResult.flavorNotes.map((note, idx) => (
                            <span key={`${note}-${idx}`} className="px-3 py-1 rounded bg-artistic-accent/10 border border-artistic-accent/25 text-xs font-serif italic text-artistic-accent capitalize font-bold">
                              🍃 {note}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Barista personal notes */}
                      <div className="bg-artistic-bg p-3.5 rounded border-l-2 border-artistic-accent">
                        <span className="text-[10px] font-mono text-artistic-accent font-bold block uppercase tracking-wide">Leo's Roast Master Note</span>
                        <p className="text-xs text-artistic-dark italic mt-1 leading-relaxed">
                          "{matchResult.baristaNote}"
                        </p>
                      </div>
                    </div>

                    {/* Brewing Guide Column */}
                    <div className="w-full lg:w-[280px] bg-artistic-bg p-4 rounded border border-artistic-dark/10 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-1 text-xs font-mono font-bold text-artistic-dark uppercase tracking-widest mb-3 pb-2 border-b border-artistic-dark/10">
                          <BookOpen className="w-4 h-4 text-artistic-accent" />
                          Master Brew Guide
                        </div>
                        <p className="text-xs text-artistic-muted font-sans leading-relaxed text-stone-650">
                          {matchResult.brewingGuide}
                        </p>
                      </div>
                      
                      {/* Order Button or Re-Quiz */}
                      <div className="mt-4 pt-3 flex flex-col gap-2">
                        <button
                          onClick={handleAddQuizMatchToCart}
                          className="w-full py-3 px-4 bg-artistic-dark hover:bg-artistic-accent text-artistic-bg font-bold font-sans uppercase text-[10px] tracking-widest rounded transition-all shadow-md flex items-center justify-center gap-1.5"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          Brew & Add ($5.80)
                        </button>

                        <button
                          onClick={handleResetQuiz}
                          className="w-full py-1.5 rounded text-artistic-muted hover:text-artistic-dark text-[11px] font-mono font-bold transition-colors"
                        >
                          Reset sensory profile quiz
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Add feedback toast notification */}
                  <AnimatePresence>
                    {addedQuizDrink && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="py-3 px-6 rounded bg-artistic-dark text-artistic-bg font-sans font-bold text-xs text-center flex items-center justify-center gap-2 max-w-md mx-auto shadow-md uppercase tracking-wider"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        Bespoke Cup Confirmed! Added to Basket.
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* TAB 2: CONSULTANT CHAT WITH LEO */}
        {activeTab === "consultant" && (
          <div className="flex flex-col h-[460px] justify-between">
            {/* Quick questions list banner */}
            <div className="mb-4">
              <span className="text-[10px] font-mono text-artistic-accent uppercase tracking-widest font-bold block mb-2">レオ sensory consultation starters</span>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {quickQuestions.map((q) => (
                  <button
                    key={q.label}
                    onClick={() => handleSendChat(q.text)}
                    disabled={isChatTyping}
                    className="py-2 px-3 rounded-md border border-artistic-dark/10 bg-artistic-bg hover:border-artistic-accent hover:text-artistic-dark text-[10px] text-artistic-muted font-bold text-left transition-all truncate"
                  >
                    💡 {q.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Continuous Dialogue Thread */}
            <div className="flex-1 bg-[#EDE8E0]/40 p-4 rounded-md border border-artistic-dark/10 overflow-y-auto space-y-4 max-h-[290px]">
              {messages.map((m) => (
                <div 
                  key={m.id} 
                  className={`flex gap-3 max-w-[85%] ${m.role === "user" ? "ml-auto flex-row-reverse" : ""}`}
                >
                  {/* Icon Avatar */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                    m.role === "user" ? "bg-[#EDE8E0] border border-artistic-dark/15 text-artistic-dark" : "bg-artistic-accent/10 border border-artistic-accent/25 text-artistic-accent"
                  }`}>
                    {m.role === "user" ? "U" : "☕"}
                  </div>

                  {/* Bubble body */}
                  <div className={`px-4 py-3 rounded-sm relative ${
                    m.role === "user" 
                      ? "bg-artistic-accent font-sans text-artistic-bg" 
                      : "bg-artistic-bg border border-artistic-dark/10 text-artistic-dark font-sans"
                  }`}>
                    <p className="text-xs whitespace-pre-wrap leading-relaxed select-text">{m.content}</p>
                    <span className="text-[9px] opacity-45 float-right mt-1.5 font-mono">
                      {m.timestamp}
                    </span>
                  </div>
                </div>
              ))}

              {isChatTyping && (
                <div className="flex gap-3 max-w-[85%]">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center bg-artistic-accent/10 border border-artistic-accent/25 text-artistic-accent shrink-0 text-xs font-bold">
                    ☕
                  </div>
                  <div className="px-4 py-3 rounded-sm bg-artistic-bg border border-artistic-dark/10 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-artistic-accent animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-artistic-accent animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-artistic-accent animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Send Row Input */}
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSendChat(); }}
              className="flex mt-4 gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask Leo about espresso grinding, ratios, water specs..."
                className="flex-1 bg-artistic-bg border border-artistic-dark/10 rounded-md px-4 py-3 font-sans text-xs text-artistic-dark focus:outline-none focus:border-artistic-accent transition-colors py-3.5 placeholder:text-artistic-muted"
                disabled={isChatTyping}
              />
              <button
                type="submit"
                className="px-5 py-3 bg-artistic-dark hover:bg-artistic-accent text-artistic-bg rounded-md transition-colors disabled:opacity-40 flex items-center justify-center cursor-pointer"
                disabled={isChatTyping || !chatInput.trim()}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
