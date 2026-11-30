import { slugField, type CollectionBeforeChangeHook, type CollectionConfig } from "payload";
import { categories, sizeUnits } from "@/lib/data";
import { adminOnly, isAdmin } from "./access";
import { auditFields, setAudit } from "./audit";

// The title used in admin dropdowns. Stored because Payload cannot build titles from two fields; Artists updates it on rename.
const setDisplayTitle: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const artist = data.artist ?? originalDoc?.artist;
  const id = typeof artist === "object" ? artist.id : artist;
  const { name } = await req.payload.findByID({ collection: "artists", id, depth: 0, req });
  return { ...data, displayTitle: `${data.name ?? originalDoc?.name} - ${name}` };
};

type Size = { w?: number | null; h?: number | null };
const bothOrNeither = (value: number | null | undefined, { siblingData }: { siblingData: Size }) => {
  const { w, h } = siblingData;
  if (w == null && h == null) return true;
  return (w != null && h != null && value! > 0) || "Fill in both width and height (above 0), or leave both empty.";
};

export const Artworks: CollectionConfig = {
  slug: "artworks",
  admin: { useAsTitle: "displayTitle", defaultColumns: ["name", "artist", "category", "artStatus", "cmsStatus", "updatedAt"] },
  access: {
    create: adminOnly,
    // A work is public only while its artist is too.
    read: ({ req }) =>
      isAdmin(req.user) || {
        artStatus: { in: ["published", "sold"] },
        cmsStatus: { equals: "enabled" },
        "artist.status": { equals: "published" },
      },
    update: adminOnly,
    delete: adminOnly,
  },
  hooks: { beforeChange: [setAudit, setDisplayTitle] },
  fields: [
    // To add a status: add it here and create a migration. It stays hidden from the site until listed in access.read.
    {
      name: "artStatus",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: ["draft", "published", "sold"],
      admin: { position: "sidebar" },
    },
    {
      name: "cmsStatus",
      label: "CMS Status",
      type: "select",
      required: true,
      defaultValue: "enabled",
      options: ["enabled", "disabled"],
      admin: { position: "sidebar", description: "Disabled hides the work from the site." },
    },
    slugField({ useAsSlug: "name" }),
    { name: "artist", type: "relationship", relationTo: "artists", required: true },
    { name: "name", type: "text", required: true },
    { name: "originalTitle", type: "text" },
    { name: "description", type: "textarea" },
    { name: "category", type: "select", required: true, options: categories },
    { name: "medium", type: "text", required: true, admin: { description: "e.g. Acrylic on canvas" } },
    {
      name: "size",
      type: "group",
      admin: { description: "Optional: leave width and height empty if unknown or not applicable." },
      fields: [
        {
          type: "row",
          fields: [
            { name: "w", label: "Width", type: "number", validate: bothOrNeither },
            { name: "h", label: "Height", type: "number", validate: bothOrNeither },
            { name: "unit", type: "select", required: true, defaultValue: "cm", options: Object.keys(sizeUnits) },
          ],
        },
      ],
    },
    { name: "image", type: "upload", relationTo: "media", required: true },
    {
      name: "ipStatus",
      label: "Copyright status",
      type: "select",
      required: true,
      defaultValue: "In process",
      options: ["Recorded", "In process", "Public domain"],
    },
    { name: "displayTitle", type: "text", admin: { hidden: true, disableListColumn: true } },
    ...auditFields,
  ],
};
