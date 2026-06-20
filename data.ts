import { MenuItem } from "./types";

export const ARTISANAL_MENU: MenuItem[] = [
  {
    id: "espresso-no-9",
    name: "Espresso No. 9",
    category: "espresso",
    price: 4.00,
    description: "A concentrated double shot extracted from our seasonal single-origin Brazilian beans. Features an exceptional golden-amber crema with deep body.",
    imageUrl: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&q=80&w=600",
    origin: "Cerrado Mineiro, Brazil (Elevation 1,150m)",
    roastLevel: "Medium-Dark",
    caffeine: "140mg",
    calories: 5,
    notes: ["toasted hazelnut", "bittersweet cocoa", "brown sugar core"]
  },
  {
    id: "swan-oat-latte",
    name: "The Roasters Swan Latte",
    category: "espresso",
    price: 5.20,
    description: "Our signature espresso combined with perfectly spun, velvet-textured microfoam milk poured with delicate swan latte art.",
    imageUrl: "/src/assets/images/barista_pouring_latte_1781963152424.jpg",
    origin: "Sidama Region, Ethiopia (Washed Process)",
    roastLevel: "Medium",
    caffeine: "120mg",
    calories: 140,
    notes: ["apricot blossom", "butterscotch sweet cream", "soft lavender scent"]
  },
  {
    id: "velvet-cold-brew",
    name: "Cascading Velvet Cold Brew",
    category: "cold-brew",
    price: 5.50,
    description: "Slowly cold-steeped over 16 hours, pressurized with nitrogen gas to create a cascading, Guinness-like thick head, sweetened gently with real vanilla bean.",
    imageUrl: "/src/assets/images/signature_cold_brew_1781963165542.jpg",
    origin: "Guji Province, Ethiopia & Huila, Colombia",
    roastLevel: "Medium-Dark",
    caffeine: "200mg",
    calories: 80,
    notes: ["cascading dark chocolate", "vanilla reduction", "toasted oak undertone"]
  },
  {
    id: "geisha-pour-over",
    name: "Geisha Honey Pour-Over",
    category: "pour-over",
    price: 6.80,
    description: "Exquisite Geisha variety coffee hand-poured through a ceramic Hario V60 dripper. Yields an incredibly complex, clean, and tea-like extraction.",
    imageUrl: "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=600",
    origin: "Finca El Paraíso, Colombia (Elevation 1,950m)",
    roastLevel: "Light",
    caffeine: "95mg",
    calories: 2,
    notes: ["bergamot essence", "stewed white peach", "wild forest lavender"]
  },
  {
    id: "cardamom-fig",
    name: "Cardamom Fig Latte",
    category: "signature",
    price: 5.80,
    description: "Sensory double shot espresso combined with organic fig preserve reduction, freshly ground green cardamom, and steamed oat milk.",
    imageUrl: "https://images.unsplash.com/photo-1570968915860-54d5c301fc9f?auto=format&fit=crop&q=80&w=600",
    origin: "Finca Las Flores, Colombia (Thermal Shock Process)",
    roastLevel: "Medium",
    caffeine: "125mg",
    calories: 190,
    notes: ["caramelized fig", "floral cardamom seeds", "creamy sweet butter"]
  },
  {
    id: "orange-blossom-tonic",
    name: "Orange Blossom Espresso Tonic",
    category: "signature",
    price: 5.20,
    description: "A sparkling, refreshing beverage featuring custom alkaline tonic water, premium orange blossom essence, ice, and a layered float of washed Ethiopian espresso.",
    imageUrl: "https://images.unsplash.com/photo-1513530534585-c7b1394c6d51?auto=format&fit=crop&q=80&w=600",
    origin: "Yirgacheffe G1, Ethiopia",
    roastLevel: "Light",
    caffeine: "110mg",
    calories: 65,
    notes: ["effervescent tangerine", "botanical juniper", "fresh rosemary garnish"]
  }
];

export const BARISTA_STEPS = [
  "Weighing micro-lot coffee beans to 18.0g precision...",
  "Calibrating flat-burr grinder for optimal extraction surface...",
  "Pre-heating server and rinsing filter to eliminate paper taste...",
  "Infusing coffee bed: blooming for 45 seconds at 93°C...",
  "Conducting spiral-motion pour-over at 1:16 extraction ratio..."
];
