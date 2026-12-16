import { describe, expect, it } from "vitest";
import { catalogue, priceWithMarkup } from "../../shared/catalogue";
import { normalizeCart } from "./cart";
import { formatRupees, subtotalPaise } from "./money";
import { buildOrderMessage, buildWhatsAppUrl, createOrderDraft, createOrderReference } from "./order";
import { validateMobile, validatePin, type CheckoutDetails } from "./validate";

describe("Apon catalogue prices", () => {
  it("keeps the ten demo amounts as integer paise", () => {
    expect(catalogue.map((product) => product.pricePaise)).toEqual([
      70599, 80699, 80699, 75649, 60499, 60499, 90799, 70599, 75649, 90799,
    ]);
    expect(catalogue).toHaveLength(10);
    expect(catalogue.every((product) => Number.isSafeInteger(product.pricePaise))).toBe(true);
    expect([69900, 79900, 79900, 74900, 59900, 59900, 89900, 69900, 74900, 89900].map(priceWithMarkup))
      .toEqual(catalogue.map((product) => product.pricePaise));
  });

  it("groups five Everyday and five Festive prototype concepts with sourced stories", () => {
    expect(catalogue.filter((product) => product.group === "Everyday")).toHaveLength(5);
    expect(catalogue.filter((product) => product.group === "Festive")).toHaveLength(5);
    expect(catalogue.every((product) => product.prototype)).toBe(true);
    expect(catalogue.every((product) => product.story.length > 0 && product.artNote.length > 0)).toBe(true);
    expect(catalogue.every((product) => product.storySourceUrl.startsWith("https://"))).toBe(true);
    expect(catalogue.every((product) => product.image !== undefined)).toBe(true);
    expect(catalogue.every((product) => (product.imageAlt ?? "").length > 0)).toBe(true);
  });

  it("calculates subtotals in paise and formats rupees", () => {
    const products = [
      { pricePaise: catalogue[0].pricePaise, qty: 2 },
      { pricePaise: catalogue[6].pricePaise, qty: 1 },
    ];
    expect(subtotalPaise(products)).toBe(231997);
    expect(formatRupees(231997)).toBe("₹2,319.97");
  });

  it("normalizes persisted bag quantities to one through five", () => {
    expect(normalizeCart([{ id: "c01", qty: 8 }, { id: "missing", qty: 1 }, { id: "c02", qty: 0 }]))
      .toEqual([{ id: "c01", qty: 5 }, { id: "c02", qty: 1 }]);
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
    expect(message).toContain("1 x ₹705.99 = ₹705.99");
  });
});
