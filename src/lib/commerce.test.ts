import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isApiUnavailableStatus } from "./api";
import { catalogue, patterns, pricing } from "../../shared/catalogue";
import { normalizeCart } from "./cart";
import { formatRupees, subtotalPaise } from "./money";
import {
  buildOrderMessage,
  buildStaticOrder,
  buildWhatsAppUrl,
  createOrderDraft,
  createOrderReference,
  staticWhatsappNumber,
} from "./order";
import { validateMobile, validatePin, type CheckoutDetails } from "./validate";

describe("Apon catalogue prices", () => {
  it("applies the selling price to every colourway and keeps supplier cost separate", () => {
    expect(catalogue).toHaveLength(52);
    expect(pricing.sellingPricePaise).toBe(165000);
    expect(catalogue.every((colourway) => Number.isSafeInteger(colourway.pricePaise))).toBe(true);
    expect(catalogue.every((colourway) => colourway.pricePaise === pricing.sellingPricePaise)).toBe(true);
    expect(catalogue.every((colourway) => colourway.priceConfirmed === pricing.confirmed)).toBe(true);
    // Supplier cost is still recorded per colourway and is not the selling price.
    expect(catalogue.every((colourway) => Number.isSafeInteger(colourway.sourcePricePaise))).toBe(true);
    expect(catalogue.some((colourway) => colourway.sourcePricePaise !== colourway.pricePaise)).toBe(true);
  });

  it("keeps sixteen patterns, each with sourced stories and at least one colourway", () => {
    expect(patterns).toHaveLength(16);
    expect(patterns.every((pattern) => pattern.colourways.length > 0)).toBe(true);
    expect(patterns.every((pattern) => pattern.story.length > 0 && pattern.artNote.length > 0)).toBe(true);
    expect(patterns.every((pattern) => pattern.storySourceUrl.startsWith("https://"))).toBe(true);
    expect(patterns.filter((pattern) => pattern.group === "Everyday").length).toBeGreaterThan(0);
    expect(patterns.filter((pattern) => pattern.group === "Festive").length).toBeGreaterThan(0);
  });

  it("keeps every colourway inside exactly one pattern, awaiting supplier confirmation", () => {
    const ids = catalogue.map((colourway) => colourway.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const pattern of patterns) {
      for (const colourway of pattern.colourways) {
        expect(colourway.patternId).toBe(pattern.id);
        expect(colourway.availability).toBe("awaiting-supplier-confirmation");
        expect(colourway.prototype).toBe(true);
      }
    }
  });

  it("resolves every catalogue image file and alt text", () => {
    for (const colourway of catalogue) {
      expect(colourway.imageAlt.length).toBeGreaterThan(0);
      for (const image of colourway.images) {
        expect(image.alt.length).toBeGreaterThan(0);
        expect(existsSync(`public${image.src}`)).toBe(true);
      }
    }
  });

  it("calculates subtotals in paise and formats rupees", () => {
    const products = [
      { pricePaise: catalogue[0].pricePaise, qty: 2 },
      { pricePaise: catalogue[6].pricePaise, qty: 1 },
    ];
    expect(subtotalPaise(products)).toBe(495000);
    expect(formatRupees(495000)).toBe("₹4,950");
    expect(formatRupees(231997)).toBe("₹2,319.97");
  });

  it("normalizes persisted bag quantities to one through five", () => {
    expect(normalizeCart([{ id: "c01", qty: 8 }, { id: "missing", qty: 1 }, { id: "c02", qty: 0 }]))
      .toEqual([{ id: "c01", qty: 5 }, { id: "c02", qty: 1 }]);
  });
});

describe("static hosting detection", () => {
  it("treats missing routes and rejected POSTs as an unavailable API", () => {
    for (const status of [404, 405, 501, 500, 503]) expect(isApiUnavailableStatus(status)).toBe(true);
    for (const status of [200, 201, 400, 401, 403, 422]) expect(isApiUnavailableStatus(status)).toBe(false);
  });
});

