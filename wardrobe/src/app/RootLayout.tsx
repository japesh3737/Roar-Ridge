import * as React from "react";
import { ShoppingBag } from "lucide-react";
import { Link, Outlet, ScrollRestoration, useNavigate } from "react-router";
import type { RootOutletContext } from "@/app/root-context";
import { SnowLeopardEmblem } from "@/components/brand/SnowLeopardEmblem";
import { EditorialAnnouncementBar } from "@/components/shell/AnnouncementBar";
import FolioFoldMenu from "@/components/shell/FolioFoldMenu";
import { SITE } from "@/config/site";
import { api } from "@/services/api";

export default function RootLayout() {
  const navigate = useNavigate();
  const [bagCount, setBagCount] = React.useState(0);

  const addToBag = React.useCallback(async (variantId: string) => {
    const bag = await api.addToBag(variantId, 1);
    setBagCount(bag.lines.reduce((n, l) => n + l.qty, 0));
  }, []);

  return (
    <FolioFoldMenu
      brand={
        <span className="inline-flex items-center gap-2.5">
          <SnowLeopardEmblem className="size-5" />
          <span>{SITE.name}</span>
        </span>
      }
      links={[...SITE.nav]}
      rightAction={
        <Link
          to="/bag"
          className="inline-flex h-[38px] items-center gap-1.5 rounded-full border border-border/40 px-4 text-xs font-medium transition hover:bg-background hover:text-foreground"
        >
          <ShoppingBag className="size-3.5" aria-hidden="true" />
          <span>Bag ({bagCount})</span>
        </Link>
      }
    >
      <div className="min-h-screen bg-background text-foreground">
        <EditorialAnnouncementBar onOpenVaults={() => navigate("/vault/executive")} />
        <Outlet context={{ addToBag, bagCount } satisfies RootOutletContext} />
      </div>
      <ScrollRestoration />
    </FolioFoldMenu>
  );
}
