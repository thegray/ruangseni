import type { Access, CollectionConfig } from "payload";
import { adminField, adminOnly, isAdmin, isSuperAdmin } from "./access";

// Admins see and manage every account except superadmins', so they cannot take one over by changing its email or password.
const belowSuperAdmin: Access = ({ req }) =>
  isSuperAdmin(req.user) || (isAdmin(req.user) && { role: { not_equals: "superadmin" } });
// A member only has their own account.
const belowSuperAdminOrSelf: Access = (args) =>
  belowSuperAdmin(args) || (args.req.user ? { id: { equals: args.req.user.id } } : false);

/** Everyone who can log in: superadmins (also see private files), admins (run Ruang20) and members (accepted artists). */
export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  admin: { useAsTitle: "email", defaultColumns: ["email", "name", "role"] },
  access: {
    // Accounts are created by admins (e.g. after accepting a registration), never by public sign-up.
    create: adminOnly,
    read: belowSuperAdminOrSelf,
    update: belowSuperAdminOrSelf,
    delete: belowSuperAdmin,
    unlock: belowSuperAdmin,
  },
  hooks: {
    beforeChange: [
      // The very first account (created from /admin on an empty database) is always a superadmin.
      async ({ data, operation, req }) => {
        if (operation === "create") {
          const { totalDocs } = await req.payload.count({ collection: "users", overrideAccess: true, req });
          if (totalDocs === 0) data.role = "superadmin";
        }
        return data;
      },
    ],
  },
  fields: [
    { name: "name", type: "text" },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "member",
      options: [
        { label: "Superadmin", value: "superadmin" },
        { label: "Admin", value: "admin" },
        { label: "Member", value: "member" },
      ],
      // Checked on the server too: only a superadmin (or a script, which has no user) can grant superadmin.
      filterOptions: ({ options, req }) =>
        !req.user || isSuperAdmin(req.user)
          ? options
          : options.filter((o) => (typeof o === "string" ? o : o.value) !== "superadmin"),
      saveToJWT: true,
      // Members can see their role but never change it.
      access: { create: adminField, update: adminField },
    },
  ],
};
