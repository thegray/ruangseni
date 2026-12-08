import { SlugField as SlugField_2b8867833a34864a02ddf429b0728a40 } from '@payloadcms/next/client'
import { MediaUpload as MediaUpload_bc6e1aa1ac5d553b92132cc005f2172d } from '../../../components/admin-media-upload'
import { DevEnvAdminBar as DevEnvAdminBar_88d9a60f9e1cabc595c285e3a70e0f17 } from '../../../components/dev-env-bar'
import { S3ClientUploadHandler as S3ClientUploadHandler_f97aa6c64367fa259c5bc0567239ef24 } from '@payloadcms/storage-s3/client'
import { CollectionCards as CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1 } from '@payloadcms/next/rsc'

/** @type import('payload').ImportMap */
export const importMap = {
  "@payloadcms/next/client#SlugField": SlugField_2b8867833a34864a02ddf429b0728a40,
  "/components/admin-media-upload#MediaUpload": MediaUpload_bc6e1aa1ac5d553b92132cc005f2172d,
  "/components/dev-env-bar#DevEnvAdminBar": DevEnvAdminBar_88d9a60f9e1cabc595c285e3a70e0f17,
  "@payloadcms/storage-s3/client#S3ClientUploadHandler": S3ClientUploadHandler_f97aa6c64367fa259c5bc0567239ef24,
  "@payloadcms/next/rsc#CollectionCards": CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1
}
