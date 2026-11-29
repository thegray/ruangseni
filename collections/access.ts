import type { Access, FieldAccess } from "payload";

export const isAdmin = (user: unknown) => (user as { role?: string } | null)?.role === "admin";

export const adminOnly: Access = ({ req }) => isAdmin(req.user);
export const adminField: FieldAccess = ({ req }) => isAdmin(req.user);
