export const SITE = {
  name: "Roar & Ridge",
  title: "Roar & Ridge",
  /** Everest summit, shown in the announcement bar (original build). */
  coordinates: "27.9881° N · 86.9250° E",
  /** The six original menu links, in the original order; each lands on a landing section. */
  nav: [
    { label: "Film", href: "/#hero" },
    { label: "Catalog", href: "/#catalog" },
    { label: "Vaults", href: "/#vaults" },
    { label: "Wardrobe", href: "/#rail" },
    { label: "Archive", href: "/#archive" },
    { label: "Runway", href: "/#runway" },
  ],
} as const;
