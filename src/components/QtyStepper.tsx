interface QtyStepperProps {
  id: string;
  quantity: number;
  onChange: (quantity: number) => void;
}

export function QtyStepper({ id, quantity, onChange }: QtyStepperProps) {
  return (
    <div aria-label={`Quantity for ${id}`} className="qty-stepper">
      <button
        aria-label={`Decrease quantity for ${id}`}
        disabled={quantity <= 1}
        onClick={() => onChange(quantity - 1)}
        type="button"
      >
        −
      </button>
      <span aria-live="polite">{quantity}</span>
      <button
        aria-label={`Increase quantity for ${id}`}
        disabled={quantity >= 5}
        onClick={() => onChange(quantity + 1)}
        type="button"
      >
        +
      </button>
    </div>
  );
}
