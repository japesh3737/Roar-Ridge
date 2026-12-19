import * as React from "react";
import { Outlet, useLoaderData, useLocation, useParams } from "react-router";
import type { RootOutletContext } from "@/app/root-context";
import { AnnouncementBar } from "@/components/shell/AnnouncementBar";
import { BagButton } from "@/components/shell/BagButton";
import { ExploreVaults } from "@/components/shell/ExploreVaults";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { SITE } from "@/config/site";
import { isTierId } from "@/config/vaults";
import type { Announcement } from "@/domain/types";
import { api } from "@/services/api";

export default function RootLayout() {
  const { announcements } = (useLoaderData() as { announcements?: Announcement[] } | undefined) ?? {};
  const { pathname } = useLocation();
  const { tier } = useParams();
  const activeVault = isTierId(tier) ? tier : undefined;
  const isLanding = pathname === "/";
  const isLogin = pathname === "/login";
  const isElitePortal = activeVault === "elite";
  const [bagCount, setBagCount] = React.useState(0);

  const addToBag = React.useCallback(async (variantId: string) => {
    const bag = await api.addToBag(variantId, 1);
    setBagCount(bag.lines.reduce((n, l) => n + l.qty, 0));
  }, []);

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div data-vault={activeVault} className="min-h-screen bg-surface text-ink">
      {!isLanding && !isLogin && (
        isElitePortal ? (
          <ExploreVaults variant="floating" />
        ) : (
          <>
            <AnnouncementBar items={announcements ?? []} />
            <SiteHeader links={[...SITE.nav]} right={<BagButton count={bagCount} />} />
          </>
        )
      )}
      <main>
        <Outlet context={{ addToBag, bagCount } satisfies RootOutletContext} />
      </main>
    </div>
  );
}
