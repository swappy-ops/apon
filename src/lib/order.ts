import { cartFingerprint, getCartProducts, type CartLine } from "./cart";
import { formatRupees, subtotalPaise } from "./money";
import { normalizeMobile, type CheckoutDetails } from "./validate";
import type { CreatedOrder } from "./api";

export interface CustomerDetails {
  name: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  pin: string;
}

export interface OrderDraft {
  reference: string;
  cartFingerprint: string;
  items: CartLine[];
  customer: CustomerDetails;
}

export const ORDER_SESSION_KEY = "apon.order.v1";
export const CHECKOUT_SESSION_KEY = "apon.checkout.v1";
export const CREATED_ORDER_KEY = "apon.placed.v1";

const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function createOrderReference(
  now: Date = new Date(),
  randomBytes: Uint8Array = crypto.getRandomValues(new Uint8Array(4)),
): string {
  const date = [
    String(now.getFullYear()).slice(-2),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const suffix = Array.from(randomBytes.slice(0, 4))
    .map((byte) => REFERENCE_ALPHABET[byte % REFERENCE_ALPHABET.length])
    .join("");
  return `APON-${date}-${suffix}`;
}

export function createOrderDraft(
  cart: CartLine[],
  details: CheckoutDetails,
  previous?: OrderDraft | null,
  now?: Date,
  randomBytes?: Uint8Array,
): OrderDraft {
  const fingerprint = cartFingerprint(cart);
  const reference =
    previous?.cartFingerprint === fingerprint
      ? previous.reference
      : createOrderReference(now, randomBytes);

  return {
    reference,
    cartFingerprint: fingerprint,
    items: cart.map(({ id, qty }) => ({ id, qty })),
    customer: {
      name: details.name.trim(),
      mobile: normalizeMobile(details.mobile),
      address: details.address.trim(),
      city: details.city.trim(),
      state: details.state.trim(),
      pin: details.pin.trim(),
    },
  };
}

export function buildOrderMessage(order: OrderDraft): string {
  const items = getCartProducts(order.items);
  const lines = items.map(({ product, qty }, index) => {
    const linePaise = product.pricePaise * qty;
    return `${index + 1}. ${product.displayName} [${product.id}]\n   ${qty} x ${formatRupees(product.pricePaise)} = ${formatRupees(linePaise)}`;
  });
  const subtotal = subtotalPaise(items.map(({ product, qty }) => ({ pricePaise: product.pricePaise, qty })));
  const { customer } = order;

  return [
    "Hello Apon, I'd like to order.",
    `Ref: ${order.reference}`,
    "",
    ...lines,
    "",
    `Subtotal: ${formatRupees(subtotal)}`,
    "Shipping: to be confirmed",
    "",
    `Name: ${customer.name}`,
    `Mobile: ${customer.mobile}`,
    `Address: ${customer.address}, ${customer.city}, ${customer.state} - ${customer.pin}`,
    "",
    "Please confirm availability, shipping charge and payment.",
  ].join("\n");
}

export function buildWhatsAppUrl(sellerNumber: string, message: string): string {
  if (!/^91[6-9]\d{9}$/.test(sellerNumber)) {
    throw new Error("Seller WhatsApp number is not configured correctly.");
  }
  return `https://wa.me/${sellerNumber}?text=${encodeURIComponent(message)}`;
}

/** Accepts a 10-digit Indian number or one already prefixed with 91. */
export function staticWhatsappNumber(value: string | undefined): string | null {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (/^91[6-9]\d{9}$/.test(digits)) return digits;
  if (/^[6-9]\d{9}$/.test(digits)) return `91${digits}`;
  return null;
}

/**
 * Offline handoff for a static deployment with no API. Nothing is recorded by
 * the store: the buyer sends the prepared message to place the order.
 */
export function buildStaticOrder(draft: OrderDraft, sellerNumber?: string): CreatedOrder {
  const lines = getCartProducts(draft.items);
  const whatsappText = buildOrderMessage(draft);
  const number = staticWhatsappNumber(sellerNumber);
  return {
    id: draft.reference,
    total: subtotalPaise(lines.map(({ product, qty }) => ({ pricePaise: product.pricePaise, qty }))),
    items: lines.map(({ id, qty, product }) => ({ id, name: product.displayName, price: product.pricePaise, qty })),
    whatsapp: number ?? "",
    whatsappText,
    whatsappUrl: number ? buildWhatsAppUrl(number, whatsappText) : null,
    trackingUrl: "",
    checkout: null,
    checkoutError: null,
    status: "awaiting-whatsapp",
    paymentStatus: "not-started",
    localOrder: true,
  };
}

export function saveOrderDraft(order: OrderDraft): void {
  try {
    sessionStorage.setItem(ORDER_SESSION_KEY, JSON.stringify(order));
  } catch {
    // Keep the handoff page usable in-memory when session storage is unavailable.
  }
}

export function readOrderDraft(): OrderDraft | null {
  try {
    const value = sessionStorage.getItem(ORDER_SESSION_KEY);
    if (!value) return null;
    const parsed: unknown = JSON.parse(value);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("reference" in parsed) ||
      !("cartFingerprint" in parsed) ||
      !("items" in parsed) ||
      !("customer" in parsed)
    ) {
      return null;
    }
    return parsed as OrderDraft;
  } catch {
    return null;
  }
}

export function readCheckoutDetails(): CheckoutDetails {
  const empty: CheckoutDetails = {
    name: "",
    mobile: "",
    address: "",
    city: "",
    state: "",
    pin: "",
    consent: false,
  };
  try {
    const value = sessionStorage.getItem(CHECKOUT_SESSION_KEY);
    if (!value) return empty;
    const parsed = JSON.parse(value) as Partial<CheckoutDetails>;
    return { ...empty, ...parsed, consent: Boolean(parsed.consent) };
  } catch {
    return empty;
  }
}

export function saveCheckoutDetails(details: CheckoutDetails): void {
  try {
    sessionStorage.setItem(CHECKOUT_SESSION_KEY, JSON.stringify(details));
  } catch {
    // Checkout can still proceed for the current page if storage is unavailable.
  }
}

/** The server stores one delivery address line; the form collects it in parts. */
export function composeAddress(details: CheckoutDetails): string {
  return [details.address.trim(), details.city.trim(), details.state.trim(), details.pin.trim()]
    .filter(Boolean)
    .join(", ")
    .replace(/, (\d{6})$/, " - $1");
}

export function saveCreatedOrder(order: CreatedOrder): void {
  try {
    sessionStorage.setItem(CREATED_ORDER_KEY, JSON.stringify(order));
  } catch {
    // The confirmation page still renders from the in-memory value.
  }
}

export function readCreatedOrder(): CreatedOrder | null {
  try {
    const value = sessionStorage.getItem(CREATED_ORDER_KEY);
    if (!value) return null;
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed !== "object" || parsed === null || !("id" in parsed) || !("items" in parsed)) return null;
    return parsed as CreatedOrder;
  } catch {
    return null;
  }
}

export function clearCreatedOrder(): void {
  try {
    sessionStorage.removeItem(CREATED_ORDER_KEY);
  } catch {
    // Nothing to clear when storage is unavailable.
  }
}
