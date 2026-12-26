// Eastern Province launch prices in halalas.
export const birthdayThemes = [
  {
    id: "alice",
    en: "Alice in Wonderland",
    ar: "أليس في بلاد العجائب",
    colors: ["#83C5EB", "#D83646", "#F6A8CF", "#FFFFFF", "#202020"],
    activity: "Mad Hatter's tea party and white rabbit treasure hunt",
  },
  {
    id: "wild",
    en: "The Wild Adventure",
    ar: "مغامرة الأدغال",
    colors: ["#667B42", "#DCC8A9", "#87654C", "#3F6544"],
    activity: "Animal discovery and treasure hunt",
  },
  {
    id: "stars",
    en: "Beyond the Stars",
    ar: "مغامرة الفضاء",
    colors: ["#0E206D", "#C4C9D1", "#83C5EB"],
    activity: "Planet discovery and paper rocket activities",
  },
  {
    id: "garden",
    en: "The Enchanted Garden",
    ar: "الحديقة السحرية",
    colors: ["#DA5DB6", "#A99BD4", "#69963E", "#FFF7E8"],
    activity: "Flower and butterfly crafts",
  },
] as const;
export const birthdayDecorSizes = [
  {
    id: "petit",
    en: "Petit",
    ar: "صغير",
    backdrops: 1,
    description:
      "One backdrop, cake stand, name sign and minimal themed accents",
  },
  {
    id: "signature",
    en: "Signature",
    ar: "متوسط",
    backdrops: 2,
    description: "Two backdrops, display stands and themed props",
  },
  {
    id: "grand",
    en: "Grand",
    ar: "كبير",
    backdrops: 3,
    description: "Extended backdrop, styled tables, props and photo corner",
  },
] as const;
// Production prices must come from admin-managed catalog records per theme and size.

