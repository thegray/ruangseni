import type { Access, FieldAccess } from "payload";

const role = (user: unknown) => (user as { role?: string } | null)?.role;

export const isSuperAdmin = (user: unknown) => role(user) === "superadmin";
/** Superadmins can do everything admins can. */
export const isAdmin = (user: unknown) => role(user) === "admin" || isSuperAdmin(user);

export const superAdminOnly: Access = ({ req }) => isSuperAdmin(req.user);
export const adminOnly: Access = ({ req }) => isAdmin(req.user);
export const adminField: FieldAccess = ({ req }) => isAdmin(req.user);
