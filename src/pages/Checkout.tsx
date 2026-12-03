import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useCart } from "../components/CartProvider";
import { Summary } from "../components/Summary";
import { createOrderDraft, readOrderDraft, readCheckoutDetails, saveCheckoutDetails, saveOrderDraft } from "../lib/order";
import { validateCheckout, type CheckoutDetails, type CheckoutErrors, type CheckoutField } from "../lib/validate";

const fields: Array<{
  key: Exclude<CheckoutField, "consent">;
  label: string;
  autoComplete: string;
}> = [
  { key: "name", label: "Full name", autoComplete: "name" },
  { key: "mobile", label: "Mobile number", autoComplete: "tel-national" },
  { key: "address", label: "Address line", autoComplete: "street-address" },
  { key: "city", label: "City", autoComplete: "address-level2" },
  { key: "state", label: "State", autoComplete: "address-level1" },
  { key: "pin", label: "PIN code", autoComplete: "postal-code" },
];

export function Checkout() {
  const { cart } = useCart();
  const navigate = useNavigate();
  const [details, setDetails] = useState<CheckoutDetails>(readCheckoutDetails);
  const [errors, setErrors] = useState<CheckoutErrors>({});

  useEffect(() => {
    saveCheckoutDetails(details);
  }, [details]);

  if (!cart.length) return <Navigate replace to="/bag" />;

  function update<K extends keyof CheckoutDetails>(key: K, value: CheckoutDetails[K]) {
    setDetails((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateCheckout(details);
    setErrors(nextErrors);
    const firstInvalidField = Object.keys(nextErrors)[0] as CheckoutField | undefined;
    if (firstInvalidField) {
      const field = event.currentTarget.elements.namedItem(firstInvalidField);
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    const order = createOrderDraft(cart, details, readOrderDraft());
    saveCheckoutDetails(details);
    saveOrderDraft(order);
    navigate("/confirm");
  }

  return (
    <main className="page-main">
      <div className="page-title">
        <p className="intro-kicker">Almost there</p>
        <h1>Your details</h1>
        <p>We’ll use these details to prepare your WhatsApp order message.</p>
      </div>
      <div className="checkout-layout">
        <form className="checkout-form" noValidate onSubmit={submit}>
          <div className="form-grid">
            {fields.map((field) => (
              <label className={`form-field ${field.key === "address" ? "field-wide" : ""}`} key={field.key}>
                <span>{field.label}</span>
                <input
                  autoComplete={field.autoComplete}
                  aria-describedby={errors[field.key] ? `${field.key}-error` : undefined}
                  aria-invalid={Boolean(errors[field.key])}
                  inputMode={field.key === "mobile" || field.key === "pin" ? "numeric" : undefined}
                  maxLength={field.key === "pin" ? 6 : undefined}
                  name={field.key}
                  onChange={(event) => update(field.key, event.target.value)}
                  type={field.key === "mobile" ? "tel" : "text"}
                  value={details[field.key]}
                />
                {errors[field.key] ? <small className="field-error" id={`${field.key}-error`}>{errors[field.key]}</small> : null}
              </label>
            ))}
          </div>
          <label className={`consent-field ${errors.consent ? "has-error" : ""}`}>
            <input
              aria-describedby={errors.consent ? "consent-error" : undefined}
              aria-invalid={Boolean(errors.consent)}
              checked={details.consent}
              onChange={(event) => update("consent", event.target.checked)}
              name="consent"
              type="checkbox"
            />
            <span>I agree that Cott may use these details to fulfil my order.</span>
          </label>
          {errors.consent ? <p className="field-error consent-error" id="consent-error" role="alert">{errors.consent}</p> : null}
          <p className="privacy-note">
            Your address stays in this browser session and is included only in the message you choose to send.
            <Link to="/policies#privacy"> Read privacy notes</Link>
          </p>
          <button className="button button-primary checkout-submit" type="submit">Review WhatsApp message</button>
        </form>
        <Summary cart={cart} />
      </div>
    </main>
  );
}
