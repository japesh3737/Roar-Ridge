// Renders each route on the server through React Router's static handler: real loaders, real components.
import { renderToString } from "react-dom/server";
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from "react-router";
import { describe, expect, it } from "vitest";
import { routes } from "@/app/routes";

const handler = createStaticHandler(routes);

async function visit(path: string) {
  const context = await handler.query(new Request(`http://localhost${path}`));
  if (context instanceof Response) {
    return { status: context.status, location: context.headers.get("Location"), html: "" };
  }
  const router = createStaticRouter(handler.dataRoutes, context);
  const html = renderToString(<StaticRouterProvider router={router} context={context} hydrate={false} />);
  return { status: context.statusCode, location: null, html };
}

describe("route map (ARCHITECTURE §4)", () => {
  it.each([
    ["/vault/executive", "Executive Vault"],
    ["/vault/premium", "Premium Vault"],
    ["/vault/luxury", "Luxury Vault"],
    ["/vault/elite", "Elite Vault"],
  ])("%s renders its vault heading", async (path, name) => {
    const { status, html } = await visit(path);
    expect(status).toBe(200);
    expect(html).toMatch(new RegExp(`<h1[^>]*>${name}</h1>`));
  });

  it("renders the landing page with hero, wardrobe rail, cloth archive, Explore button, and no header navbar", async () => {
    const { status, html } = await visit("/");
    expect(status).toBe(200);
    expect(html).toContain('id="hero"');
    expect(html).toContain('id="rail"');
    expect(html).toContain('id="archive"');
    expect(html).not.toContain('class="site-header');
    expect(html).toContain(">Explore<");
  });

  it("renders the bag stub", async () => {
    const { status, html } = await visit("/bag");
    expect(status).toBe(200);
    expect(html).toContain("Your bag");
  });

  it("renders the login page with AuthUI and fashion campaign video", async () => {
    const { status, html } = await visit("/login");
    expect(status).toBe(200);
    expect(html).toContain("Sign in to your account");
    expect(html).toContain("Continue with Google");
    expect(html).toContain("/videos/gemini_generated_video_3657b913.mp4");
    expect(html).not.toContain("astronaut");
  });

  it("unknown vault tier is a 404 with NotFound", async () => {
    const { status, html } = await visit("/vault/bogus");
    expect(status).toBe(404);
    expect(html).toContain("Off the map.");
  });

  it("unknown path renders NotFound (catch-all route)", async () => {
    expect((await visit("/no/such/page")).html).toContain("Off the map.");
  });

  it("/piece/:id redirects to the piece's vault", async () => {
    const { status, location } = await visit("/piece/gl-annapurna-parka");
    expect(status).toBe(302);
    expect(location).toBe("/vault/luxury?piece=gl-annapurna-parka");
  });

  it("/piece/:id for an unknown piece is a 404", async () => {
    expect((await visit("/piece/nope")).status).toBe(404);
  });

  it("redirects a piece opened in the wrong vault", async () => {
    const { status, location } = await visit("/vault/executive?piece=rl-the-stripe-coat");
    expect(status).toBe(302);
    expect(location).toBe("/vault/premium?piece=rl-the-stripe-coat");
  });

  it("shows an unknown ?piece unfocused instead of failing", async () => {
    expect((await visit("/vault/luxury?piece=nope")).status).toBe(200);
  });
});

