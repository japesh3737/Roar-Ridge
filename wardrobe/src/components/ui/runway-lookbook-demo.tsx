import RunwayLookbook, { type RunwayLook } from "@/components/ui/runway-lookbook";
import productsJson from "@/data/products.json";
import runwayJson from "@/data/runway.json";
import { formatMoney } from "@/domain/money";
import type { Money } from "@/domain/types";

type RunwayEntry = {
  image: string;
  alt: string;
  products: ({ productId: string; crop: { top: number; bottom: number; x?: number } } | {
    name: string;
    price: Money;
    crop: { top: number; bottom: number; x?: number };
  })[];
};

const PRODUCTS_BY_ID = new Map(productsJson.map((p) => [p.id, p]));

const looks: RunwayLook[] = (runwayJson as RunwayEntry[]).map((entry) => ({
  src: entry.image,
  alt: entry.alt,
  products: entry.products.flatMap((item) => {
    if ("productId" in item) {
      const p = PRODUCTS_BY_ID.get(item.productId);
      return p ? [{ name: p.name, price: formatMoney(p.price), crop: item.crop }] : [];
    }
    return [{ name: item.name, price: formatMoney(item.price), crop: item.crop }];
  }),
}));

export default function RunwayLookbookDemo() {
  return <RunwayLookbook looks={looks} />;
}