export const themeDetails = {
  alice: {
    ar: "عالم من الخيال، حفلة شاي والبحث عن الأرنب الأبيض",
    en: "A whimsical tea party and white rabbit hunt",
    symbol: "♠",
    bg: "#e5f3f9",
    art: "alice",
  },
  wild: {
    ar: "مغامرة مع الحيوانات والبحث عن الكنز",
    en: "Safari discoveries and a treasure hunt",
    symbol: "✳",
    bg: "#e7eddb",
    art: "wild",
  },
  stars: {
    ar: "رحلة بين الكواكب والنجوم",
    en: "A journey among the planets and stars",
    symbol: "✦",
    bg: "#e6e9fa",
    art: "stars",
  },
  garden: {
    ar: "عالم الزهور والفراشات والأعمال الفنية",
    en: "Flowers, butterflies and creative crafts",
    symbol: "✿",
    bg: "#fbe4f1",
    art: "garden",
  },
} as const;
export const cakeSizes = [
  { id: "own", ar: "سأحضر الكيك", en: "Bring your own cake", servings: 0 },
  {
    id: "petite",
    ar: "صغير · 8–10 حصص",
    en: "Small · 8–10 servings",
    servings: 10,
  },
  {
    id: "classic",
    ar: "متوسط · 15–20 حصة",
    en: "Medium · 15–20 servings",
    servings: 20,
  },
  {
    id: "celebration",
    ar: "كبير · 25–30 حصة",
    en: "Large · 25–30 servings",
    servings: 30,
  },
  {
    id: "grand",
    ar: "فاخر · 40–45 حصة",
    en: "Luxury · 40–45 servings",
    servings: 45,
  },
] as const;
export const cakeStyles = [
  { id: "classic", ar: "تزيين كلاسيكي", en: "Classic finish" },
  { id: "themed", ar: "تفاصيل الثيم", en: "Theme details" },
  { id: "custom", ar: "مجسم خاص", en: "Custom topper" },
] as const;
export const birthdayExtras = [
  {
    id: "meal",
    ar: "وجبة وعصير",
    en: "Kids meal & juice",
    unit: "item",
    category: "food",
  },
  {
    id: "coffee",
    ar: "ضيافة المرافقين",
    en: "Adult refreshments",
    unit: "event",
    category: "food",
  },
  {
    id: "cupcake",
    ar: "كب كيك",
    en: "Cupcake",
    unit: "item",
    category: "food",
  },
  {
    id: "cookie",
    ar: "كوكيز حسب الثيم",
    en: "Themed cookie",
    unit: "item",
    category: "food",
  },
  {
    id: "gift",
    ar: "هدية",
    en: "Party gift",
    unit: "item",
    category: "accessories",
  },
  {
    id: "bag",
    ar: "كيس هدايا مخصص",
    en: "Personalised gift bag",
    unit: "item",
    category: "accessories",
  },
  {
    id: "crown",
    ar: "قبعة أو تاج",
    en: "Party hat or crown",
    unit: "item",
    category: "accessories",
  },
  {
    id: "tableware",
    ar: "طقم أدوات المائدة",
    en: "Themed tableware",
    unit: "item",
    category: "accessories",
  },
  {
    id: "invite",
    ar: "دعوة إلكترونية",
    en: "Digital invitation",
    unit: "event",
    category: "accessories",
  },
  {
    id: "bubble",
    ar: "عرض الفقاعات",
    en: "Bubble show",
    unit: "event",
    category: "activities",
  },
  {
    id: "face",
    ar: "رسم على الوجه",
    en: "Face painting",
    unit: "event",
    category: "activities",
  },
  {
    id: "art",
    ar: "ورشة إبداعية إضافية",
    en: "Extra creative workshop",
    unit: "item",
    category: "activities",
  },
  {
    id: "photo",
    ar: "تصوير فوتوغرافي",
    en: "Photography",
    unit: "event",
    category: "activities",
  },
  {
    id: "video",
    ar: "تصوير ومونتاج فيديو",
    en: "Video & editing",
    unit: "event",
    category: "activities",
  },
  {
    id: "character",
    ar: "شخصية ترفيهية",
    en: "Party character",
    unit: "event",
    category: "activities",
  },
  {
    id: "time",
    ar: "نصف ساعة إضافية",
    en: "Extra 30 minutes",
    unit: "event",
    category: "activities",
  },
] as const;
export type ThemeId = (typeof birthdayThemes)[number]["id"];
export type DecorId = (typeof birthdayDecorSizes)[number]["id"] | "none";
export type CakeId = (typeof cakeSizes)[number]["id"];
export type StyleId = (typeof cakeStyles)[number]["id"];
export type ExtraId = (typeof birthdayExtras)[number]["id"];
export type PriceCatalog = {
  base: number;
  weekend: number;
  depositPercent: number;
  decor: Record<ThemeId, Record<DecorId, number>>;
  cake: Record<CakeId, number>;
  style: Record<StyleId, number>;
  extras: Record<ExtraId, number>;
  maxKids: number;
  minKids: number;
};
export const previewPrices: PriceCatalog = {
  base: 6500,
  weekend: 7500,
  depositPercent: 30,
  minKids: 15,
  maxKids: 40,
  decor: {
    alice: { none: 0, petit: 35000, signature: 65000, grand: 110000 },
    wild: { none: 0, petit: 35000, signature: 65000, grand: 110000 },
    stars: { none: 0, petit: 35000, signature: 65000, grand: 110000 },
    garden: { none: 0, petit: 35000, signature: 65000, grand: 110000 },
  },
  cake: {
    own: 0,
    petite: 18000,
    classic: 28000,
    celebration: 42000,
    grand: 58000,
  },
  style: { classic: 0, themed: 6000, custom: 12000 },
  extras: {
    meal: 2000,
    coffee: 30000,
    cupcake: 1500,
    cookie: 1200,
    gift: 2500,
    bag: 1200,
    crown: 1500,
    tableware: 1800,
    invite: 5000,
    bubble: 25000,
    face: 15000,
    art: 2500,
    photo: 25000,
    video: 35000,
    character: 35000,
    time: 25000,
  },
};
export type PartySelection = {
  date: string;
  kids: number;
  theme: ThemeId;
  decor: DecorId;
  cake: CakeId;
  style: StyleId;
  quantities: Partial<Record<ExtraId, number>>;
};
export const partySlots = [
  "10:00–12:00",
  "14:00–16:00",
  "18:00–20:00",
] as const;
export const flavors = {
  vanilla: { ar: "فانيلا", en: "Vanilla" },
  chocolate: { ar: "شوكولاتة", en: "Chocolate" },
  strawberry: { ar: "فراولة", en: "Strawberry" },
};
const saudiDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Riyadh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
export const todayInSaudi = (now = new Date()) => {
  const parts = saudiDate.formatToParts(now);
  return ["year", "month", "day"]
    .map(key =>
      parts
        .find(p => p.type === key)!
        .value.padStart(key === "year" ? 4 : 2, "0")
    )
    .join("-");
};

