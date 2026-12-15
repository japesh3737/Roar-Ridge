"use client";

import { CoverflowCarousel, type CoverflowSlide } from "@/components/ui/coverflow-carousel";
import productsJson from "@/data/products.json";
import { formatMoney } from "@/domain/money";

const SLIDES: CoverflowSlide[] = productsJson.slice(0, 8).map((p) => {
  const img = p.media.images[0];
  return {
    src: img?.src ?? "",
    alt: img?.alt ?? p.name,
    title: p.name,
    subtitle: p.line,
    meta: [
      { label: "Price", value: formatMoney(p.price) },
      { label: "Edition", value: p.edition.label },
      ...(p.specs[0] ? [{ label: p.specs[0].label, value: p.specs[0].value }] : []),
    ],
  };
});

export default function CoverflowCarouselDemo() {
  return (
    <div className="w-full overflow-hidden bg-background py-6">
      <CoverflowCarousel slides={SLIDES} showCaption showNavigation showPagination />
    </div>
  );
}
