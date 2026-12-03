export interface CheckoutDetails {
  name: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  pin: string;
  consent: boolean;
}

export type CheckoutField = keyof CheckoutDetails;
export type CheckoutErrors = Partial<Record<CheckoutField, string>>;

export function normalizeMobile(value: string): string {
  const compact = value.replace(/\s/g, "");
  const withoutCountryCode = compact.startsWith("+91") ? compact.slice(3) : compact;
  return withoutCountryCode;
}

export function validateMobile(value: string): boolean {
  return /^[6-9]\d{9}$/.test(normalizeMobile(value));
}

export function validatePin(value: string): boolean {
  return /^[1-9]\d{5}$/.test(value.trim());
}

export function validateCheckout(details: CheckoutDetails): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (!details.name.trim()) errors.name = "Enter your name.";
  if (!validateMobile(details.mobile)) errors.mobile = "Enter a valid 10-digit Indian mobile number.";
  if (!details.address.trim()) errors.address = "Enter your address.";
  if (!details.city.trim()) errors.city = "Enter your city.";
  if (!details.state.trim()) errors.state = "Enter your state.";
  if (!validatePin(details.pin)) errors.pin = "Enter a valid 6-digit PIN code.";
  if (!details.consent) errors.consent = "Please agree to use these details to fulfil your order.";
  return errors;
}
