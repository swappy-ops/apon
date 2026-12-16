import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  confirmDelivery,
  getConfig,
  getOrder,
  openCashfreeCheckout,
  raiseDispute,
  startCheckout,
  verifyPayment,
  type TrackedOrder,
} from "../lib/api";
import { formatRupees } from "../lib/money";

const statusLabels: Record<string, string> = {
  payment_pending: "Awaiting payment",
  payment_link_sent: "Awaiting payment",
  processing: "Paid · preparing to ship",
  shipped: "On the way",
  buyer_confirmation_pending: "Delivered · protection window open",
  dispute_open: "Issue raised · under review",
  refund_pending: "Refund requested · awaiting Cashfree",
  refunded: "Refund confirmed",
  settlement_eligible: "Protection window ended · internal review",
  settled: "Seller-recorded settlement",
  cancelled: "Cancelled",
};

const flow = ["payment_pending", "processing", "shipped", "buyer_confirmation_pending", "settlement_eligible"];

export function Track() {
  const { id = "" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [proof, setProof] = useState(searchParams.get("p") ?? "");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("");
  const [cashfreeReady, setCashfreeReady] = useState<boolean | null>(null);

  useEffect(() => {
    getConfig()
      .then((config) => setCashfreeReady(config.cashfreeReady))
      .catch(() => setCashfreeReady(null));
  }, []);

  const load = useCallback(async (code: string) => {
    if (!/^\d{4}$/.test(code)) return;
    setLoading(true);
    setError(null);
    try {
      let current = await getOrder(id, code);
      if (current.paymentStatus !== "paid" && ["payment_pending", "payment_link_sent"].includes(current.status)) {
        try {
          await verifyPayment(id, code);
          current = await getOrder(id, code);
        } catch {
          // A failed refresh keeps the last known state; the buyer can retry.
        }
      }
      setOrder(current);
    } catch (loadError) {
      setOrder(null);
      setError(loadError instanceof Error ? loadError.message : "Order details could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (proof) void load(proof);
  }, [proof, load]);

  function submitProof(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = proof.trim();
    setSearchParams(code ? { p: code } : {});
    void load(code);
  }

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setActionError(null);
    try {
      await action();
      await load(proof);
    } catch (actionFailure) {
      setActionError(actionFailure instanceof Error ? actionFailure.message : "That action could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  async function pay() {
    setBusy(true);
    setActionError(null);
    try {
      const { checkout } = await startCheckout(id, proof);
      await openCashfreeCheckout(checkout);
    } catch (payFailure) {
      setActionError(payFailure instanceof Error ? payFailure.message : "Secure checkout could not be opened.");
      setBusy(false);
    }
  }

  const windowEnds = order?.disputeWindowEnds ? new Date(order.disputeWindowEnds) : null;
  const windowOpen = Boolean(
    order &&
      ["buyer_confirmation_pending", "settlement_eligible"].includes(order.protectionStatus) &&
      windowEnds &&
      windowEnds.getTime() > Date.now(),
  );
  const canConfirm = Boolean(order && order.shipmentStatus === "delivered" && !order.buyerConfirmed && windowOpen);
  const canPay = Boolean(order && ["payment_pending", "payment_link_sent"].includes(order.status) && cashfreeReady !== false);
  const stepIndex = order ? flow.indexOf(order.status) : -1;

  return (
    <main className="page-main track-page" id="main-content" tabIndex={-1}>
      <div className="page-title">
        <p className="intro-kicker">Order tracking</p>
        <h1>{order ? statusLabels[order.status] ?? order.status : "Your order"}</h1>
        <p>Order {id}</p>
      </div>

      {!order && !loading ? (
        <form className="track-lookup" onSubmit={submitProof}>
          <p>Enter the last 4 digits of the phone number used at checkout.</p>
          <label className="form-field">
            <span>Last 4 digits</span>
            <input
              inputMode="numeric"
              maxLength={4}
              onChange={(event) => setProof(event.target.value.replace(/\D/g, ""))}
              value={proof}
            />
          </label>
          <button className="button button-primary" type="submit">View order</button>
          {error ? <p className="field-error" role="alert">{error}</p> : null}
        </form>
      ) : null}

      {loading ? <p className="configuration-note">Loading order details…</p> : null}

      {order ? (
        <>
          <section className="track-status" aria-label="Order status">
            <div className="track-steps" aria-hidden="true">
              {flow.map((step, index) => (
                <span className={stepIndex >= 0 && index <= stepIndex ? "track-step is-on" : "track-step"} key={step} />
              ))}
            </div>
            <p className="track-meta">
              Payment: <strong>{order.paymentStatus}</strong> · Delivery: <strong>{order.shipmentStatus}</strong>
            </p>
            {order.tracking ? <p className="track-meta">Courier reference: <strong>{order.tracking}</strong></p> : null}
          </section>

          <section className="message-preview" aria-label="Order items">
            <ul className="order-lines">
              {order.items.map((item) => (
                <li key={item.id}>
                  <span>{item.name} × {item.qty}</span>
                  <strong>{formatRupees(item.price * item.qty)}</strong>
                </li>
              ))}
              <li className="order-total">
                <span>Total</span>
                <strong>{formatRupees(order.total)}</strong>
              </li>
            </ul>
          </section>

          {canPay ? (
            <div className="confirm-actions">
              <button className="button button-primary" disabled={busy} onClick={pay} type="button">
                {order.hasCheckout ? "Continue to secure checkout" : "Start secure payment"}
              </button>
            </div>
          ) : null}

          {order && cashfreeReady === false && ["payment_pending", "payment_link_sent"].includes(order.status) ? (
            <p className="configuration-note">
              Online payment is not enabled for this store yet. Confirm payment with the seller on WhatsApp.
            </p>
          ) : null}

          {canConfirm ? (
            <div className="confirm-actions">
              <button
                className="button button-secondary"
                disabled={busy}
                onClick={() => run(() => confirmDelivery(id, proof))}
                type="button"
              >
                Confirm I received this order
              </button>
            </div>
          ) : null}

          {order.buyerConfirmed ? (
            <p className="configuration-note">You confirmed delivery. Your issue-report window stays open until it ends.</p>
          ) : null}

          {windowOpen && windowEnds ? (
            <section className="track-dispute">
              <h2>Report a delivery issue</h2>
              <p>
                You can raise an issue until {windowEnds.toLocaleString()} ({order.protectionWindowHours} hours from the
                seller’s delivery record).
              </p>
              <label className="form-field">
                <span>What went wrong?</span>
                <textarea
                  maxLength={1000}
                  onChange={(event) => setReason(event.target.value)}
                  rows={3}
                  value={reason}
                />
              </label>
              <button
                className="button button-secondary"
                disabled={busy || reason.trim().length < 5}
                onClick={() => run(() => raiseDispute(id, proof, reason.trim()))}
                type="button"
              >
                Submit issue
              </button>
            </section>
          ) : null}

          {order.status === "dispute_open" ? (
            <p className="configuration-note">Your issue is recorded. The seller will review it and update this order.</p>
          ) : null}

          {order.status === "refund_pending" ? (
            <p className="configuration-note">
              Refund state: {order.refundStatus ?? "pending"}. A refund is complete only when Cashfree confirms it.
            </p>
          ) : null}

          {actionError ? <p className="field-error" role="alert">{actionError}</p> : null}

          <p className="privacy-note">{order.protectionNotice}</p>

          {order.storeWhatsapp ? (
            <a
              className="button button-secondary"
              href={`https://wa.me/${encodeURIComponent(order.storeWhatsapp)}?text=${encodeURIComponent(`Hello, I am contacting you about order ${order.id}`)}`}
              rel="noopener noreferrer"
              target="_blank"
            >
              Contact the seller on WhatsApp
            </a>
          ) : null}
        </>
      ) : null}

      <Link className="text-link back-link" to="/">Back to the store</Link>
    </main>
  );
}
