import { accountant } from "./accountant";
import { dataEntry } from "./data-entry";
import type { Role } from "./types";

/** Add new roles here; each gets its own form at /apply/<slug>. Set `open: false` on a role to close it. */
export const ROLES: Role[] = [dataEntry, accountant];

export const OPEN_ROLES = ROLES.filter((r) => r.open !== false);

export function getRole(slug: string): Role | undefined {
  return ROLES.find((r) => r.slug === slug);
}