describe("landing page has no bag actions (BUILD_PLAN Phase 1)", () => {
  it("offers no add-to-bag control on Home and links the vault header bag to /bag", async () => {
    const { html: homeHtml } = await visit("/");
    expect(homeHtml).not.toMatch(/\b(to bag|shop the look|direct add|acquire|reserve|claim)\b/i);
    const { html: vaultHtml } = await visit("/vault/executive");
    expect(vaultHtml).toMatch(/<a[^>]+href="\/bag"[^>]*>/);
    expect(vaultHtml).not.toMatch(/<button[^>]*>(?:(?!<\/button>).)*Bag \(/s);
  });
});

describe("landing page layout and navigation", () => {
  const sectionOrder = (html: string) =>
    [...html.matchAll(/<section[^>]*(?:aria-label="([^"]+)"|id="([^"]+)")/g)].map((m) => m[1] ?? m[2]);

  it("places Cloth archive directly below The wardrobe rail on Home without a navbar", async () => {
    const { html } = await visit("/");
    expect(sectionOrder(html)).toEqual(["hero", "Houses", "The wardrobe rail", "Cloth archive"]);
  });

  it("makes the wordmark the only <h1>", async () => {
    const { html } = await visit("/");
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toMatch(/<h1[^>]*class="wordmark[^"]*"[^>]*>.*Roar &amp; Ridge.*<\/h1>/s);
  });

  it("renders every hanger and marquee house as a link into a vault", async () => {
    const { html } = await visit("/");
    const teaser = html.slice(html.indexOf('id="rail"'), html.indexOf('id="archive"'));
    const marquee = html.slice(html.indexOf('aria-label="Houses"'), html.indexOf('id="rail"'));
    const houses = [...marquee.matchAll(/<a\s[^>]*>/g)].map((m) => m[0]);
    const hangers = [...teaser.matchAll(/<a\s[^>]*data-garment[^>]*>/g)].map((m) => m[0]);
    expect(hangers).toHaveLength(10);
    expect(houses).toHaveLength(20); // two marquee copies; the second is out of the tab order
    for (const a of [...hangers, ...houses]) expect(a).toMatch(/href="\/vault\//);
    expect(html).not.toMatch(/role="button"/);
  });

  it("names fictional houses only: ten on the marquee, house tags on the hangers", async () => {
    const { html } = await visit("/");
    const marquee = html.slice(html.indexOf('aria-label="Houses"'), html.indexOf('id="rail"'));
    for (const name of ["Roar &amp; Ridge", "Maison Moraine", "Gable &amp; Tarn", "Icefall", "Terai Club", "Firn Studios", "Nocturne Col", "Still Air", "Dzo Works", "Cairn Paris"]) {
      expect(marquee).toContain(`>${name}<`);
    }
    expect(html).toContain("Curated capsule · 10 houses");
    expect(html).toContain("Brush the rail. Lift any piece.");
    expect(html).toMatch(/GABLE &amp; TARN · ₹/);
  });

  it("renders CoverflowCarousel in Premium Vault and RunwayLookbook showcase in Luxury Vault", async () => {
    const premium = await visit("/vault/premium");
    expect(premium.status).toBe(200);
    expect(premium.html).toContain('aria-label="Premium Vault collection carousel"');
    expect(premium.html).toContain("4,100m · Alpine Ridge Coverflow");
    expect(premium.html).not.toContain('data-luxury-runway');

    const luxury = await visit("/vault/luxury");
    expect(luxury.status).toBe(200);
    expect(luxury.html).toContain('aria-label="Luxury Vault runway showcase"');
    expect(luxury.html).toContain("5,800m · High Glacier Runway");
    expect(luxury.html).toContain("Annapurna Expedition Parka");
    expect(luxury.html).not.toContain('aria-label="Premium Vault collection carousel"');
    expect(luxury.html).not.toContain("High Glacier Coverflow");
  });

  it("renders RunwayLookbook component cleanly", async () => {
    const { default: RunwayLookbook } = await import("@/components/ui/runway-lookbook");
    const html = renderToString(
      <RunwayLookbook
        looks={[
          {
            src: "/assets/products/gl-annapurna-parka/lookbook-1600.webp",
            alt: "Annapurna Expedition Parka",
            products: [{ name: "Annapurna Expedition Parka", price: "₹2,76,250", crop: { top: 0.04, bottom: 0.68 } }],
          },
        ]}
        title="5,800m · High Glacier"
        ariaLabel="Luxury Vault runway lookbook"
        loop={false}
      />,
    );
    expect(html).toContain('aria-label="Luxury Vault runway lookbook"');
    expect(html).toContain("5,800m · High Glacier");
    expect(html).toContain("Annapurna Expedition Parka");
  });

  it("renders FrostedFolderLookbook portal with only floating Explore button in Elite Vault", async () => {
    const elite = await visit("/vault/elite");
    expect(elite.status).toBe(200);
    expect(elite.html).toContain("Open archive");
    expect(elite.html).toContain("Summit");
    expect(elite.html).toContain("Prototype 001 · Cashmere Monolith");
    expect(elite.html).toContain("/assets/editorial/stripe-winter/editorial-1600.webp");
    expect(elite.html).toContain(">Explore<");
    expect(elite.html).not.toContain('class="site-header');
    expect(elite.html).not.toContain("Four-Vault Tiered Architecture");
    expect(elite.html).not.toContain("Sealed Summit Archive");
    expect(elite.html).not.toContain("Simulate Threshold");
  });

  it("renders FrostedFolderLookbook demo with local assets and gold defaults", async () => {
    const { default: FrostedFolderLookbookDemo } = await import("@/components/ui/frosted-folder-lookbook-demo");
    const html = renderToString(<FrostedFolderLookbookDemo />);
    expect(html).toContain("Open file");
    expect(html).toContain("Folio");
    expect(html).toContain("/assets/editorial/stripe-winter/editorial-1600.webp");
    expect(html).not.toContain("kedhar-components.pages.dev");
  });

  it("renders Explore button (without inline vault links) in the vault page navbar", async () => {
    const { html } = await visit("/vault/executive");
    const header = html.slice(html.indexOf("<header"), html.indexOf("</header>"));
    expect(header).toContain(">Explore<");
    expect(header).not.toContain('href="/vault/executive"');
  });
});
