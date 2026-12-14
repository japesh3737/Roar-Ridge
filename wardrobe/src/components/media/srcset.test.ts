import { describe, expect, it } from "vitest";
import { srcSetFor } from "./srcset";

const img = { alt: "", height: 2000, role: "product" as const };

describe("srcSetFor", () => {
  it("lists every generated width up to the image's own width", () => {
    expect(srcSetFor({ ...img, src: "/assets/products/a/product-1600.webp", width: 1600 })).toBe(
      "/assets/products/a/product-480.webp 480w, /assets/products/a/product-960.webp 960w, /assets/products/a/product-1600.webp 1600w",
    );
    expect(srcSetFor({ ...img, src: "/assets/products/a/product-960.webp", width: 960 })).toBe(
      "/assets/products/a/product-480.webp 480w, /assets/products/a/product-960.webp 960w",
    );
  });

  it("builds the AVIF set from the same convention", () => {
    expect(srcSetFor({ ...img, src: "/assets/editorial/a/editorial-960.webp", width: 960 }, "avif")).toBe(
      "/assets/editorial/a/editorial-480.avif 480w, /assets/editorial/a/editorial-960.avif 960w",
    );
  });

  it("gives no srcset for names outside the convention", () => {
    expect(srcSetFor({ ...img, src: "/assets/other.jpg", width: 1600 })).toBeUndefined();
    expect(srcSetFor({ ...img, src: "/assets/other.jpg", width: 1600 }, "avif")).toBeUndefined();
  });
});
