// Shared recipe data: used by the recipe reel and the cart's protein maths.
export type Ing = [src: string, label: string, protein: number];
export type Recipe = {
  name: string; handle: string; flavour: string; pouch: string; tint: string; deep: string;
  line: string; ings: Ing[]; dish: string;
};

const T = { pouch: "/v3/tandoori-hero.webp", tint: "#F3DED4", deep: "#8E1F16" };
const P = { pouch: "/v3/peri-hero.webp", tint: "#F8E3D3", deep: "#B23E10" };
const C = { pouch: "/v3/cheese-hero.webp", tint: "#F9EFCC", deep: "#8A5E00" };
export const MIX_SERVING_PROTEIN = 9; // 9g protein per 25g standee pouch

// Protein figures are approximate, per serving, from standard nutrition values.
export const RECIPES: Recipe[] = [
  { name: "Tandoori Egg Bhurji", handle: "tandoori", flavour: "Tandoori", ...T, line: "Stir a serving in just before the eggs set.", ings: [["r-egg", "2 eggs", 12], ["g-onion", "½ red onion", 1], ["r-greenchilli", "Green chilli", 0], ["r-tomato", "1 tomato", 1]], dish: "/v3/d-bhurji.webp" },
  { name: "Peri Peri Fries", handle: "peri-peri", flavour: "Peri Peri", ...P, line: "Toss hot fries in a bowl with a serving. Shake. Done.", ings: [["g-potatoes", "150g potatoes", 3], ["r-garlic", "Garlic", 0], ["r-redchilli", "Dried chillies", 0], ["r-lemon", "Lemon", 0]], dish: "/v3/d-fries.webp" },
  { name: "Cheesy Masala Maggi", handle: "cheese", flavour: "Cheese", ...C, line: "Add it with the tastemaker. Nobody asks why it's better.", ings: [["g-noodles", "1 pack noodles", 6], ["g-cheese", "20g cheddar", 5], ["r-cherrytomato", "Cherry tomatoes", 1], ["r-greenchilli", "Green chilli", 0]], dish: "/v3/d-maggi.webp" },
  { name: "Peri Peri Greek Yogurt Dip", handle: "peri-peri", flavour: "Peri Peri", ...P, line: "Stir a serving into thick Greek yogurt. Serve with anything crunchy.", ings: [["g-curd", "150g Greek yogurt", 15], ["r-cucumber", "Cucumber", 1], ["g-mint", "Mint", 0], ["r-garlic", "Garlic", 0]], dish: "/v3/d-dip.webp" },
  { name: "Tandoori Paneer Tikka", handle: "tandoori", flavour: "Tandoori", ...T, line: "Into the marinade with the yogurt, then onto the grill.", ings: [["g-paneer", "100g paneer", 18], ["r-peppers", "Bell peppers", 1], ["g-onion", "Red onion", 1], ["r-lemon", "Lemon", 0]], dish: "/v3/d-paneer.webp" },
  { name: "Cheesy Avocado Toast", handle: "cheese", flavour: "Cheese", ...C, line: "Dust it over the avocado while the toast is hot.", ings: [["r-bread", "2 slices sourdough", 8], ["r-avocado", "½ avocado", 2], ["g-cheese", "15g cheddar", 4], ["r-cherrytomato", "Cherry tomatoes", 0]], dish: "/v3/d-toast.webp" },
  { name: "Tandoori Dal Tadka", handle: "tandoori", flavour: "Tandoori", ...T, line: "Into the tadka with the garlic. Same dal, stronger.", ings: [["r-lentils", "50g red lentils", 12], ["r-garlic", "Garlic", 0], ["r-tomato", "Tomato", 1], ["r-greenchilli", "Green chilli", 0]], dish: "/v3/d-dal.webp" },
];
export const before = (r: Recipe) => r.ings.reduce((a, [, , g]) => a + g, 0);

export const withMix = (r: Recipe) => before(r) + MIX_SERVING_PROTEIN;
/** The first recipe for a flavour, used as its showcase dish. */
export const signatureRecipe = (handle: string) => RECIPES.find((r) => r.handle === handle);
