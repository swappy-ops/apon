export function formatRupees(paise: number): string {
  if (!Number.isSafeInteger(paise)) {
    throw new TypeError("Money must be a safe integer amount in paise.");
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(paise / 100);
}

export function subtotalPaise(
  items: Array<{ pricePaise: number; qty: number }>,
): number {
  return items.reduce((total, item) => total + item.pricePaise * item.qty, 0);
}
