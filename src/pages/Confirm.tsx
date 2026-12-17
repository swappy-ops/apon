import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useCart } from "../components/CartProvider";
import { writeCart } from "../lib/cart";
import { openCashfreeCheckout } from "../lib/api";
import { formatRupees } from "../lib/money";
import { CHECKOUT_SESSION_KEY, ORDER_SESSION_KEY, clearCreatedOrder, readCreatedOrder } from "../lib/order";

export function Confirm() {
  const { clear } = useCart();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const order = readCreatedOrder();

  if (!order) return <Navigate replace to="/checkout" />;
  const localOrder = Boolean(order.localOrder);

  const itemCount = order.items.reduce((total, item) => total + item.qty, 0);
  const proof = order.trackingUrl.includes("p=") ? order.trackingUrl.split("p=").pop() ?? "" : "";
  const trackPath = `/track/${encodeURIComponent(order.id)}${proof ? `?p=${encodeURIComponent(proof)}` : ""}`;

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(order!.whatsappText);
      setCopied(true);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = order!.whatsappText;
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

  async function payOnline() {
    if (!order?.checkout) return;
    setPaying(true);
    setPayError(null);
    try {
      await openCashfreeCheckout(order.checkout);
    } catch (error) {
      setPayError(error instanceof Error ? error.message : "Secure checkout could not be opened.");
      setPaying(false);
    }
  }

  function finish() {
    clear();
    writeCart([]);
    clearCreatedOrder();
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
        <p className="intro-kicker">{localOrder ? "Ready to send" : "Order recorded"}</p>
        <h1>{localOrder ? "Your order is ready to send" : "Thank you — your order is saved"}</h1>
      </div>
      <div className="not-placed-note" role="note">
        <strong>{localOrder ? "This order is not recorded with the store yet." : "Your order is recorded with the store."}</strong>
        <span>
          {localOrder
            ? "Send the WhatsApp message to place it. The seller confirms availability, shipping and payment there."
            : "Pay online now, or send the WhatsApp message so the seller can confirm availability, shipping and payment."}
        </span>
      </div>
      <section aria-label="Order reference summary" className="reference-summary">
        <div>
          <span className="reference-label">{localOrder ? "Reference" : "Order ID"}</span>
          <strong className="order-reference">{order.id}</strong>
        </div>
        <div className="reference-total">
          <span>{itemCount} {itemCount === 1 ? "item" : "items"} · total</span>
          <strong>{formatRupees(order.total)}</strong>
        </div>
      </section>
      <section aria-label="Order items" className="message-preview">
        <ul className="order-lines">
          {order.items.map((item) => (
            <li key={item.id}>
              <span>{item.name} × {item.qty}</span>
              <strong>{formatRupees(item.price * item.qty)}</strong>
            </li>
          ))}
        </ul>
      </section>
      {order.checkout ? (
        <div className="confirm-actions">
          <button className="button button-primary" disabled={paying} onClick={payOnline} type="button">
            {paying ? "Opening secure checkout…" : "Pay online with Cashfree"}
          </button>
          {payError ? <p className="field-error" role="alert">{payError}</p> : null}
        </div>
      ) : (
        <p className="configuration-note">
          {order.checkoutError ?? "Online payment is not enabled for this store yet. Confirm payment with the seller on WhatsApp."}
        </p>
      )}
      <div className="confirm-actions">
        {order.whatsappUrl ? (
          <a className="button button-secondary" href={order.whatsappUrl} rel="noopener noreferrer" target="_blank">
            Send order on WhatsApp
          </a>
        ) : null}
        <button className="button button-secondary" onClick={copyMessage} type="button">
          {copied ? "Message copied" : "Copy message"}
        </button>
      </div>
      <span aria-live="polite" className="sr-only">
        {copied ? "WhatsApp order message copied to clipboard." : ""}
      </span>
      {localOrder ? (
        <p className="privacy-note">
          Keep this reference until the seller confirms the order on WhatsApp. Tracking becomes available once the order is recorded.
        </p>
      ) : (
        <p className="privacy-note">
          Keep your order ID. You can check payment and delivery status any time on the <Link to={trackPath}>tracking page</Link>.
        </p>
      )}
      <button className="clear-bag-button" onClick={finish} type="button">
        Done — clear bag
      </button>
    </main>
  );
}
