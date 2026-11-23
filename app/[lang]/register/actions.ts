"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { dictionaries, hasLocale } from "@/lib/i18n";

export type RegisterState =
  | { status: "idle" }
  | { status: "error"; message: string; errors: Record<string, string> }
  | { status: "success"; reference: string; name: string; email: string };

const MAX_FILES = 5;
const MAX_FILE_BYTES = 4 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

// Submissions are written to ./data/registrations (git-ignored). Swap this for a
// database or CRM when the association has one.
const STORE = path.join(process.cwd(), "data", "registrations");

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

export async function registerArtist(_prev: RegisterState, fd: FormData): Promise<RegisterState> {
  const errors: Record<string, string> = {};
  // Server actions cannot read root params, so the form sends its locale as a hidden field.
  const locale = String(fd.get("lang") ?? "");
  const e = dictionaries[hasLocale(locale) ? locale : "id"].form.errors;

  const data = {
    fullName: text(fd, "fullName"),
    artistName: text(fd, "artistName"),
    email: text(fd, "email").toLowerCase(),
    phone: text(fd, "phone"),
    birthPlace: text(fd, "birthPlace"),
    birthDate: text(fd, "birthDate"),
    city: text(fd, "city"),
    province: text(fd, "province"),
    discipline: text(fd, "discipline"),
    yearsActive: text(fd, "yearsActive"),
    education: text(fd, "education"),
    bio: text(fd, "bio"),
    portfolioUrl: text(fd, "portfolioUrl"),
    instagram: text(fd, "instagram").replace(/^@/, ""),
    worksNote: text(fd, "worksNote"),
    services: fd.getAll("services").map(String),
    howHeard: text(fd, "howHeard"),
    ownership: fd.get("ownership") === "on",
    dataConsent: fd.get("dataConsent") === "on",
    locale,
  };

  if (data.fullName.length < 2) errors.fullName = e.fullName;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = e.email;
  if (!/^\+?[0-9\s-]{8,16}$/.test(data.phone)) errors.phone = e.phone;
  if (!data.city) errors.city = e.city;
  if (!data.province) errors.province = e.province;
  if (!data.discipline) errors.discipline = e.discipline;
  if (data.bio.length < 40) errors.bio = e.bioShort;
  if (data.bio.length > 1500) errors.bio = e.bioLong;
  if (data.portfolioUrl && !/^https?:\/\/\S+\.\S+/.test(data.portfolioUrl))
    errors.portfolioUrl = e.portfolio;
  if (!data.ownership) errors.ownership = e.ownership;
  if (!data.dataConsent) errors.dataConsent = e.dataConsent;

  const files = fd.getAll("works").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) errors.works = e.noPhotos;
  if (files.length > MAX_FILES) errors.works = e.tooManyPhotos(MAX_FILES);
  for (const f of files) {
    if (!IMAGE_TYPES[f.type]) errors.works = e.photoType;
    else if (f.size > MAX_FILE_BYTES) errors.works = e.photoSize;
  }

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: e.attention, errors };
  }

  const reference = `R20-${new Date().getFullYear()}-${randomBytes(3).toString("hex").toUpperCase()}`;
  const dir = path.join(STORE, reference);

  try {
    await mkdir(dir, { recursive: true });
    const saved = await Promise.all(
      files.map(async (f, i) => {
        const name = `work-${i + 1}.${IMAGE_TYPES[f.type]}`;
        await writeFile(path.join(dir, name), Buffer.from(await f.arrayBuffer()));
        return { file: name, originalName: f.name, bytes: f.size };
      }),
    );
    await writeFile(
      path.join(dir, "registration.json"),
      JSON.stringify({ reference, submittedAt: new Date().toISOString(), status: "pending-review", ...data, works: saved }, null, 2),
    );
  } catch (err) {
    console.error("registration write failed", err);
    return {
      status: "error",
      message: e.saveFailed,
      errors: {},
    };
  }

  return { status: "success", reference, name: data.artistName || data.fullName, email: data.email };
}
