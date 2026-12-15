// Licensed package price ranges (Level I–II), from design-reference/README.md and
// "Timaci Packages & Pricing.html". These are a RECOMMENDATION: Anna has open decisions
// on pricing. Nothing here takes payments; it only bounds what a coach can set.

export type Package = {
  id: string;
  name: string;
  min: number;
  max: number;
  /** "month" for subscriptions */
  per?: "month";
  sessions: string;
};

/** Business rules (CLAUDE.md): nothing priced in the dead zone; subscriptions at most $199/month. */
export const DEAD_ZONE = { above: 200, below: 1000 } as const;
export const MAX_MONTHLY = 199;

export const PACKAGES: Package[] = [
  { id: "strategy", name: "Strategy Session", min: 150, max: 200, sessions: "1 session · 45–60 min" },
  { id: "clarity", name: "Clarity", min: 1195, max: 1495, sessions: "3 sessions" },
  { id: "foundation", name: "Foundation", min: 2800, max: 3600, sessions: "8 sessions" },
  { id: "launch", name: "Foundation + Launch", min: 4200, max: 5400, sessions: "12 sessions" },
  { id: "complete", name: "Complete", min: 6800, max: 8500, sessions: "20 sessions" },
  { id: "vip", name: "VIP Matchmaking", min: 14999, max: 19999, sessions: "20 sessions + introductions" },
  { id: "couples", name: "Couples Alignment", min: 2400, max: 2995, sessions: "6–8 sessions" },
  { id: "circle", name: "Timaci Circle", min: 149, max: 199, per: "month", sessions: "Monthly membership" },
];

export const packageById = (id: string) => PACKAGES.find((p) => p.id === id);

/** A price is allowed if it is outside the dead zone, and monthly prices stay at or under $199. */
export function priceAllowed(price: number, per?: "month") {
  if (!Number.isFinite(price) || price <= 0) return false;
  if (per === "month") return price <= MAX_MONTHLY;
  return price <= DEAD_ZONE.above || price >= DEAD_ZONE.below;
}

/** Snaps a requested price into the package's licensed range (whole dollars). */
export function clampPrice(pkg: Package, price: unknown) {
  const n = typeof price === "number" ? price : Number(price);
  if (!Number.isFinite(n)) return pkg.min;
  return Math.min(pkg.max, Math.max(pkg.min, Math.round(n)));
}

export const priceStep = (pkg: Package) => (pkg.max < 1000 ? 5 : 25);
export const formatPrice = (pkg: Package, price: number) => "$" + price.toLocaleString("en-US") + (pkg.per === "month" ? "/mo" : "");

/** Coach's package settings: which are offered, at what price. */
export type PackageSettings = Record<string, { on: boolean; price: number }>;

export const DEFAULT_PACKAGES: PackageSettings = Object.fromEntries(
  PACKAGES.map((p) => [p.id, { on: ["strategy", "clarity", "foundation"].includes(p.id), price: p.min }]),
);

/** Validates untrusted settings: known packages only, prices clamped into range. */
export function sanitizePackages(raw: unknown): PackageSettings {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<string, { on?: unknown; price?: unknown }>;
  return Object.fromEntries(
    PACKAGES.map((p) => {
      const v = input[p.id] ?? {};
      return [p.id, { on: v.on === true, price: clampPrice(p, v.price ?? DEFAULT_PACKAGES[p.id].price) }];
    }),
  );
}
