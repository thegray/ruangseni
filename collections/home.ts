import type { GlobalConfig } from "payload";
import { adminOnly } from "./access";

/** Which artworks the home page shows. Works hidden from the site are skipped. */
export const Home: GlobalConfig = {
  slug: "home",
  label: "Home page",
  access: { read: adminOnly, update: adminOnly },
  fields: [
    {
      name: "hero",
      type: "relationship",
      relationTo: "artworks",
      admin: { description: "The large artwork at the top. If empty or hidden, the first public artwork is used." },
    },
    {
      name: "curatorsPick",
      label: "Curator's Pick",
      type: "relationship",
      relationTo: "artworks",
      hasMany: true,
      admin: { description: "Shown in this order. Drag to reorder." },
    },
  ],
};
