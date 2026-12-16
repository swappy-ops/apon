interface QtyStepperProps {
  name: string;
  quantity: number;
  onChange: (quantity: number) => void;
}

export function QtyStepper({ name, quantity, onChange }: QtyStepperProps) {
  return (
    <div aria-label={`Quantity for ${name}`} className="qty-stepper" role="group">
      <button
        aria-label={`Decrease quantity of ${name}`}
        disabled={quantity <= 1}
        onClick={() => onChange(quantity - 1)}
        type="button"
      >
        −
      </button>
      <span aria-live="polite">{quantity}</span>
      <button
        aria-label={`Increase quantity of ${name}`}
        disabled={quantity >= 5}
        onClick={() => onChange(quantity + 1)}
        type="button"
      >
        +
      </button>
    </div>
  );
}
