import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useCart } from "../components/CartProvider";
import { Summary } from "../components/Summary";
import { ApiUnavailableError, createOrder } from "../lib/api";
import {
  buildStaticOrder,
  composeAddress,
  createOrderDraft,
  readOrderDraft,
  readCheckoutDetails,
  saveCheckoutDetails,
  saveCreatedOrder,
  saveOrderDraft,
} from "../lib/order";
import { normalizeMobile, validateCheckout, type CheckoutDetails, type CheckoutErrors, type CheckoutField } from "../lib/validate";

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
  const [submittedWithErrors, setSubmittedWithErrors] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    saveCheckoutDetails(details);
  }, [details]);

  if (!cart.length) return <Navigate replace to="/bag" />;

  function update<K extends keyof CheckoutDetails>(key: K, value: CheckoutDetails[K]) {
    const next = { ...details, [key]: value };
    setDetails(next);
    if (errors[key]) {
      const rechecked = validateCheckout(next);
      setErrors((current) => ({ ...current, [key]: rechecked[key] }));
    }
  }

  function validateOnBlur(key: Exclude<CheckoutField, "consent">) {
    if (!details[key].trim()) return;
    const nextErrors = validateCheckout(details);
    setErrors((current) => ({ ...current, [key]: nextErrors[key] }));
  }

  function focusField(fieldKey: CheckoutField) {
    const field = formRef.current?.elements.namedItem(fieldKey);
    if (field instanceof HTMLElement) field.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const nextErrors = validateCheckout(details);
    setErrors(nextErrors);
    const errorKeys = Object.keys(nextErrors) as CheckoutField[];
    if (errorKeys.length > 0) {
      setSubmittedWithErrors(true);
      window.requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }
    setSubmittedWithErrors(false);
    setSubmitError(null);

    const draft = createOrderDraft(cart, details, readOrderDraft());
    saveCheckoutDetails(details);
    saveOrderDraft(draft);
    setSubmitting(true);
    try {
      const order = await createOrder(
        {
          name: draft.customer.name,
          phone: normalizeMobile(details.mobile),
          address: composeAddress(details),
          items: draft.items,
        },
        draft.reference,
      );
      saveCreatedOrder(order);
      navigate("/confirm");
    } catch (error) {
      if (error instanceof ApiUnavailableError) {
        const localOrder = buildStaticOrder(draft, import.meta.env.VITE_SELLER_WHATSAPP_NUMBER);
        saveCreatedOrder(localOrder);
        setSubmitting(false);
        navigate("/confirm");
        return;
      }
      setSubmitError(error instanceof Error ? error.message : "Your order could not be placed. Please try again.");
      setSubmitting(false);
    }
  }

  const errorEntries = (Object.entries(errors) as Array<[CheckoutField, string | undefined]>).filter(
    (entry): entry is [CheckoutField, string] => Boolean(entry[1]),
  );

  return (
    <main className="page-main" id="main-content" tabIndex={-1}>
      <div className="page-title">
        <p className="intro-kicker">Almost there</p>
        <h1>Your details</h1>
        <p>We’ll use these details to place your order and prepare your WhatsApp message.</p>
      </div>
      <div className="checkout-layout">
        <form className="checkout-form" noValidate onSubmit={submit} ref={formRef}>
          {submittedWithErrors && errorEntries.length > 0 ? (
            <div className="error-summary" ref={errorSummaryRef} role="alert" tabIndex={-1}>
              <h2>Please check {errorEntries.length === 1 ? "this detail" : "these details"}</h2>
              <ul>
                {errorEntries.map(([fieldKey, message]) => (
                  <li key={fieldKey}>
                    <button onClick={() => focusField(fieldKey)} type="button">
                      {message}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="form-grid">
            {fields.map((field) => (
              <label className={`form-field ${field.key === "address" ? "field-wide" : ""}`} key={field.key}>
                <span>{field.label}</span>
                <input
                  aria-describedby={errors[field.key] ? `${field.key}-error` : undefined}
                  aria-invalid={Boolean(errors[field.key])}
                  aria-required="true"
                  autoComplete={field.autoComplete}
                  inputMode={field.key === "mobile" || field.key === "pin" ? "numeric" : undefined}
                  maxLength={field.key === "pin" ? 6 : undefined}
                  name={field.key}
                  onBlur={() => validateOnBlur(field.key)}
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
              aria-required="true"
              checked={details.consent}
              onChange={(event) => update("consent", event.target.checked)}
              name="consent"
              type="checkbox"
            />
            <span>I agree that Apon may use these details to fulfil my order.</span>
          </label>
          {errors.consent ? <p className="field-error consent-error" id="consent-error" role="alert">{errors.consent}</p> : null}
          <p className="privacy-note">
            Your details are sent to the store to record the order and are included only in the message you choose to send.
            <Link to="/how-to-order#privacy"> Read privacy notes</Link>
          </p>
          {submitError ? <p className="field-error" role="alert">{submitError}</p> : null}
          <button className="button button-primary checkout-submit" disabled={submitting} type="submit">
            {submitting ? "Placing your order…" : "Place order"}
          </button>
        </form>
        <Summary cart={cart} />
      </div>
    </main>
  );
}