describe("checkout validation", () => {
  it("accepts Indian mobile numbers with spaces and optional +91", () => {
    expect(validateMobile("9876543210")).toBe(true);
    expect(validateMobile("+91 98765 43210")).toBe(true);
    expect(validateMobile("98765 43210")).toBe(true);
  });

  it("rejects invalid Indian mobile numbers", () => {
    expect(validateMobile("5876543210")).toBe(false);
    expect(validateMobile("+91 98765 4321")).toBe(false);
    expect(validateMobile("919876543210")).toBe(false);
  });

  it("validates six-digit PIN codes", () => {
    expect(validatePin("560001")).toBe(true);
    expect(validatePin(" 560001 ")).toBe(true);
    expect(validatePin("012345")).toBe(false);
    expect(validatePin("56001")).toBe(false);
  });
});

describe("order reference and WhatsApp message", () => {
  const details: CheckoutDetails = {
    name: "Asha",
    mobile: "+91 98765 43210",
    address: "12 & 4 # Road\nWing ₹",
    city: "Bengaluru",
    state: "Karnataka",
    pin: "560001",
    consent: true,
  };

  it("creates the dated reference format with safe random characters", () => {
    const reference = createOrderReference(new Date(2026, 11, 3), new Uint8Array([0, 1, 2, 3]));
    expect(reference).toMatch(/^APON-261203-[A-HJ-NP-Z2-9]{4}$/);
    expect(reference).toBe("APON-261203-ABCD");
    expect(reference.slice(-4)).not.toMatch(/[01IO]/);
  });

  it("keeps the reference stable while the cart is unchanged", () => {
    const cart = [{ id: "c01", qty: 1 }];
    const first = createOrderDraft(cart, details, null, new Date(2026, 11, 3), new Uint8Array([0, 1, 2, 3]));
    const second = createOrderDraft(cart, details, first, new Date(2026, 11, 3), new Uint8Array([4, 5, 6, 7]));
    expect(second.reference).toBe(first.reference);
  });

  it("encodes ampersands, hashes, newlines and rupee signs in the WhatsApp URL", () => {
    const order = createOrderDraft(
      [{ id: "c01", qty: 1 }],
      details,
      null,
      new Date(2026, 11, 3),
      new Uint8Array([0, 1, 2, 3]),
    );
    const message = buildOrderMessage(order);
    const url = new URL(buildWhatsAppUrl("919876543210", message));

    expect(url.hostname).toBe("wa.me");
    expect(url.pathname).toBe("/919876543210");
    expect(url.searchParams.get("text")).toBe(message);
    expect(message).toContain("Hello Apon, I'd like to order.");
    expect(message).not.toContain("Cott");
    expect(message).toContain("12 & 4 # Road\nWing ₹");
    expect(message).toContain("1 x ₹1,650 = ₹1,650");
  });

  it("accepts a 10 or 12 digit seller number for the static handoff", () => {
    expect(staticWhatsappNumber("7982523582")).toBe("917982523582");
    expect(staticWhatsappNumber("+91 79825 23582")).toBe("917982523582");
    expect(staticWhatsappNumber("12345")).toBeNull();
  });

  it("builds a local WhatsApp handoff without claiming an order was recorded", () => {
    const draft = createOrderDraft(
      [{ id: "c04", qty: 2 }],
      details,
      null,
      new Date(2026, 11, 3),
      new Uint8Array([0, 1, 2, 3]),
    );
    const order = buildStaticOrder(draft, "7982523582");

    expect(order.localOrder).toBe(true);
    expect(order.total).toBe(330000);
    expect(order.items).toEqual([{ id: "c04", name: "Benki par · Yellow", price: 165000, qty: 2 }]);
    expect(order.trackingUrl).toBe("");
    expect(order.checkout).toBeNull();
    expect(new URL(order.whatsappUrl!).pathname).toBe("/917982523582");
    expect(order.whatsappText).toContain("2 x ₹1,650 = ₹3,300");
  });

  it("still prepares copyable text when no seller number is configured", () => {
    const draft = createOrderDraft([{ id: "c04", qty: 1 }], details);
    const order = buildStaticOrder(draft, undefined);
    expect(order.whatsappUrl).toBeNull();
    expect(order.whatsappText).toContain("Benki par · Yellow");
  });
});
