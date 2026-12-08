"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { shopifyFetch } from "./shopify";

export type CartLine = { handle: string; variantId: string; name: string; price: number; image: string; pos: string; protein: number; qty: number };
type Ctx = {
  lines: CartLine[]; open: boolean; setOpen: (o: boolean) => void;
  add: (l: Omit<CartLine, "qty">, open?: boolean) => void; setQty: (handle: string, qty: number) => void;
  count: number; total: number; protein: number; checkoutUrl: string | null;
};
const CartCtx = createContext<Ctx | null>(null);

const CART_ID_KEY = "mixchief-cart-id";

type CartPayload = { id: string; checkoutUrl: string; lines: { nodes: { id: string; merchandise: { id: string } }[] } };

const CART_FIELDS = `id checkoutUrl lines(first: 50) { nodes { id merchandise { ... on ProductVariant { id } } } }`;

const CART_CREATE = `#graphql
  mutation CartCreate($lines: [CartLineInput!]) {
    cartCreate(input: { lines: $lines }) { cart { ${CART_FIELDS} } userErrors { message } }
  }
`;
const CART_LINES_ADD = `#graphql
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ${CART_FIELDS} } userErrors { message } }
  }
`;
const CART_LINES_UPDATE = `#graphql
  mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ${CART_FIELDS} } userErrors { message } }
  }
`;
const CART_LINES_REMOVE = `#graphql
  mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ${CART_FIELDS} } userErrors { message } }
  }
`;

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const cartId = useRef<string | null>(null);
  const lineIds = useRef<Record<string, string>>({}); // variantId -> Shopify cart line id

  useEffect(() => {
    try {
      const s = localStorage.getItem("mixchief-cart");
      if (s) setLines(JSON.parse(s));
      cartId.current = localStorage.getItem(CART_ID_KEY);
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem("mixchief-cart", JSON.stringify(lines)); } catch {}
  }, [lines, ready]);

  const syncCart = (cart: CartPayload) => {
    cartId.current = cart.id;
    try { localStorage.setItem(CART_ID_KEY, cart.id); } catch {}
    setCheckoutUrl(cart.checkoutUrl);
    lineIds.current = Object.fromEntries(cart.lines.nodes.map((n) => [n.merchandise.id, n.id]));
  };

  const add: Ctx["add"] = (l, open = true) => {
    setLines((cur) => cur.some((x) => x.handle === l.handle)
      ? cur.map((x) => (x.handle === l.handle ? { ...x, qty: x.qty + 1 } : x))
      : [...cur, { ...l, qty: 1 }]);
    if (open) setOpen(true);

    (async () => {
      try {
        if (!cartId.current) {
          const data = await shopifyFetch<{ cartCreate: { cart: CartPayload } }>(CART_CREATE, {
            lines: [{ merchandiseId: l.variantId, quantity: 1 }],
          });
          syncCart(data.cartCreate.cart);
          return;
        }
        const existingLineId = lineIds.current[l.variantId];
        if (existingLineId) {
          const current = lines.find((x) => x.handle === l.handle)?.qty ?? 0;
          const data = await shopifyFetch<{ cartLinesUpdate: { cart: CartPayload } }>(CART_LINES_UPDATE, {
            cartId: cartId.current, lines: [{ id: existingLineId, quantity: current + 1 }],
          });
          syncCart(data.cartLinesUpdate.cart);
        } else {
          const data = await shopifyFetch<{ cartLinesAdd: { cart: CartPayload } }>(CART_LINES_ADD, {
            cartId: cartId.current, lines: [{ merchandiseId: l.variantId, quantity: 1 }],
          });
          syncCart(data.cartLinesAdd.cart);
        }
      } catch (e) { console.error("Shopify cart sync failed", e); }
    })();
  };

  const setQty: Ctx["setQty"] = (handle, qty) => {
    const line = lines.find((x) => x.handle === handle);
    setLines((cur) => cur.map((x) => (x.handle === handle ? { ...x, qty } : x)).filter((x) => x.qty > 0));
    if (!line || !cartId.current) return;
    const existingLineId = lineIds.current[line.variantId];
    if (!existingLineId) return;

    (async () => {
      try {
        if (qty <= 0) {
          const data = await shopifyFetch<{ cartLinesRemove: { cart: CartPayload } }>(CART_LINES_REMOVE, {
            cartId: cartId.current, lineIds: [existingLineId],
          });
          syncCart(data.cartLinesRemove.cart);
        } else {
          const data = await shopifyFetch<{ cartLinesUpdate: { cart: CartPayload } }>(CART_LINES_UPDATE, {
            cartId: cartId.current, lines: [{ id: existingLineId, quantity: qty }],
          });
          syncCart(data.cartLinesUpdate.cart);
        }
      } catch (e) { console.error("Shopify cart sync failed", e); }
    })();
  };

  const count = lines.reduce((a, l) => a + l.qty, 0);
  const total = lines.reduce((a, l) => a + l.qty * l.price, 0);
  const protein = lines.reduce((a, l) => a + l.qty * (l.protein ?? 40), 0);
  return (
    <CartCtx.Provider value={{ lines, open, setOpen, add, setQty, count, total, protein, checkoutUrl }}>
      {children}
    </CartCtx.Provider>
  );
}
export const useCart = () => { const c = useContext(CartCtx); if (!c) throw new Error("CartProvider missing"); return c; };
