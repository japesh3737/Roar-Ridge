import { ArrowUpRight, Lock } from "lucide-react";
import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
import { VaultLink } from "@/components/transition/VaultLink";
import { CARD_RATIO } from "@/components/catalog/GarmentCard";
import { VAULT_BY_ID } from "@/config/vaults";
import type { SealedProduct } from "@/domain/types";
import "./cards.css";

export interface SealedCardProps {
  entry: SealedProduct;
  className?: string;
}


/** An Elite piece for a locked visitor: edition and lock mark only. No name, price or image exists here. */
export function SealedCard({ entry, className }: SealedCardProps) {
  const vault = VAULT_BY_ID.elite;
  return (
    <VaultLink entry={entry} origin="catalog" className={`card ${className ?? ""}`}>
      <article className="card-body" data-rhythm={entry.card.rhythm} data-sealed="">
        <div
          data-tone="night"
          className="card-media grain relative flex items-center justify-center bg-surface text-ink-muted"
          style={{ aspectRatio: CARD_RATIO }}
        >
          <SnowLeopardEmblem className="size-12" />
        </div>
        <div className="card-text">
          <p className="card-line type-label">
            <Lock className="mr-1.5 inline size-3.5 align-[-2px]" aria-hidden="true" />
            Sealed
          </p>
          <h3 className="card-name">{entry.edition.label}</h3>
          <p className="card-foot type-label">
            <span>
              <span aria-hidden="true">▲ </span>
              {vault.name} · {vault.elevation.label} · Clearance required
            </span>
            <ArrowUpRight className="card-arrow" aria-hidden="true" />
          </p>
        </div>
      </article>
    </VaultLink>
  );
}
