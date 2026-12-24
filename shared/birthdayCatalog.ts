// Proposed launch catalog. Preview only; supplier quotes and capacity require approval.
export const birthdayThemes = [
 { id: "alice", en: "Alice in Wonderland", ar: "أليس في بلاد العجائب", colors: ["#83C5EB","#D83646","#F6A8CF","#FFFFFF","#202020"], activity: "Mad Hatter's tea party and white rabbit treasure hunt" },
 { id: "wild", en: "The Wild Adventure", ar: "مغامرة الأدغال", colors: ["#667B42","#DCC8A9","#87654C","#3F6544"], activity: "Animal discovery and treasure hunt" },
 { id: "stars", en: "Beyond the Stars", ar: "مغامرة الفضاء", colors: ["#0E206D","#C4C9D1","#83C5EB"], activity: "Planet discovery and paper rocket activities" },
 { id: "garden", en: "The Enchanted Garden", ar: "الحديقة السحرية", colors: ["#DA5DB6","#A99BD4","#69963E","#FFF7E8"], activity: "Flower and butterfly crafts" },
] as const;
export const birthdayDecorSizes = [
 { id: "petit", en: "Petit", ar: "صغير", backdrops: 1, description: "One backdrop, cake stand, name sign and minimal themed accents" },
 { id: "signature", en: "Signature", ar: "متوسط", backdrops: 2, description: "Two backdrops, display stands and themed props" },
 { id: "grand", en: "Grand", ar: "كبير", backdrops: 3, description: "Extended backdrop, styled tables, props and photo corner" },
] as const;
// Production prices must come from admin-managed catalog records per theme and size.
