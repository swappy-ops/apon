import catalogueData from "../src/data/catalogue.json";

export type MerchandisingGroup = "Everyday" | "Festive";
export type ImageKind = "photo" | "ai";
export type PatternKind = "researched" | "provisional";
export type Availability = "awaiting-supplier-confirmation";

export interface CatalogueImage {
  src: string;
  alt: string;
  kind: ImageKind;
}

interface ColourwaySource {
  id: string;
  name: string;
  colour: string;
  swatch: string;
  /** What the supplier charges for this colourway, in paise. Never shown to a customer. */
  sourcePricePaise: number;
  availability: Availability;
  images: CatalogueImage[];
}

interface PatternSource {
  id: string;
  name: string;
  kind: PatternKind;
  group: MerchandisingGroup;
  slug: string;
  summary: string;
  story: string;
  artNote: string;
  storySourceLabel: string;
  storySourceUrl: string;
  colourways: ColourwaySource[];
}

/**
 * The storefront's selling price, kept separate from the supplier cost on each
 * colourway. `confirmed` records whether the seller has signed the amount off;
 * until it is true the UI says the price is confirmed before payment.
 */
interface PricingSource {
  sellingPricePaise: number;
  confirmed: boolean;
  note: string;
}

/** One purchasable SKU: a single colourway of a pattern. */
export interface Colourway extends ColourwaySource {
  patternId: string;
  patternName: string;
  patternKind: PatternKind;
  group: MerchandisingGroup;
  /** The selling price in paise: the pricing block, not the supplier cost. */
  pricePaise: number;
  priceConfirmed: boolean;
  prototype: true;
  displayName: string;
  image: string;
  imageAlt: string;
  imageKind: ImageKind;
  story: string;
  artNote: string;
  storySourceLabel: string;
  storySourceUrl: string;
}

/** A pattern: the parent card on the storefront, holding its colourways. */
export interface Pattern extends Omit<PatternSource, "colourways"> {
  colourways: Colourway[];
}

/** Supplier cost plus the A-1.01 markup. Kept for reference and server parity. */
export function priceWithMarkup(sourcePricePaise: number): number {
  return Math.round((sourcePricePaise * 101) / 100);
}

const source = catalogueData as { patterns: PatternSource[]; pricing?: Partial<PricingSource> };

export const pricing: PricingSource = {
  sellingPricePaise: 165000,
  confirmed: false,
  note: "The requested selling price is ₹1,650 per saree and is confirmed with the seller before payment.",
  ...source.pricing,
};

export const patterns: Pattern[] = source.patterns.map((pattern) => ({
  ...pattern,
  colourways: pattern.colourways.map((colourway) => {
    const [image, ...gallery] = colourway.images;
    return {
      ...colourway,
      patternId: pattern.id,
      patternName: pattern.name,
      patternKind: pattern.kind,
      group: pattern.group,
      pricePaise: pricing.sellingPricePaise,
      priceConfirmed: pricing.confirmed,
      prototype: true as const,
      displayName: `${pattern.name} · ${colourway.name}`,
      image: image.src,
      imageAlt: image.alt,
      imageKind: image.kind,
      images: [image, ...gallery],
      story: pattern.story,
      artNote: pattern.artNote,
      storySourceLabel: pattern.storySourceLabel,
      storySourceUrl: pattern.storySourceUrl,
    };
  }),
}));

/** Every colourway, flattened. The bag and order flow work in colourway ids. */
export const catalogue: Colourway[] = patterns.flatMap((pattern) => pattern.colourways);

/** Kept for the components that still speak in products: a product is a colourway. */
export type Product = Colourway;

const patternById = new Map(patterns.map((pattern) => [pattern.id, pattern]));
const colourwayById = new Map(catalogue.map((colourway) => [colourway.id, colourway]));

export function getPattern(id: string): Pattern | undefined {
  return patternById.get(id);
}

export function getColourway(id: string): Colourway | undefined {
  return colourwayById.get(id);
}

/** Resolves either a pattern id or a colourway id to its pattern. */
export function getPatternFor(id: string): Pattern | undefined {
  return patternById.get(id) ?? (colourwayById.get(id) ? patternById.get(colourwayById.get(id)!.patternId) : undefined);
}

export function getProduct(id: string): Colourway | undefined {
  return colourwayById.get(id);
}
