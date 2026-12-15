import { describe, expect, it } from "vitest";
import { loginHref, safeRedirectTarget } from "@/state/auth";

describe("auth redirect helpers", () => {
  it("preserves safe internal paths", () => {
    expect(safeRedirectTarget("/vault/executive?piece=p1")).toBe("/vault/executive?piece=p1");
    expect(loginHref("/vault/luxury?piece=gl-annapurna-parka")).toBe(
      "/login?redirect=%2Fvault%2Fluxury%3Fpiece%3Dgl-annapurna-parka",
    );
  });

  it("rejects empty or external redirect targets", () => {
    expect(safeRedirectTarget(undefined)).toBe("/");
    expect(safeRedirectTarget("https://evil.example")).toBe("/");
    expect(safeRedirectTarget("//evil.example")).toBe("/");
    expect(loginHref("https://evil.example")).toBe("/login");
  });
});