// Date inputs are Saudi calendar days. Use local noon so the host zone cannot shift the weekday.
function isWeekend(day: string) {
  if (!day) return false; // Starting estimate until a date is chosen.
  const noon = new Date(day + "T12:00:00+03:00");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
    !Number.isFinite(noon.getTime()) ||
    todayInSaudi(noon) !== day
  )
    throw new Error("Invalid party date");
  return [5, 6].includes(noon.getUTCDay());
}
export function calculateParty(
  s: PartySelection,
  p: PriceCatalog = previewPrices
) {
  if (!Number.isInteger(s.kids) || s.kids < p.minKids || s.kids > p.maxKids)
    throw new Error("Invalid guest count");
  if (
    !birthdayThemes.some(t => t.id === s.theme) ||
    !["none", ...birthdayDecorSizes.map(x => x.id)].includes(s.decor) ||
    !cakeSizes.some(x => x.id === s.cake) ||
    !cakeStyles.some(x => x.id === s.style)
  )
    throw new Error("Invalid selection");
  const lines = birthdayExtras
    .map(x => {
      const quantity = s.quantities[x.id] ?? 0;
      if (
        !Number.isInteger(quantity) ||
        quantity < 0 ||
        quantity > (x.unit === "event" ? 1 : x.id === "meal" ? s.kids : 100)
      )
        throw new Error("Invalid quantity");
      return { id: x.id, quantity, total: quantity * p.extras[x.id] };
    })
    .filter(x => x.quantity > 0);
  if (
    Object.keys(s.quantities).some(id => !birthdayExtras.some(x => x.id === id))
  )
    throw new Error("Invalid extra");
  const weekend = isWeekend(s.date),
    rate = weekend ? p.weekend : p.base;
  const base = s.kids * rate,
    decoration = p.decor[s.theme][s.decor],
    cake = p.cake[s.cake] + (s.cake === "own" ? 0 : p.style[s.style]),
    additional = lines.reduce((sum, x) => sum + x.total, 0);
  const total = base + decoration + cake + additional,
    deposit = Math.round((total * p.depositPercent) / 100);
  return {
    rate,
    weekend,
    base,
    decoration,
    cake,
    additional,
    total,
    deposit,
    balance: total - deposit,
    lines,
  };
}

export function slotHasStarted(date: string, slot: string, now = Date.now()) {
  return Date.parse(date + "T" + slot.slice(0, 5) + ":00+03:00") <= now;
}

export function partyDescription(
  s: PartySelection & { flavor: string },
  quote: ReturnType<typeof calculateParty>
) {
  const cake = cakeSizes.find(c => c.id === s.cake)!.ar;
  return [
    birthdayThemes.find(t => t.id === s.theme)!.ar,
    s.kids + " طفلًا",
    birthdayDecorSizes.find(d => d.id === s.decor)?.en ?? "بدون ديكور",
    s.cake === "own"
      ? cake
      : [
          cake,
          cakeStyles.find(c => c.id === s.style)!.ar,
          flavors[s.flavor as keyof typeof flavors].ar,
        ].join(" / "),
    ...quote.lines.map(
      l => birthdayExtras.find(e => e.id === l.id)!.ar + " × " + l.quantity
    ),
  ].join(" · ");
}
