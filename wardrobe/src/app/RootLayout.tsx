import * as React from "react";
import { Outlet, ScrollRestoration, useLoaderData } from "react-router";
import type { RootOutletContext } from "@/app/root-context";
import { AnnouncementBar } from "@/components/shell/AnnouncementBar";
import { BagButton } from "@/components/shell/BagButton";
import { SiteHeader } from "@/components/shell/SiteHeader";
import { SITE } from "@/config/site";
import type { Announcement } from "@/domain/types";
import { api } from "@/services/api";

export default function RootLayout() {
  const { announcements } = (useLoaderData() as { announcements?: Announcement[] } | undefined) ?? {};
  const [bagCount, setBagCount] = React.useState(0);

  const addToBag = React.useCallback(async (variantId: string) => {
    const bag = await api.addToBag(variantId, 1);
    setBagCount(bag.lines.reduce((n, l) => n + l.qty, 0));
  }, []);

  return (
    <div className="min-h-screen bg-surface text-ink">
      <AnnouncementBar items={announcements ?? []} />
      <SiteHeader links={[...SITE.nav]} right={<BagButton count={bagCount} />} />
      <main>
        <Outlet context={{ addToBag, bagCount } satisfies RootOutletContext} />
      </main>
      <ScrollRestoration />
    </div>
  );
}
