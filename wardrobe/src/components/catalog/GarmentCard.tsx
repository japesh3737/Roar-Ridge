import { ArrowUpRight } from "lucide-react";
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
  /** Display name of the piece's house, when it has one. */
  houseName?: string;
  className?: string;
}

/** Media height is shared across a row: width follows the column span set by CatalogStream (--span). */
export const CARD_RATIO = "var(--span, 4) / 6";
const SIZES: Record<CardRhythm, string> = {
  oversized: "(min-width: 768px) 58vw, 100vw",
  editorial: "(min-width: 768px) 42vw, 100vw",
  technical: "(min-width: 768px) 33vw, 100vw",
};

/**
 * A garment in the stream, with the original card's overlay, summary, spec strip and footer
 * (FEATURE_INVENTORY F17). The whole card is a link into its vault. No bag action (CLAUDE.md).
 */
export function GarmentCard({ product, rhythm, origin, houseName, className }: GarmentCardProps) {
  const vault = VAULT_BY_ID[product.tier];
  const specs = product.specs.slice(0, 3);
  return (
    <VaultLink entry={product} origin={origin} className={`card ${className ?? ""}`}>
      <article className="card-body" data-rhythm={rhythm}>
        <div className="card-frame">
          <Media
            image={product.image}
            ratio={CARD_RATIO}
            sizes={SIZES[rhythm]}
            placeholderLabel={`${product.line} · ${product.edition.label}`}
            className="card-media"
          />
          {/* Night tone re-binds ink to the light ramp over the photo; the scrim keeps text ≥ 4.5:1. */}
          <div className="card-overlay" data-tone="night">
            <div className="card-chips type-label">
              <span className="card-chip">
                <EditionMark edition={product.edition} />
              </span>
              <span className="card-chip">
                <span aria-hidden="true">▲ </span>
                {vault.name}
              </span>
            </div>
            <div className="card-title">
              <div>
                <p className="card-line type-label">
                  {houseName ? `${houseName} · ` : ""}
                  {vault.elevation.label}
                </p>
                <h3 className="card-name">{product.name}</h3>
              </div>
              <span className="card-price">
                <Price money={product.price} />
              </span>
            </div>
          </div>
        </div>
        <div className="card-text">
          {product.summary && <p className="card-summary">{product.summary}</p>}
          {specs.length > 0 && (
            <dl className="card-specs">
              {specs.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="card-foot type-label">
            <span>Ascend to the {vault.name}</span>
            <ArrowUpRight className="card-arrow" aria-hidden="true" />
          </p>
        </div>
      </article>
    </VaultLink>
  );
}
