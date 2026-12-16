import productData from "../src/data/products.json";

export type MerchandisingGroup = "Everyday" | "Festive";

interface ProductSource {
  id: string;
  name: string;
  group: MerchandisingGroup;
  story: string;
  artNote: string;
  storySourceLabel: string;
  storySourceUrl: string;
  prototype: boolean;
  sourcePricePaise: number;
  colour: string;
  swatch: string;
  image?: string;
  imageAlt?: string;
}

export interface Product {
  id: string;
  name: string;
  group: MerchandisingGroup;
  story: string;
  artNote: string;
  storySourceLabel: string;
  storySourceUrl: string;
  prototype: boolean;
  pricePaise: number;
  colour: string;
  swatch: string;
  image?: string;
  imageAlt?: string;
}

export function priceWithMarkup(sourcePricePaise: number): number {
  return Math.round((sourcePricePaise * 101) / 100);
}

export const catalogue: Product[] = (productData as ProductSource[]).map(
  ({ sourcePricePaise, ...product }) => ({
    ...product,
    pricePaise: priceWithMarkup(sourcePricePaise),
  }),
);
export const productById = new Map(catalogue.map((product) => [product.id, product]));

export function getProduct(id: string): Product | undefined {
  return productById.get(id);
}
