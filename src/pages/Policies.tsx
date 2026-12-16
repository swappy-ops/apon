export function Policies() {
  return (
    <main className="page-main policies-page" id="main-content" tabIndex={-1}>
      <div className="page-title">
        <p className="intro-kicker">The details</p>
        <h1>Policies & contact</h1>
        <p>Availability, delivery, returns and payment details are confirmed with you on WhatsApp before payment.</p>
      </div>
      <section className="policy-section" id="shipping">
        <h2>Shipping</h2>
        <p><strong>Confirmed on WhatsApp before payment.</strong> Shipping destinations, delivery estimates, charges and dispatch details are confirmed with the seller.</p>
      </section>
      <section className="policy-section" id="returns">
        <h2>Returns</h2>
        <p><strong>Confirmed on WhatsApp before payment.</strong> Return, exchange and refund arrangements are confirmed with the seller.</p>
      </section>
      <section className="policy-section" id="payment">
        <h2>Payment</h2>
        <p><strong>Confirmed on WhatsApp before payment.</strong> The payment method and timing are agreed with the seller. This site does not collect payment.</p>
      </section>
      <section className="policy-section" id="privacy">
        <h2>Privacy</h2>
        <p>Checkout details stay in this browser session and are included in the WhatsApp message only if you choose to send or copy it.</p>
      </section>
      <section className="policy-section" id="contact">
        <h2>Contact</h2>
        <p>Contact the seller through WhatsApp. Availability and response timing are confirmed in the conversation.</p>
      </section>
    </main>
  );
}
