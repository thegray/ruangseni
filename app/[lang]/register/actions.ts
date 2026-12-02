"use server";

import { randomBytes } from "node:crypto";
import config from "@payload-config";
import { commitTransaction, createLocalReq, getPayload, initTransaction, killTransaction, ValidationError } from "payload";
import { slugify } from "payload/shared";
import { categories } from "@/lib/data";
import { dictionaries, hasLocale } from "@/lib/i18n";

export type RegisterState =
  | { status: "idle" }
  | { status: "error"; message: string; errors: Record<string, string> }
  | { status: "success"; reference: string; name: string; email: string };

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim().slice(0, 2000);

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
  const category = categories.find((c) => c === data.discipline);
  if (!category) errors.discipline = e.discipline;
  if (data.bio.length < 40) errors.bio = e.bioShort;
  if (data.bio.length > 1500) errors.bio = e.bioLong;
  if (data.portfolioUrl && !/^https?:\/\/\S+\.\S+/.test(data.portfolioUrl))
    errors.portfolioUrl = e.portfolio;
  if (!data.ownership) errors.ownership = e.ownership;
  if (!data.dataConsent) errors.dataConsent = e.dataConsent;

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: e.attention, errors };
  }

  const reference = `R20-${new Date().getFullYear()}-${randomBytes(3).toString("hex").toUpperCase()}`;
  const name = data.artistName || data.fullName;

  try {
    const payload = await getPayload({ config });
    const req = await createLocalReq({}, payload);
    await initTransaction(req);
    try {
      const user = await payload.create({
        collection: "users",
        // Nobody knows this password: artists cannot log in until there is an artist area and email to set one.
        data: { email: data.email, name: data.fullName, role: "artist", password: randomBytes(32).toString("hex") },
        req,
      });

      const slug = slugify(name);
      const taken = !slug || (await payload.count({ collection: "artists", where: { slug: { equals: slug } }, req })).totalDocs > 0;
      await payload.create({
        collection: "artists",
        data: {
          status: "draft",
          slug: taken ? `${slug ?? ""}-${reference}`.replace(/^-/, "").toLowerCase() : slug!,
          name,
          category: category!, // checked above
          location: data.city,
          province: data.province,
          contact: `${data.email}\n${data.phone}`,
          bio: data.bio,
          user: user.id,
          application: Object.entries({ reference, submittedAt: new Date().toISOString(), ...data })
            .filter(([, value]) => value !== "")
            .map(([key, value]) => `${key}: ${value}`)
            .join("\n"),
        },
        req,
      });
      await commitTransaction(req);
    } catch (err) {
      await killTransaction(req);
      throw err;
    }
  } catch (err) {
    if (err instanceof ValidationError && err.data.errors.some((x) => x.path === "email"))
      return { status: "error", message: e.attention, errors: { email: e.emailTaken } };
    console.error("registration failed", err);
    return { status: "error", message: e.saveFailed, errors: {} };
  }

  return { status: "success", reference, name, email: data.email };
}
