import { shopifyFetch } from "./shopify";

// Data layer. Everything in the UI reads products through these functions.
export type Photo = { src: string; pos: string; alt: string };
export type Product = {
  handle: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  weight: string;
  grams: number; // net weight of one pouch; protein per pouch = grams * 0.8 (8g per 10g serving)
  variantId: string; // Shopify variant GID, needed to add to cart
  photo: Photo; // main card / cart photo
  gallery: Photo[];
  color: string; // flavour colour
  ink: string; // text colour on the flavour colour
  heat: number; // 1-5
  spice: string[]; // shades of the flavour colour, for the add-to-cart spice trail
  tryOn: string[];
};

const trio: Photo = { src: "/photos/trio-kitchen.webp", pos: "50% 50%", alt: "Three MixChief pouches on a kitchen counter" };
const set: Photo = { src: "/photos/hero-red-set.webp", pos: "50% 55%", alt: "MixChief pouches styled with paneer tikka, Maggi, dal and chillies" };

// Flavour styling/copy that isn't modeled in Shopify — keyed by product handle.
type FlavourMeta = Omit<Product, "handle" | "name" | "description" | "price" | "weight" | "grams" | "variantId">;

const FLAVOURS: Record<string, FlavourMeta> = {
  tandoori: {
    tagline: "Smoky tikka heat. Zero shakers.",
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
    photo: { src: "/photos/peri-peri-orange.webp", pos: "50% 58%", alt: "MixChief Peri Peri pouch with a pile of peri peri powder" },
    gallery: [
      { src: "/photos/peri-peri-orange.webp", pos: "50% 58%", alt: "MixChief Peri Peri pouch with a pile of peri peri powder" },
      { src: "/photos/trio-kitchen.webp", pos: "51% 50%", alt: "MixChief Peri Peri pouch on a kitchen counter" }, set,
    ],
    color: "#D4501A", ink: "#F6EDE0", heat: 5, spice: ["#D4501A", "#E8702A", "#B53C12", "#F08A3C", "#8E2F0F"], tryOn: ["Instant noodles", "Fries", "Popcorn", "Sandwiches"],
  },
  cheese: {
    tagline: "Cheesy. Sneaky. Strong.",
    photo: { src: "/photos/cheese-yellow.webp", pos: "50% 58%", alt: "MixChief Cheese pouch with a pile of cheese powder" },
    gallery: [
      { src: "/photos/cheese-yellow.webp", pos: "50% 58%", alt: "MixChief Cheese pouch with a pile of cheese powder" },
      { src: "/photos/trio-kitchen.webp", pos: "100% 50%", alt: "MixChief Cheese pouch on a kitchen counter" }, set,
    ],
    color: "#F2B63A", ink: "#1B0F0B", heat: 2, spice: ["#F2B63A", "#F8CE63", "#E0A024", "#FFE08A", "#CC8E1C"], tryOn: ["Pasta", "Maggi", "Makhana", "Scrambled eggs"],
  },
};

const FALLBACK_META: FlavourMeta = {
  tagline: "", photo: { src: "/photos/trio-kitchen.webp", pos: "50% 50%", alt: "MixChief pouch" },
  gallery: [trio], color: "#A3231A", ink: "#F6EDE0", heat: 3, spice: ["#A3231A", "#C23A22", "#7E1A12"], tryOn: [],
};

type ShopifyProduct = {
  handle: string;
  title: string;
  description: string;
  priceRange: { minVariantPrice: { amount: string } };
  variants: { nodes: { id: string; title: string }[] };
};

const PRODUCT_FIELDS = `
  handle
  title
  description
  priceRange { minVariantPrice { amount } }
  variants(first: 1) { nodes { id title } }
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
  const weight = variant && variant.title !== "Default Title" ? variant.title : "200g";
  const grams = parseInt(weight, 10) || 200;
  return {
    handle: n.handle,
    name: n.title,
    description: n.description,
    price: Math.round(Number(n.priceRange.minVariantPrice.amount)),
    weight, grams,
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

/** Grams of protein in one pouch (8g per 10g serving). */
export const proteinPerPouch = (p: Pick<Product, "grams">) => Math.round(p.grams * 0.8);
export const formatPrice = (n: number) => `₹${n}`;
export const photos = { trio, set };
