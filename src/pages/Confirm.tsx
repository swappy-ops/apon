import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useCart } from "../components/CartProvider";
import { cartFingerprint, getCartProducts, writeCart } from "../lib/cart";
import { buildOrderMessage, buildWhatsAppUrl, ORDER_SESSION_KEY, CHECKOUT_SESSION_KEY, readOrderDraft } from "../lib/order";
import { formatRupees, subtotalPaise } from "../lib/money";

export function Confirm() {
  const { cart, clear } = useCart();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const order = readOrderDraft();

  if (!cart.length) return <Navigate replace to="/" />;
  if (!order || order.cartFingerprint !== cartFingerprint(cart) || !getCartProducts(order.items).length) {
    return <Navigate replace to="/checkout" />;
  }

  const message = buildOrderMessage(order);
  const orderedProducts = getCartProducts(order.items);
  const subtotal = subtotalPaise(
    orderedProducts.map(({ product, qty }) => ({ pricePaise: product.pricePaise, qty })),
  );
  const whatsappReady = Boolean(__SELLER_WHATSAPP__);
  const itemCount = orderedProducts.reduce((total, item) => total + item.qty, 0);

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = message;
      textArea.setAttribute("readonly", "");
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      const success = document.execCommand("copy");
      textArea.remove();
      setCopied(success);
    }
  }

  function clearAfterSending() {
    clear();
    writeCart([]);
    try {
      sessionStorage.removeItem(ORDER_SESSION_KEY);
      sessionStorage.removeItem(CHECKOUT_SESSION_KEY);
    } catch {
      // The bag is still cleared in memory if browser storage is unavailable.
    }
    navigate("/");
  }

  return (
    <main className="page-main confirm-page" id="main-content" tabIndex={-1}>
      <div className="page-title">
        <p className="intro-kicker">Review before sending</p>
        <h1>Your order message</h1>
      </div>
      <div className="not-placed-note" role="note">
        <strong>Your order is not placed until you press Send in WhatsApp.</strong>
        <span>The seller will confirm availability, shipping charge and payment with you.</span>
      </div>
      <section aria-label="Order reference summary" className="reference-summary">
        <div>
          <span className="reference-label">Order reference</span>
          <strong className="order-reference">{order.reference}</strong>
        </div>
        <div className="reference-total">
          <span>{itemCount} {itemCount === 1 ? "item" : "items"} · subtotal</span>
          <strong>{formatRupees(subtotal)}</strong>
        </div>
      </section>
      <section aria-label="WhatsApp message preview" className="message-preview">
        <pre>{message}</pre>
      </section>
      <div className="confirm-actions">
        {whatsappReady ? (
          <a
            className="button button-primary"
            href={buildWhatsAppUrl(__SELLER_WHATSAPP__, message)}
            rel="noopener noreferrer"
            target="_blank"
          >
            Send on WhatsApp
          </a>
        ) : (
          <p className="configuration-note">WhatsApp contact will be configured before this store is built for production.</p>
        )}
        <button className="button button-secondary" onClick={copyMessage} type="button">
          {copied ? "Message copied" : "Copy message"}
        </button>
      </div>
      <span aria-live="polite" className="sr-only">
        {copied ? "WhatsApp order message copied to clipboard." : ""}
      </span>
      <button className="clear-bag-button" onClick={clearAfterSending} type="button">
        I’ve sent it, clear bag
      </button>
      <Link className="text-link back-link" to="/checkout">Back to details</Link>
    </main>
  );
}
