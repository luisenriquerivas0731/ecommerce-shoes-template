export type CartItem = {
  variantId: string;
  productSlug: string;
  productName: string;
  size: number;
  color: string;
  unitPriceCents: number; // snapshot for UI; server will re-validate
  quantity: number;
  imageUrl?: string;
};

const KEY = 'tb_cart_v1';

export function readCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as CartItem[];
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]) {
  window.localStorage.setItem(KEY, JSON.stringify(items));
  // notify other components
  window.dispatchEvent(new Event('tb_cart_updated'));
}

export function addToCart(newItem: CartItem) {
  const items = readCart();
  const existing = items.find((i) => i.variantId === newItem.variantId);
  if (existing) {
    existing.quantity += newItem.quantity;
    writeCart([...items]);
    return;
  }
  writeCart([...items, newItem]);
}

export function removeFromCart(variantId: string) {
  const items = readCart().filter((i) => i.variantId !== variantId);
  writeCart(items);
}

export function updateQty(variantId: string, quantity: number) {
  const items = readCart().map((i) =>
    i.variantId === variantId ? { ...i, quantity: Math.max(1, quantity) } : i,
  );
  writeCart(items);
}

export function clearCart() {
  writeCart([]);
}

export function cartCount(items: CartItem[]) {
  return items.reduce((acc, i) => acc + i.quantity, 0);
}

export function cartSubtotalCents(items: CartItem[]) {
  return items.reduce((acc, i) => acc + i.unitPriceCents * i.quantity, 0);
}
