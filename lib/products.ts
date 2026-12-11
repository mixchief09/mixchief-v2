import { shopifyFetch } from "./shopify";

// Data layer. Everything in the UI reads products through these functions.
export type Photo = { src: string; pos: string; alt: string };
export type Product = {
  handle: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  compareAtPrice: number | null; // set when Shopify has a higher compare-at price, for the strikethrough
  pouchCount: number; // standee pouches (25g, 9g protein each) in this box
  variantId: string; // Shopify variant GID, needed to add to cart
  photo: Photo; // main card / cart photo
  gallery: Photo[];
  color: string; // flavour colour
  ink: string; // text colour on the flavour colour
  heat: number; // 1-5, 0 = not applicable (mixed box)
  spice: string[]; // shades of the flavour colour, for the add-to-cart spice trail
  tryOn: string[]; // empty = hide the "Sneak it into" section
};

export const POUCH_WEIGHT_G = 25;
export const POUCH_PROTEIN_G = 9;

const trio: Photo = { src: "/photos/trio-kitchen.webp", pos: "50% 50%", alt: "Three MixChief pouches on a kitchen counter" };
const set: Photo = { src: "/photos/hero-red-set.webp", pos: "50% 55%", alt: "MixChief pouches styled with paneer tikka, Maggi, dal and chillies" };

// Flavour styling/copy that isn't modeled in Shopify — keyed by product handle.
type FlavourMeta = Omit<Product, "handle" | "name" | "description" | "price" | "compareAtPrice" | "variantId">;

const FLAVOURS: Record<string, FlavourMeta> = {
  tandoori: {
    tagline: "Smoky tikka heat. Zero shakers.",
    pouchCount: 5,
    photo: { src: "/photos/tandoori-red.webp", pos: "50% 58%", alt: "MixChief Tandoori pouch with a pile of tandoori powder" },
    gallery: [
      { src: "/photos/tandoori-red.webp", pos: "50% 58%", alt: "MixChief Tandoori pouch with a pile of tandoori powder" },
      { src: "/photos/tandoori-kitchen.webp", pos: "50% 50%", alt: "MixChief Tandoori pouch on a kitchen counter" },
      set, trio,
    ],
    color: "#A3231A", ink: "#F6EDE0", heat: 3, spice: ["#A3231A", "#C23A22", "#7E1A12", "#D4562E", "#5C130D"], tryOn: ["Paneer tikka", "Egg bhurji", "Roti rolls", "Curd dip"],
  },
  "peri-peri": {
    tagline: "The loudest prank in the pouch.",
    pouchCount: 5,
    photo: { src: "/photos/peri-peri-orange.webp", pos: "50% 58%", alt: "MixChief Peri Peri pouch with a pile of peri peri powder" },
    gallery: [
      { src: "/photos/peri-peri-orange.webp", pos: "50% 58%", alt: "MixChief Peri Peri pouch with a pile of peri peri powder" },
      { src: "/photos/trio-kitchen.webp", pos: "51% 50%", alt: "MixChief Peri Peri pouch on a kitchen counter" }, set,
    ],
    color: "#D4501A", ink: "#F6EDE0", heat: 5, spice: ["#D4501A", "#E8702A", "#B53C12", "#F08A3C", "#8E2F0F"], tryOn: ["Instant noodles", "Fries", "Popcorn", "Sandwiches"],
  },
  cheese: {
    tagline: "Cheesy. Sneaky. Strong.",
    pouchCount: 5,
    photo: { src: "/photos/cheese-yellow.webp", pos: "50% 58%", alt: "MixChief Cheese pouch with a pile of cheese powder" },
    gallery: [
      { src: "/photos/cheese-yellow.webp", pos: "50% 58%", alt: "MixChief Cheese pouch with a pile of cheese powder" },
      { src: "/photos/trio-kitchen.webp", pos: "100% 50%", alt: "MixChief Cheese pouch on a kitchen counter" }, set,
    ],
    color: "#F2B63A", ink: "#1B0F0B", heat: 2, spice: ["#F2B63A", "#F8CE63", "#E0A024", "#FFE08A", "#CC8E1C"], tryOn: ["Pasta", "Maggi", "Makhana", "Scrambled eggs"],
  },
  "assorted-3": {
    tagline: "One of every flavour.",
    pouchCount: 3,
    photo: set,
    gallery: [set, trio],
    color: "#1B0F0B", ink: "#F6EDE0", heat: 0,
    spice: ["#A3231A", "#D4501A", "#F2B63A", "#7E1A12", "#8E2F0F"],
    tryOn: [],
  },
  "assorted-6": {
    tagline: "Two of every flavour. Best value.",
    pouchCount: 6,
    photo: set,
    gallery: [set, trio],
    color: "#1B0F0B", ink: "#F6EDE0", heat: 0,
    spice: ["#A3231A", "#D4501A", "#F2B63A", "#7E1A12", "#8E2F0F"],
    tryOn: [],
  },
};

const FALLBACK_META: FlavourMeta = {
  tagline: "", pouchCount: 5, photo: { src: "/photos/trio-kitchen.webp", pos: "50% 50%", alt: "MixChief pouch" },
  gallery: [trio], color: "#A3231A", ink: "#F6EDE0", heat: 3, spice: ["#A3231A", "#C23A22", "#7E1A12"], tryOn: [],
};

type ShopifyProduct = {
  handle: string;
  title: string;
  description: string;
  priceRange: { minVariantPrice: { amount: string } };
  variants: { nodes: { id: string; compareAtPrice: { amount: string } | null }[] };
};

const PRODUCT_FIELDS = `
  handle
  title
  description
  priceRange { minVariantPrice { amount } }
  variants(first: 1) { nodes { id compareAtPrice { amount } } }
`;

const PRODUCTS_QUERY = `#graphql
  query Products {
    products(first: 20) { nodes { ${PRODUCT_FIELDS} } }
  }
`;

const PRODUCT_QUERY = `#graphql
  query Product($handle: String!) {
    productByHandle(handle: $handle) { ${PRODUCT_FIELDS} }
  }
`;

function toProduct(n: ShopifyProduct): Product {
  const meta = FLAVOURS[n.handle] ?? FALLBACK_META;
  const variant = n.variants.nodes[0];
  const compareAt = variant?.compareAtPrice ? Math.round(Number(variant.compareAtPrice.amount)) : null;
  const price = Math.round(Number(n.priceRange.minVariantPrice.amount));
  return {
    handle: n.handle,
    name: n.title,
    description: n.description,
    price,
    compareAtPrice: compareAt && compareAt > price ? compareAt : null,
    variantId: variant?.id ?? "",
    ...meta,
  };
}

export async function getProducts(): Promise<Product[]> {
  const data = await shopifyFetch<{ products: { nodes: ShopifyProduct[] } }>(PRODUCTS_QUERY);
  return data.products.nodes.map(toProduct);
}

export async function getProduct(handle: string): Promise<Product | undefined> {
  const data = await shopifyFetch<{ productByHandle: ShopifyProduct | null }>(PRODUCT_QUERY, { handle });
  return data.productByHandle ? toProduct(data.productByHandle) : undefined;
}

/** Total grams of protein in one box (pouchCount standee pouches × 9g each). */
export const totalProtein = (p: Pick<Product, "pouchCount">) => p.pouchCount * POUCH_PROTEIN_G;
export const formatPrice = (n: number) => `₹${n}`;
export const photos = { trio, set };
