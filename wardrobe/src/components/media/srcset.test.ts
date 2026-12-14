import { describe, expect, it } from "vitest";
import { srcSetFor } from "./srcset";

const img = { alt: "", height: 2000, role: "product" as const };

describe("srcSetFor", () => {
  it("lists every generated width up to the image's own width", () => {
    expect(srcSetFor({ ...img, src: "/media/products/a/product-1600.webp", width: 1600 })).toBe(
      "/media/products/a/product-480.webp 480w, /media/products/a/product-960.webp 960w, /media/products/a/product-1600.webp 1600w",
    );
    expect(srcSetFor({ ...img, src: "/media/products/a/product-960.webp", width: 960 })).toBe(
      "/media/products/a/product-480.webp 480w, /media/products/a/product-960.webp 960w",
    );
  });

  it("gives no srcset for names outside the convention", () => {
    expect(srcSetFor({ ...img, src: "/media/other.jpg", width: 1600 })).toBeUndefined();
  });
});
