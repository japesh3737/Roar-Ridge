import { Media } from "@/components/media/Media";
import { EditionMark } from "@/components/product/EditionMark";
import { Price } from "@/components/product/Price";
import { VaultLink } from "@/components/transition/VaultLink";
import type { VaultLinkOrigin } from "@/components/transition/vault-route";
import { VAULT_BY_ID } from "@/config/vaults";
import type { CardRhythm, ProductSummary } from "@/domain/types";
import "./cards.css";

export interface GarmentCardProps {
  product: ProductSummary;
  rhythm: CardRhythm;
  origin: VaultLinkOrigin;
  className?: string;
}

/** Media height is shared across a row: width follows the column span set by CatalogStream (--span). */
export const CARD_RATIO = "var(--span, 4) / 6";
const SIZES: Record<CardRhythm, string> = {
  oversized: "(min-width: 768px) 58vw, 100vw",
  editorial: "(min-width: 768px) 42vw, 100vw",
  technical: "(min-width: 768px) 33vw, 100vw",
};

/** A garment in the stream. The whole card is a link into its vault. No bag action (CLAUDE.md). */
export function GarmentCard({ product, rhythm, origin, className }: GarmentCardProps) {
  const vault = VAULT_BY_ID[product.tier];
  return (
    <VaultLink entry={product} origin={origin} className={`card ${className ?? ""}`}>
      <article className="card-body" data-rhythm={rhythm}>
        <Media
          image={product.image}
          ratio={CARD_RATIO}
          sizes={SIZES[rhythm]}
          placeholderLabel={`${product.line} · ${product.edition.label}`}
          className="card-media"
        />
        <div className="card-text">
          <p className="card-line type-label">{product.line}</p>
          <h3 className="card-name">{product.name}</h3>
          <dl className="card-facts">
            <div>
              <dt>Edition</dt>
              <dd>
                <EditionMark edition={product.edition} />
              </dd>
            </div>
            <div>
              <dt>Price</dt>
              <dd>
                <Price money={product.price} />
              </dd>
            </div>
          </dl>
          <p className="card-altitude type-data">
            <span aria-hidden="true">▲ </span>
            {vault.name} · {vault.elevation.label}
          </p>
        </div>
      </article>
    </VaultLink>
  );
}
