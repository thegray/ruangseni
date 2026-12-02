import { slugField, type CollectionAfterChangeHook, type CollectionConfig } from "payload";
import { categories } from "@/lib/data";
import { adminField, adminOnly, isAdmin } from "./access";
import { auditFields, setAudit } from "./audit";

// Saving each work rebuilds its display title, which contains the artist's name.
const renameWorks: CollectionAfterChangeHook = async ({ doc, operation, previousDoc, req }) => {
  if (operation !== "update" || doc.name === previousDoc.name) return;
  await req.payload.update({ collection: "artworks", where: { artist: { equals: doc.id } }, data: {}, req });
};

export const Artists: CollectionConfig = {
  slug: "artists",
  admin: { useAsTitle: "name", defaultColumns: ["name", "category", "location", "status", "updatedAt"], listSearchableFields: ["name", "application"] },
  access: {
    create: adminOnly,
    read: ({ req }) => isAdmin(req.user) || { status: { equals: "published" } },
    update: adminOnly,
    delete: adminOnly,
  },
  hooks: { beforeChange: [setAudit], afterChange: [renameWorks] },
  fields: [
    // To add a status: add it here and create a migration. Only "published" is public.
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: ["draft", "published"],
      admin: { position: "sidebar" },
    },
    slugField({ useAsSlug: "name" }),
    { name: "name", type: "text", required: true },
    { name: "category", type: "select", required: true, options: categories },
    { name: "location", type: "text", required: true, admin: { description: "Town or regency, e.g. Pedan, Klaten" } },
    { name: "province", type: "text", required: true },
    {
      name: "contact",
      type: "textarea",
      // Phone, email, home address: personal data, never sent to the public site or API.
      access: { read: adminField },
      admin: { description: "Only admins can see this." },
    },
    {
      name: "user",
      type: "relationship",
      relationTo: "users",
      access: { read: adminField },
      admin: { position: "sidebar", description: "The artist's account." },
    },
    {
      name: "application",
      type: "textarea",
      access: { read: adminField },
      admin: { readOnly: true, rows: 16, condition: (data) => Boolean(data.application), description: "What the artist sent in the registration form. Only admins can see this." },
    },
    { name: "portrait", type: "upload", relationTo: "media" },
    { name: "bornPlace", type: "text" },
    { name: "bornYear", type: "number" },
    { name: "education", type: "text" },
    { name: "short", type: "textarea", admin: { description: "One-sentence introduction" } },
    { name: "bio", type: "textarea", admin: { description: "Leave an empty line between paragraphs" } },
    {
      name: "themes",
      type: "text",
      hasMany: true,
      admin: { description: "Topics in the artist's work, e.g. Family, Everyday life. Shown as tags on the profile. Press Enter after each." },
    },
    {
      name: "awards",
      type: "array",
      fields: [
        { name: "title", type: "text", required: true },
        { name: "detail", type: "text", required: true },
      ],
    },
    {
      name: "exhibitions",
      type: "array",
      fields: [
        { name: "year", type: "number", required: true },
        { name: "title", type: "text", required: true },
        { name: "venue", type: "text", required: true },
        { name: "kind", type: "select", required: true, options: ["Solo", "Group"] },
        { name: "note", type: "text" },
      ],
    },
    { name: "memberSince", type: "number" },
    ...auditFields,
  ],
};
