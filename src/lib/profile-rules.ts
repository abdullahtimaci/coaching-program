// Directory profile completeness, shared by the builder (browser) and publishing (server).
import { PACKAGES, type PackageSettings } from "./pricing";

export type ProfileFields = { headline: string; niche: string; story: string; packages: PackageSettings };

export const MIN_PACKAGES = 3;

/** The five things a complete profile needs. 100% requires all of them, including the photo. */
export function profileChecklist(p: ProfileFields, hasPhoto: boolean) {
  const filled = (s: string) => s.trim().length > 10;
  const offered = PACKAGES.filter((x) => p.packages[x.id]?.on).length;
  const items = [
    { key: "photo", label: "Profile photo", done: hasPhoto },
    { key: "headline", label: "Headline", done: filled(p.headline) },
    { key: "niche", label: "Who you serve", done: filled(p.niche) },
    { key: "story", label: "Your story", done: filled(p.story) },
    { key: "packages", label: `At least ${MIN_PACKAGES} packages offered`, done: offered >= MIN_PACKAGES },
  ];
  const done = items.filter((i) => i.done).length;
  return { items, done, total: items.length, percent: Math.round((done / items.length) * 100), complete: done === items.length };
}

/** True when the saved draft differs from what was last published. */
export function hasUnpublishedChanges(draft: ProfileFields, published: (ProfileFields & { photoUrl?: string | null }) | null, photoUrl: string | null) {
  if (!published) return true;
  const pick = (x: ProfileFields) => JSON.stringify([x.headline, x.niche, x.story, PACKAGES.map((p) => [p.id, x.packages[p.id]?.on, x.packages[p.id]?.price])]);
  return pick(draft) !== pick(published) || (published.photoUrl ?? null) !== photoUrl;
}
