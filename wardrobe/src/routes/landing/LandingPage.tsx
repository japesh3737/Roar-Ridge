import * as React from "react";
import { ShoppingBag, Sparkles } from "lucide-react";
import FolioFoldMenu, { type FoldLink } from "@/components/shell/FolioFoldMenu";
import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
import { EditorialAnnouncementBar } from "@/components/shell/AnnouncementBar";
import HeroScrollFrames from "@/routes/landing/HeroScrollFrames";
import ClothingRailHero from "@/routes/landing/ClothingRail";
import CatalogStream from "@/components/catalog/CatalogStream";
import VaultChambers from "@/routes/vault/VaultChambers";
import VaultTransitionOverlay from "@/components/transition/VaultTransitionOverlay";
import ClothWorksGallery from "@/routes/vault/luxury/ClothCarousel";
import RunwayLookbook from "@/routes/vault/premium/Lookbook";
import { EDITORIAL_WORKS, POPULAR_BRANDS, RUNWAY_LOOKS, WARDROBE_ITEMS } from "@/data/wardrobe";
import { evaluateVaultTier, type CatalogGarment, type VaultTierId } from "@/data/vaults";

const MENU_LINKS: FoldLink[] = [
  { label: "Film", href: "#hero" },
  { label: "Catalog", href: "#catalog" },
  { label: "Vaults", href: "#vaults" },
  { label: "Wardrobe", href: "#rail" },
  { label: "Archive", href: "#archive" },
  { label: "Runway", href: "#runway" },
];

