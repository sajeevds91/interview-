import { accountant } from "./accountant";
import { dataEntry } from "./data-entry";
import type { Role } from "./types";

/** All roles, including closed ones (their candidates stay in the dashboard). Each open role has a form at /apply/<slug>. */
export const ROLES: Role[] = [dataEntry, accountant];

export const OPEN_ROLES = ROLES.filter((r) => r.active);

export function getRole(slug: string): Role | undefined {
  return ROLES.find((r) => r.slug === slug);
}
