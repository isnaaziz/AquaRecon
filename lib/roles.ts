import type { Role } from "@/types/database";

const EDITOR_ROLES: Role[] = ["admin", "manager", "supervisor"];

export function canEdit(role: Role): boolean {
  return EDITOR_ROLES.includes(role);
}

export function isAdmin(role: Role): boolean {
  return role === "admin";
}
