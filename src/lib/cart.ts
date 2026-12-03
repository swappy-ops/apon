import { catalogue, type Product } from "../../shared/catalogue";

export interface CartLine {
  id: string;
  qty: number;
}

export const CART_STORAGE_KEY = "cott.cart.v1";

export function normalizeCart(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];

  const validIds = new Set(catalogue.map((product) => product.id));
  const quantities = new Map<string, number>();

  for (const entry of value) {
    if (
      typeof entry !== "object" ||
      entry === null ||
      !("id" in entry) ||
      !("qty" in entry)
    ) {
      continue;
    }

    const { id, qty } = entry as { id: unknown; qty: unknown };
    if (typeof id !== "string" || !validIds.has(id) || !Number.isInteger(qty)) continue;
    quantities.set(id, Math.min(5, Math.max(1, (quantities.get(id) ?? 0) + Number(qty))));
  }

  return Array.from(quantities, ([id, qty]) => ({ id, qty }));
}

export function readCart(): CartLine[] {
  try {
    if (typeof localStorage === "undefined") return [];
    const value: unknown = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? "[]");
    return normalizeCart(value);
  } catch {
    return [];
  }
}

export function writeCart(cart: CartLine[]): void {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(normalizeCart(cart)));
    }
  } catch {
    // Keep the in-memory cart usable if storage is blocked or full.
  }
}

export function cartFingerprint(cart: CartLine[]): string {
  return normalizeCart(cart)
    .sort((a, b) => a.id.localeCompare(b.id))
    .map(({ id, qty }) => `${id}:${qty}`)
    .join("|");
}

export function getCartProducts(cart: CartLine[]): Array<CartLine & { product: Product }> {
  return normalizeCart(cart).flatMap((line) => {
    const product = catalogue.find((item) => item.id === line.id);
    return product ? [{ ...line, product }] : [];
  });
}
