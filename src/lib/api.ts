export interface ApiOrderItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export interface CheckoutSession {
  paymentSessionId: string;
  mode: string;
}

export interface CreatedOrder {
  id: string;
  total: number;
  items: ApiOrderItem[];
  whatsapp: string;
  whatsappText: string;
  whatsappUrl: string | null;
  trackingUrl: string;
  checkout: CheckoutSession | null;
  checkoutError: string | null;
  status: string;
  paymentStatus: string;
  /** Built in the browser because the API was unreachable; not stored by the store. */
  localOrder?: boolean;
}

export interface TrackedOrder {
  id: string;
  status: string;
  paymentStatus: string;
  shipmentStatus: string;
  protectionStatus: string;
  settlementStatus: string;
  protectionNotice: string;
  items: ApiOrderItem[];
  total: number;
  hasCheckout: boolean;
  tracking: string | null;
  disputeWindowEnds: string | null;
  protectionWindowHours: number;
  buyerConfirmed: boolean;
  refundStatus: string | null;
  storeWhatsapp: string;
}

export interface StoreConfig {
  storeName: string;
  whatsapp: string;
  protectionWindowHours: number;
  cashfreeReady: boolean;
  cashfreeMode: string;
  publicUrl: string;
  protectionNotice: string;
}

export interface CreateOrderInput {
  name: string;
  phone: string;
  address: string;
  items: Array<{ id: string; qty: number }>;
}

/** The API is not reachable, for example on a static GitHub Pages deployment. */
export class ApiUnavailableError extends Error {
  constructor() {
    super("The order service is unavailable. You can still send your order on WhatsApp.");
    this.name = "ApiUnavailableError";
  }
}

/** Static hosts answer an unknown POST route with 404, 405 or 501. */
export function isApiUnavailableStatus(status: number): boolean {
  return status === 404 || status === 405 || status === 501 || status >= 500;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
  } catch {
    throw new ApiUnavailableError();
  }
  const body = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) {
    if (isApiUnavailableStatus(response.status)) throw new ApiUnavailableError();
    throw new Error(body.error || "Something went wrong. Please try again.");
  }
  return body;
}

export function createOrder(input: CreateOrderInput, idempotencyKey: string): Promise<CreatedOrder> {
  return request<CreatedOrder>("/api/orders", {
    method: "POST",
    headers: { "Idempotency-Key": idempotencyKey },
    body: JSON.stringify(input),
  });
}

export function getOrder(id: string, proof: string): Promise<TrackedOrder> {
  return request<TrackedOrder>(`/api/orders/${encodeURIComponent(id)}?p=${encodeURIComponent(proof)}`);
}

export function startCheckout(id: string, proof: string): Promise<{ checkout: CheckoutSession }> {
  return request<{ checkout: CheckoutSession }>(`/api/orders/${encodeURIComponent(id)}/checkout`, {
    method: "POST",
    body: JSON.stringify({ p: proof }),
  });
}

export function verifyPayment(id: string, proof: string): Promise<{ status: string; paymentStatus: string; shipmentStatus: string }> {
  return request(`/api/orders/${encodeURIComponent(id)}/verify-payment`, {
    method: "POST",
    body: JSON.stringify({ p: proof }),
  });
}

export function confirmDelivery(id: string, proof: string): Promise<{ ok: boolean }> {
  return request(`/api/orders/${encodeURIComponent(id)}/confirm-delivery`, {
    method: "POST",
    body: JSON.stringify({ p: proof }),
  });
}

export function raiseDispute(id: string, proof: string, reason: string): Promise<{ ok: boolean }> {
  return request(`/api/orders/${encodeURIComponent(id)}/dispute`, {
    method: "POST",
    body: JSON.stringify({ p: proof, reason }),
  });
}

export function getConfig(): Promise<StoreConfig> {
  return request<StoreConfig>("/api/config");
}

declare global {
  interface Window {
    Cashfree?: (options: { mode: string }) => {
      checkout: (options: { paymentSessionId: string; redirectTarget: string }) => Promise<{ error?: { message?: string } } | undefined>;
    };
  }
}

let cashfreeScript: Promise<void> | null = null;

function loadCashfreeSdk(): Promise<void> {
  if (window.Cashfree) return Promise.resolve();
  cashfreeScript ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Cashfree checkout did not load. Check your connection and try again."));
    document.head.appendChild(script);
  });
  return cashfreeScript;
}

/** Opens Cashfree's hosted checkout for a server-created payment session. */
export async function openCashfreeCheckout(session: CheckoutSession): Promise<void> {
  await loadCashfreeSdk();
  if (!window.Cashfree) throw new Error("Cashfree checkout did not load. Refresh and try again.");
  const result = await window.Cashfree({ mode: session.mode }).checkout({
    paymentSessionId: session.paymentSessionId,
    redirectTarget: "_self",
  });
  if (result?.error) throw new Error(result.error.message || "Cashfree checkout failed to open.");
}
