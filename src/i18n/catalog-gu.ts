const CATALOG_GU_MAP: Record<string, string> = {
  // Categories
  grain: "અનાજ",
  grains: "અનાજ",
  seed: "બિયારણ",
  seeds: "બિયારણ",
  pulse: "કઠોળ",
  pulses: "કઠોળ",
  fertilizer: "ખાતર",
  fertilizers: "ખાતર",
  pesticide: "જંતુનાશક",
  pesticides: "જંતુનાશક",
  other: "અન્ય",

  // Subcategories
  rice: "ચોખા",
  wheat: "ઘઉં",
  oilseeds: "તેલીબિયાં",
  groundnut: "મગફળી",
  "wheat seeds": "ઘઉંનું બિયારણ",
  soybean: "સોયાબીન",
  organic: "સજીવ (ઓર્ગેનિક)",
  combos: "કોમ્બો પેક",

  // Seeded Products
  "premium basmati rice": "પ્રીમિયમ બાસમતી ચોખા",
  "wheat grains": "ઘઉંના દાણા",
  "yellow mustard seeds": "પીળી રાઈના બીજ",
  "black sesame seeds": "કાળા તલના બીજ",
  "hybrid groundnut seeds": "હાઇબ્રિડ મગફળીના બીજ",
  "premium wheat seeds": "પ્રીમિયમ ઘઉંનું બિયારણ",
  "organic fertilizer": "સજીવ ખાતર",
  "crop care combo": "પાક સંભાળ કોમ્બો",

  // Seeded Descriptions
  "long-grain basmati rice, aromatic and perfect for special occasions.":
    "લાંબા દાણાના સુગંધિત બાસમતી ચોખા, ખાસ પ્રસંગો માટે ઉત્તમ.",
  "high-quality wheat grains suitable for chapati and baking.":
    "રોટલી અને બેકિંગ માટે ઉત્તમ ગુણવત્તાના ઘઉંના દાણા.",
  "pure yellow mustard seeds, ideal for pickles and tempering.":
    "અથાણાં અને વઘાર માટે શુદ્ધ પીળી રાઈના બીજ.",
  "high-quality black sesame seeds rich in flavor and nutrition.":
    "સ્વાદ અને પોષણથી ભરપૂર ઉત્તમ ગુણવત્તાના કાળા તલ.",
  "fresh hybrid groundnut seeds for a strong harvest.":
    "મજબૂત પાક માટે તાજા હાઇબ્રિડ મગફળીના બીજ.",
  "quality wheat seeds for farmers.":
    "ખેડૂતો માટે ઉત્તમ ગુણવત્તાનું ઘઉંનું બિયારણ.",
  "protein-rich soybeans for all your healthy meal needs.":
    "તમારી આરોગ્યપ્રદ જરૂરિયાતો માટે પ્રોટીનયુક્ત સોયાબીન.",
  "organic fertilizer for healthy soil.":
    "સ્વસ્થ જમીન અને સારા ઉત્પાદન માટે સજીવ ખાતર.",
  "crop care combo for your farming needs.":
    "તમારી ખેતીની જરૂરિયાતો માટે સંપૂર્ણ પાક સંભાળ કોમ્બો.",

  // Units
  "50kg bag": "50 કિગ્રા થેલી",
  "40kg bag": "40 કિગ્રા થેલી",
  "25kg bag": "25 કિગ્રા થેલી",
  "10kg bag": "10 કિગ્રા થેલી",
  "5kg bag": "5 કિગ્રા થેલી",
  kg: "કિગ્રા",
  bag: "થેલી",
  pack: "પેક",
  kit: "કિટ",
  liter: "લિટર",
  litre: "લિટર",
  ml: "મિલી",
  gm: "ગ્રામ",
  gram: "ગ્રામ",
  grams: "ગ્રામ",
  bottle: "બોટલ",
  pouch: "પાઉચ",

  // Common Indian States & Store Locations
  gujarat: "ગુજરાત",
  maharashtra: "મહારાષ્ટ્ર",
  rajasthan: "રાજસ્થાન",
  "madhya pradesh": "મધ્ય પ્રદેશ",
  punjab: "પંજાબ",
  haryana: "હરિયાણા",
  "uttar pradesh": "ઉત્તર પ્રદેશ",
  karnataka: "કર્ણાટક",
  dhargani: "ધારગણી",
  amreli: "અમરેલી",
  dhari: "ધારી",
}

const translateUnitTokens = (unit: string): string => {
  const trimmed = unit.trim()
  const lower = trimmed.toLowerCase()
  if (CATALOG_GU_MAP[lower]) return CATALOG_GU_MAP[lower]

  return trimmed
    .replace(/\bkg\b/gi, "કિગ્રા")
    .replace(/\bbags?\b/gi, "થેલી")
    .replace(/\bpacks?\b/gi, "પેક")
    .replace(/\bkits?\b/gi, "કિટ")
    .replace(/\bliters?\b|\blitres?\b/gi, "લિટર")
    .replace(/\bml\b/gi, "મિલી")
    .replace(/\bgrams?\b|\bgm\b/gi, "ગ્રામ")
}

export function pickLocalizedText(
  englishText: string | null | undefined,
  gujaratiText: string | null | undefined,
  lang: string
): string {
  const en = (englishText ?? "").trim()
  const gu = (gujaratiText ?? "").trim()

  if (lang === "gu") {
    if (gu) return gu
    const mapped = CATALOG_GU_MAP[en.toLowerCase()]
    if (mapped) return mapped
  }

  return en
}

export function pickLocalizedUnit(
  englishUnit: string | null | undefined,
  gujaratiUnit: string | null | undefined,
  lang: string
): string {
  const en = (englishUnit ?? "").trim()
  const gu = (gujaratiUnit ?? "").trim()

  if (lang === "gu") {
    if (gu) return gu
    if (en) return translateUnitTokens(en)
  }

  return en
}
