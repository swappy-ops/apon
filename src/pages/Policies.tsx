export function Policies() {
  return (
    <main className="page-main policies-page" id="main-content" tabIndex={-1}>
      <div className="page-title">
        <p className="intro-kicker">The details</p>
        <h1>Policies & contact</h1>
        <p>Availability, delivery, returns and payment details are confirmed with you before an order is fulfilled.</p>
      </div>
      <section className="policy-section" id="shipping">
        <h2>Shipping</h2>
        <p><strong>Confirmed with the seller before dispatch.</strong> Shipping destinations, delivery estimates, charges and dispatch details are confirmed with the seller.</p>
      </section>
      <section className="policy-section" id="returns">
        <h2>Returns</h2>
        <p><strong>Confirmed with the seller before payment.</strong> Return, exchange and refund arrangements are confirmed with the seller.</p>
      </section>
      <section className="policy-section" id="payment">
        <h2>Payment</h2>
        <p>
          <strong>Paid online through Cashfree, or coordinated with the seller.</strong> When online payment is enabled,
          Cashfree collects the payment on its hosted checkout and settles to the merchant under the merchant account’s
          normal terms. An order is marked paid only after the server verifies the payment with Cashfree. When online
          payment is not enabled, the order is recorded and payment is agreed with the seller on WhatsApp.
        </p>
      </section>
      <section className="policy-section" id="protection">
        <h2>Delivery protection</h2>
        <p>
          After the seller records delivery, a 48-hour window opens in which you can confirm receipt or raise an issue
          from your tracking page. This is a seller policy record, not escrow: it does not hold, pause or release funds,
          and Cashfree settles to the merchant on its normal schedule.
        </p>
      </section>
      <section className="policy-section" id="privacy">
        <h2>Privacy</h2>
        <p>
          Your name, mobile number and delivery address are sent to the store to record the order and are used only to
          fulfil it. Your bag stays in this browser; checkout details stay in this browser session. Order status is
          visible on the tracking page to anyone who has the order ID and the last four digits of your phone number.
        </p>
      </section>
      <section className="policy-section" id="contact">
        <h2>Contact</h2>
        <p>Contact the seller through WhatsApp. Availability and response timing are confirmed in the conversation.</p>
      </section>
    </main>
  );
}
