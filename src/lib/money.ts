export function formatRupees(paise: number): string {
  if (!Number.isSafeInteger(paise)) {
    throw new TypeError("Money must be a safe integer amount in paise.");
  }

  // Whole-rupee amounts read as ₹1,650; only show paise when there are any.
  const hasPaise = paise % 100 !== 0;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(paise / 100);
}

export function subtotalPaise(
  items: Array<{ pricePaise: number; qty: number }>,
): number {
  return items.reduce((total, item) => total + item.pricePaise * item.qty, 0);
}
