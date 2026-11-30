import type { CollectionBeforeChangeHook, Field } from "payload";
import { adminField } from "./access";

const userField = (name: string): Field => ({
  name,
  type: "relationship",
  relationTo: "users",
  // Filled by setAudit, never by the client.
  access: { create: () => false, read: adminField, update: () => false },
  admin: { position: "sidebar", readOnly: true },
});

/** Who created and last changed a document. Payload already adds createdAt and updatedAt. */
export const auditFields: Field[] = [userField("createdBy"), userField("updatedBy")];

export const setAudit: CollectionBeforeChangeHook = ({ data, operation, req }) => {
  const user = req.user?.id ?? null;
  return { ...data, ...(operation === "create" && { createdBy: user }), updatedBy: user };
};
