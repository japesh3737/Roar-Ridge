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

  it("renders the landing page with the catalog", async () => {
    const { status, html } = await visit("/");
    expect(status).toBe(200);
    expect(html).toContain('id="catalog"');
    expect(html).toMatch(/Ascend to the (?:<!-- -->)?Luxury Vault/);
    expect(html).toContain("5,800 m");
  });

  it("renders the bag stub", async () => {
    const { status, html } = await visit("/bag");
    expect(status).toBe(200);
    expect(html).toContain("Your bag");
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
  it("offers no add-to-bag control and links the header bag to /bag", async () => {
    const { html } = await visit("/");
    expect(html).not.toMatch(/\b(to bag|shop the look|direct add|acquire|reserve|claim)\b/i);
    expect(html).toMatch(/<a[^>]+href="\/bag"[^>]*>/);
    expect(html).not.toMatch(/<button[^>]*>(?:(?!<\/button>).)*Bag \(/s);
  });
});

describe("landing page (BUILD_PLAN Phase 2)", () => {
  const sectionOrder = (html: string) =>
    [...html.matchAll(/<section[^>]*(?:aria-label="([^"]+)"|id="([^"]+)")/g)].map((m) => m[1] ?? m[2]);

  it("keeps the original sections in order: announcements, hero, houses, rail, catalog, chambers", async () => {
    const { html } = await visit("/");
    expect(sectionOrder(html)).toEqual(["Announcements", "hero", "Houses", "The wardrobe rail", "catalog", "vaults", "Cloth archive", "Runway"]);
  });

  it("makes the wordmark the only <h1>", async () => {
    const { html } = await visit("/");
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toMatch(/<h1[^>]*class="wordmark[^"]*"[^>]*>.*Roar &amp; Ridge.*<\/h1>/s);
  });

  it("renders every catalog card, hanger and marquee house as a link into a vault", async () => {
    const { html } = await visit("/");
    const catalog = html.slice(html.indexOf('id="catalog"'));
    const teaser = html.slice(html.indexOf('id="rail"'), html.indexOf('id="catalog"'));
    const marquee = html.slice(html.indexOf('aria-label="Houses"'), html.indexOf('id="rail"'));
    const houses = [...marquee.matchAll(/<a\s[^>]*>/g)].map((m) => m[0]);
    const cards = [...catalog.matchAll(/<a\s[^>]*class="card[^"]*"[^>]*>/g)].map((m) => m[0]);
    const hangers = [...teaser.matchAll(/<a\s[^>]*data-garment[^>]*>/g)].map((m) => m[0]);
    expect(cards.length).toBeGreaterThanOrEqual(16);
    expect(hangers).toHaveLength(10);
    expect(houses).toHaveLength(20); // two marquee copies; the second is out of the tab order
    for (const a of [...cards, ...hangers, ...houses]) expect(a).toMatch(/href="\/vault\//);
    expect(html).not.toMatch(/role="button"/);
  });

  it("seals Elite cards: no name, price or image of an Elite piece in the page", async () => {
    const { html } = await visit("/");
    expect(html.match(/data-sealed/g)?.length).toBeGreaterThanOrEqual(3);
    for (const secret of ["Cashmere Monolith", "Summit Carbon", "Ghost Knit", "$6,800", "$5,400", "$480"]) {
      expect(html).not.toContain(secret);
    }
    expect(html).toContain('href="/vault/elite?piece=sa-prototype-001"');
  });

  it("names fictional houses only: ten on the marquee, house tags on the hangers", async () => {
    const { html } = await visit("/");
    const marquee = html.slice(html.indexOf('aria-label="Houses"'), html.indexOf('id="rail"'));
    for (const name of ["Roar &amp; Ridge", "Maison Moraine", "Gable &amp; Tarn", "Icefall", "Terai Club", "Firn Studios", "Nocturne Col", "Still Air", "Dzo Works", "Cairn Paris"]) {
      expect(marquee).toContain(`>${name}<`);
    }
    expect(html).toContain("Curated capsule · 10 houses");
    expect(html).toContain("Brush the rail. Lift any piece.");
    expect(html).toMatch(/GABLE &amp; TARN · \$/);
  });

  it("links all four chamber tiles into their vaults, with price bands from tiers.json", async () => {
    const { html } = await visit("/");
    const chambers = html.slice(html.indexOf('id="vaults"'));
    for (const tier of ["executive", "premium", "luxury", "elite"]) expect(chambers).toContain(`href="/vault/${tier}"`);
    expect(chambers).toMatch(/\$1,000(?:<!-- -->)?<\/span> – <span[^>]*>\$5,000/);
    expect(chambers).toContain("Sealed");
  });

  it("uses at least three card footprints", async () => {
    const { html } = await visit("/");
    expect(new Set([...html.matchAll(/data-rhythm="(\w+)"/g)].map((m) => m[1])).size).toBeGreaterThanOrEqual(3);
  });

  it("filters the catalog by ?category=", async () => {
    const { html } = await visit("/?category=accessories");
    const catalog = html.slice(html.indexOf('id="catalog"'));
    expect(catalog).toContain("Storm Cap");
    expect(catalog).not.toContain("Khangri");
  });
});