export function App() {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [cycleIndex, setCycleIndex] = React.useState(0);
  const [bagCount, setBagCount] = React.useState(0);
  const [lastAdded, setLastAdded] = React.useState<string | null>(null);
  const [activeVault, setActiveVault] = React.useState<VaultTierId>("executive");
  const [routedGarment, setRoutedGarment] = React.useState<CatalogGarment | null>(null);
  const [transitioningTier, setTransitioningTier] = React.useState<VaultTierId | null>(null);
  const [isTransitioning, setIsTransitioning] = React.useState(false);

  React.useEffect(() => {
    if (activeIndex !== null) return;
    const id = window.setInterval(() => {
      setCycleIndex((i) => (i + 1) % POPULAR_BRANDS.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, [activeIndex]);

  const activeItem = activeIndex !== null ? WARDROBE_ITEMS[activeIndex] : null;
  const activeBrand = activeItem ? activeItem.brand : POPULAR_BRANDS[cycleIndex];

  const handleAddToBag = () => {
    const item = activeItem ?? WARDROBE_ITEMS[0];
    setBagCount((c) => c + 1);
    setLastAdded(item.name);
    window.setTimeout(() => setLastAdded(null), 1800);
  };

  const handleRouteToVault = (garment: CatalogGarment) => {
    const tier = evaluateVaultTier(garment.price);
    setRoutedGarment(garment);
    setTransitioningTier(tier);
    setIsTransitioning(true);

    window.setTimeout(() => {
      setActiveVault(tier);
      setIsTransitioning(false);
      document.getElementById("vaults")?.scrollIntoView({ behavior: "smooth" });
    }, 900);
  };

  const handleAddVaultGarment = (garment: CatalogGarment) => {
    setBagCount((c) => c + 1);
    setLastAdded(garment.name);
    window.setTimeout(() => setLastAdded(null), 1800);
  };

  return (
    <FolioFoldMenu
      brand={
        <span className="inline-flex items-center gap-2.5">
          <SnowLeopardEmblem className="size-5 text-white" />
          <span>Roar &amp; Ridge</span>
        </span>
      }
      links={MENU_LINKS}
      accent="#9b0b1e"
      rightAction={
        <button
          type="button"
          onClick={handleAddToBag}
          className="inline-flex h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-medium text-white transition hover:bg-white hover:text-black"
        >
          <ShoppingBag className="size-3.5" />
          <span>Bag ({bagCount})</span>
        </button>
      }
    >
      <div className="min-h-screen bg-background text-foreground">
        {/* Announcement & Editorial Bar */}
        <EditorialAnnouncementBar
          onOpenVaults={() =>
            document.getElementById("vaults")?.scrollIntoView({ behavior: "smooth" })
          }
        />

        {/* Scroll-Driven Leopard / Tiger Video Frame Sequence */}
        <HeroScrollFrames />

        {/* Kinetic Brand Name Animation Banner */}
        <section className="border-b border-border bg-neutral-950 text-neutral-100">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-7 sm:flex-row">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-neutral-400">
              <Sparkles className="size-3.5 text-red-500" />
              <span>{activeItem ? "On the hanger" : "Featured house"}</span>
            </div>

            <div className="h-12 overflow-hidden text-center sm:text-right">
              <p
                key={activeBrand}
                className="animate-brand-word text-3xl font-black uppercase tracking-[0.14em] text-white sm:text-4xl"
              >
                {activeBrand}
              </p>
            </div>
          </div>

          {/* Continuous Brand Marquee */}
          <div className="overflow-hidden border-t border-neutral-800/90 py-2.5">
            <div className="animate-brand-marquee text-[11px] font-semibold uppercase tracking-[0.26em] text-neutral-400">
              {[...POPULAR_BRANDS, ...POPULAR_BRANDS].map((brand, idx) => (
                <span
                  key={`${brand}-${idx}`}
                  className={`mx-6 transition-colors ${brand === activeBrand ? "text-white" : ""}`}
                >
                  {brand}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Clothing Rail Wardrobe */}
        <main id="rail">
          <ClothingRailHero
            items={WARDROBE_ITEMS}
            hanger="wood"
            autoplay
            eyebrow="Curated Capsule · 10 Houses"
            heading="Brush the rail. Lift any piece."
            caption="Hover or drag a hanger to turn it forward. Click to inspect front & back."
            onActiveChange={setActiveIndex}
            action={
              <button
                type="button"
                onClick={handleAddToBag}
                className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-2.5 text-sm font-medium text-background shadow-sm outline-none transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <ShoppingBag className="size-4" />
                <span>{lastAdded ? `Added ${lastAdded}` : `Add ${activeItem ? activeItem.brand : "ROAR & RIDGE"} to bag`}</span>
              </button>
            }
          />
        </main>

        {/* Below-the-Fold Continuous Catalog Stream with Pricing-Based Smart Routing */}
        <CatalogStream onRouteToVault={handleRouteToVault} />

        {/* Four-Vault Tiered Architecture */}
        <VaultChambers
          activeVault={activeVault}
          selectedGarment={routedGarment}
          onSelectVault={setActiveVault}
          onAddToBag={handleAddVaultGarment}
        />

        {/* Animated Ascent Transition Choreography */}
        <VaultTransitionOverlay
          garment={routedGarment}
          targetTier={transitioningTier}
          active={isTransitioning}
        />

        {/* Three.js Cloth Works Editorial Gallery */}
        <section id="archive" className="border-t border-border pt-14">
          <ClothWorksGallery
            height="92svh"
            works={EDITORIAL_WORKS}
            autoPlay
            links={[
              { label: "Wardrobe", href: "#rail" },
              { label: "Cloth Archive", href: "#archive", active: true },
            ]}
          />
        </section>

        {/* GSAP ScrollTrigger Runway Lookbook */}
        <section id="runway" className="border-t border-border pt-14">
          <RunwayLookbook
            looks={RUNWAY_LOOKS}
            brand="Roar & Ridge"
            title="Runway · 2026"
            blurb="Scroll through the depth-queued runway lineup across Roar & Ridge, Balenciaga, Saint Laurent, Burberry, and Acne Studios."
            cartCount={bagCount}
            loop={false}
            scrollPerLook={0.45}
            onShopLook={() => setBagCount((c) => c + 1)}
          />
        </section>
      </div>
    </FolioFoldMenu>
  );
}

export default App;
