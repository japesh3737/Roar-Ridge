export const SITE = {
  name: "Roar & Ridge",
  title: "Roar & Ridge",
  /** Everest summit, shown in the announcement bar (original build). */
  coordinates: "27.9881° N · 86.9250° E",
  /** The four tiered vaults displayed directly in the top navigation bar. */
  nav: [
    { label: "Executive", href: "/vault/executive" },
    { label: "Premium", href: "/vault/premium" },
    { label: "Luxury", href: "/vault/luxury" },
    { label: "Elite", href: "/vault/elite" },
  ],
} as const;
