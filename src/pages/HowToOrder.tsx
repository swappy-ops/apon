/**
 * How to Order — the customer-facing guide.
 *
 * Two kinds of copy live here and must stay distinguishable:
 *  - the guide explains the textile and the process in plain words;
 *  - the "Policies & contact" block repeats the seller's actual transactional
 *    terms. Nothing is invented: where a term is agreed per order, it says so.
 */
export function HowToOrder() {
  return (
    <main className="page-main how-to-order" id="main-content" tabIndex={-1}>
      <div className="page-title">
        <p className="intro-kicker">A guide</p>
        <h1>How to order</h1>
        <p>
          What you are buying, how a Santipuri saree is put together, and how an order reaches you
          from Santipur.
        </p>
      </div>

      <nav aria-label="On this page" className="guide-contents">
        <a href="#tradition">The tradition</a>
        <a href="#anatomy">The saree</a>
        <a href="#colour">Colour</a>
        <a href="#choosing">Choosing</a>
        <a href="#availability">Availability</a>
        <a href="#ordering">Ordering</a>
        <a href="#confirmation">Confirmation</a>
        <a href="#payment">Payment &amp; dispatch</a>
        <a href="#delivery">Delivery &amp; returns</a>
        <a href="#policies">Policies &amp; contact</a>
      </nav>

      <section className="guide-section" id="tradition">
        <h2>The weaving tradition of Shantipur and Nadia</h2>
        <p>
          Santipur, in the Nadia district of West Bengal, is one of Bengal’s long-established
          handloom weaving centres. The sarees woven there are known as Santipuri: fine cotton
          cloth, often with a coloured border and a patterned pallu, made on a handloom.
        </p>
        <p>
          The sarees in this collection are chosen in the Santipuri style. The weave, the fibre and
          the making of each piece are confirmed with the seller before you order. We do not
          describe a saree as handwoven, or name its fibre, unless the seller has confirmed it for
          that piece.
        </p>
        <p className="guide-note">
          <strong>A note on names.</strong> Santipuri is a regional weaving style, not a fabric.
          Jamdani is a supplementary-weft technique woven in several centres across Bengal; it is
          not another word for Santipuri. Linen is a fibre, not a style. Where a saree is described
          with any of these words, the description comes from the seller.
        </p>
      </section>

      <section className="guide-section" id="anatomy">
        <h2>Understanding the saree</h2>
        <p>Three parts of a saree decide how it looks and how it drapes.</p>
        <dl className="guide-terms">
          <div>
            <dt>Body</dt>
            <dd>
              The long field of cloth that wraps around you. A plain body lets the border and pallu
              do the work; a patterned body carries a motif across the whole length.
            </dd>
          </div>
          <div>
            <dt>Border / par</dt>
            <dd>
              The woven edge running the length of the saree. It can be a plain contrast band, a
              striped selvedge, or a temple border with a triangular edge.
            </dd>
          </div>
          <div>
            <dt>Pallu</dt>
            <dd>
              The end piece that falls over the shoulder. It is usually the most decorated part:
              a diamond grid, a buti field, or a contrast panel.
            </dd>
          </div>
        </dl>
      </section>

      <section className="guide-section" id="colour">
        <h2>Understanding colours and variations</h2>
        <p>
          Every saree is woven in small runs, so two pieces of the same design can differ slightly
          in shade, in the width of a border, or in the density of a motif. Those differences are
          part of handloom cloth, not a fault.
        </p>
        <p>
          Screens render colour differently. If an exact shade matters to you, ask for a photograph
          in daylight before you confirm — the seller will send one.
        </p>
      </section>

      <section className="guide-section" id="choosing">
        <h2>Choosing a saree</h2>
        <p>
          The storefront groups sarees into <strong>Everyday</strong> and <strong>Festive</strong>.
          These are browsing groups for the shop, not historic categories: Everyday gathers quieter
          cloth for regular wear, Festive gathers richer colour and more ornament.
        </p>
        <p>
          Open any saree to see its colours, its price and its photographs. Use the colour filter on
          a collection page to narrow the grid to the shades you are looking for.
        </p>
      </section>

      <section className="guide-section" id="availability">
        <h2>Checking availability</h2>
        <p>
          Each saree is confirmed with the seller before an order is accepted. The storefront does
          not hold stock, and a saree shown here may already be sold.
        </p>
        <p>
          Send an enquiry through the order flow below, or message the seller on WhatsApp with the
          saree you have in mind. Availability, the exact piece and its photographs are confirmed in
          that conversation.
        </p>
      </section>

      <section className="guide-section" id="ordering">
        <h2>Placing an enquiry or order</h2>
        <ol className="guide-steps">
          <li>Choose a saree and a colour, then add it to your bag.</li>
          <li>Open your bag and check the saree, the colour and the quantity.</li>
          <li>Continue to your details and enter your name, mobile number and delivery address.</li>
          <li>
            Place the order. It is recorded with the store and a WhatsApp message is prepared with
            your reference number and the items you chose.
          </li>
          <li>Send that message to the seller to start the conversation.</li>
        </ol>
      </section>

      <section className="guide-section" id="confirmation">
        <h2>Seller confirmation</h2>
        <p>
          The seller replies with availability, the final price, the shipping charge and the
          expected dispatch date. An order is confirmed only when the seller confirms it in that
          conversation — a message prepared on this site is an enquiry, not an acceptance.
        </p>
      </section>

      <section className="guide-section" id="payment">
        <h2>Payment and dispatch</h2>
        <p>
          <strong>Paid online through Cashfree, or coordinated with the seller.</strong> When online
          payment is enabled, Cashfree collects the payment on its hosted checkout and settles to
          the merchant under the merchant account’s normal terms. An order is marked paid only after
          the server verifies the payment with Cashfree. When online payment is not enabled, the
          order is recorded and payment is agreed with the seller on WhatsApp.
        </p>
        <p>
          Dispatch happens after the seller confirms the order and the payment. Packing and dispatch
          timing are confirmed in the same conversation.
        </p>
      </section>

      <section className="guide-section" id="delivery">
        <h2>Delivery, returns and support</h2>
        <p>
          <strong>Shipping destinations, delivery estimates and charges are confirmed with the
          seller before dispatch.</strong> Return, exchange and refund arrangements are confirmed
          with the seller before payment.
        </p>
        <p>
          After the seller records delivery, a 48-hour window opens in which you can confirm receipt
          or raise an issue from your tracking page. This is a seller policy record, not escrow: it
          does not hold, pause or release funds, and Cashfree settles to the merchant on its normal
          schedule.
        </p>
      </section>

      <section className="guide-section" id="policies">
        <h2>Policies &amp; contact</h2>
        <p>
          The terms below are the store’s actual transactional policies. Anything not stated here is
          agreed with the seller in writing before payment.
        </p>

        <div className="policy-section" id="shipping">
          <h3>Shipping</h3>
          <p>
            <strong>Confirmed with the seller before dispatch.</strong> Shipping destinations,
            delivery estimates, charges and dispatch details are confirmed with the seller.
          </p>
        </div>
        <div className="policy-section" id="returns">
          <h3>Returns</h3>
          <p>
            <strong>Confirmed with the seller before payment.</strong> Return, exchange and refund
            arrangements are confirmed with the seller.
          </p>
        </div>
        <div className="policy-section" id="payment-terms">
          <h3>Payment</h3>
          <p>
            <strong>Paid online through Cashfree, or coordinated with the seller.</strong> When
            online payment is enabled, Cashfree collects the payment on its hosted checkout and
            settles to the merchant under the merchant account’s normal terms. An order is marked
            paid only after the server verifies the payment with Cashfree. When online payment is
            not enabled, the order is recorded and payment is agreed with the seller on WhatsApp.
          </p>
        </div>
        <div className="policy-section" id="protection">
          <h3>Delivery protection</h3>
          <p>
            After the seller records delivery, a 48-hour window opens in which you can confirm
            receipt or raise an issue from your tracking page. This is a seller policy record, not
            escrow: it does not hold, pause or release funds, and Cashfree settles to the merchant
            on its normal schedule.
          </p>
        </div>
        <div className="policy-section" id="privacy">
          <h3>Privacy</h3>
          <p>
            Your name, mobile number and delivery address are sent to the store to record the order
            and are used only to fulfil it. Your bag stays in this browser; checkout details stay in
            this browser session. Order status is visible on the tracking page to anyone who has the
            order ID and the last four digits of your phone number.
          </p>
        </div>
        <div className="policy-section" id="contact">
          <h3>Contact</h3>
          <p>
            Contact the seller through WhatsApp. Availability and response timing are confirmed in
            the conversation.
          </p>
        </div>
      </section>
    </main>
  );
}
