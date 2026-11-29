import type { Access, CollectionConfig } from "payload";
import { adminField, adminOnly, isAdmin } from "./access";

// Admins see everyone; a member only their own account.
const adminOrSelf: Access = ({ req }) => (isAdmin(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false);

/** Everyone who can log in: admins (run Ruang20) and members (accepted artists). */
export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  admin: { useAsTitle: "email", defaultColumns: ["email", "name", "role"] },
  access: {
    // Accounts are created by admins (e.g. after accepting a registration), never by public sign-up.
    create: adminOnly,
    read: adminOrSelf,
    update: adminOrSelf,
    delete: adminOnly,
  },
  hooks: {
    beforeChange: [
      // The very first account (created from /admin on an empty database) is always an admin.
      async ({ data, operation, req }) => {
        if (operation === "create") {
          const { totalDocs } = await req.payload.count({ collection: "users", overrideAccess: true, req });
          if (totalDocs === 0) data.role = "admin";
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
        { label: "Admin", value: "admin" },
        { label: "Member", value: "member" },
      ],
      saveToJWT: true,
      // Members can see their role but never change it.
      access: { create: adminField, update: adminField },
    },
  ],
};
