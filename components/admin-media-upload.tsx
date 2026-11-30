"use client";

import { Upload, useAuth, useDocumentInfo } from "@payloadcms/ui";
import type { SanitizedCollectionConfig } from "payload";
import { isSuperAdmin } from "@/collections/access";

/** Payload's upload box, with "Edit Image" (crop and focal point) for superadmins only. Enforced by lockImageEdits. */
export function MediaUpload() {
  const { user } = useAuth();
  const { collectionSlug, docConfig, initialState } = useDocumentInfo();
  const { upload } = docConfig as unknown as SanitizedCollectionConfig;
  const edit = isSuperAdmin(user);
  return (
    <Upload
      collectionSlug={collectionSlug!}
      initialState={initialState}
      uploadConfig={edit ? upload : { ...upload, crop: false, focalPoint: false }}
    />
  );
}
