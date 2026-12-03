import productData from "../src/data/products.json";

interface ProductSource {
  id: string;
  name: string;
  sourcePricePaise: number;
  colour: string;
  swatch: string;
  image?: string;
}

export interface Product {
  id: string;
  name: string;
  pricePaise: number;
  colour: string;
  swatch: string;
  image?: string;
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
