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
    expect(html).toContain("Opens the Luxury Vault");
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
