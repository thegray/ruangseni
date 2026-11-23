"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, ImageSquare, SpinnerGap, X } from "@phosphor-icons/react";
import { Link, useI18n } from "@/components/i18n";
import { dictionaries } from "@/lib/i18n";
import { registerArtist, type RegisterState } from "./actions";

const PROVINCES = [
  "Aceh", "Sumatera Utara", "Sumatera Barat", "Riau", "Kepulauan Riau", "Jambi", "Sumatera Selatan",
  "Kepulauan Bangka Belitung", "Bengkulu", "Lampung", "DKI Jakarta", "Jawa Barat", "Banten", "Jawa Tengah",
  "DI Yogyakarta", "Jawa Timur", "Bali", "Nusa Tenggara Barat", "Nusa Tenggara Timur", "Kalimantan Barat",
  "Kalimantan Tengah", "Kalimantan Selatan", "Kalimantan Timur", "Kalimantan Utara", "Sulawesi Utara", "Gorontalo",
  "Sulawesi Tengah", "Sulawesi Barat", "Sulawesi Selatan", "Sulawesi Tenggara", "Maluku", "Maluku Utara", "Papua",
  "Papua Barat", "Papua Barat Daya", "Papua Tengah", "Papua Pegunungan", "Papua Selatan",
];

// Submitted values stay in English so stored registrations read the same whatever the form language.
const stored = dictionaries.en.form;

const STEPS = [
  { fields: ["fullName", "artistName", "email", "phone", "birthPlace", "birthDate", "city", "province"] },
  { fields: ["discipline", "yearsActive", "education", "bio", "portfolioUrl", "instagram"] },
  { fields: ["works", "worksNote"] },
  { fields: ["services", "howHeard", "ownership", "dataConsent"] },
];

const MAX_FILES = 5;
const MAX_FILE_BYTES = 4 * 1024 * 1024;
const initial: RegisterState = { status: "idle" };

function omit(obj: Record<string, string>, key: string) {
  const next = { ...obj };
  delete next[key];
  return next;
}

const inputCls =
  "w-full rounded-[0.875rem] bg-bg px-4 py-3 text-[15px] text-ink ring-1 ring-line-strong outline-none transition-shadow duration-300 placeholder:text-muted/80 focus:ring-2 focus:ring-accent aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-accent";

function Field({
  name,
  label,
  hint,
  error,
  optional,
  children,
  className = "",
}: {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={name} className="text-sm font-medium">
        {label}
        {optional && <span className="font-normal text-muted"> {t.form.optional}</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${name}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="text-sm text-accent-text">
          {error}
        </p>
      )}
    </div>
  );
}

export function RegisterForm() {
  const { lang, t } = useI18n();
  const f = t.form;
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Surface server-side validation on the first step that has a problem.
  const [state, formAction, pending] = useActionState(async (prev: RegisterState, fd: FormData) => {
    const result = await registerArtist(prev, fd);
    if (result.status === "error") {
      setErrors(result.errors);
      const first = STEPS.findIndex((s) => s.fields.some((f) => result.errors[f]));
      if (first >= 0) setStep(first);
    } else if (result.status === "success") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    return result;
  }, initial);
  const [files, setFiles] = useState<{ file: File; url: string }[]>([]);
  const [dragging, setDragging] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const stepRefs = useRef<(HTMLFieldSetElement | null)[]>([]);
  const reduce = useReducedMotion();

  const fileUrls = useRef(files);
  useEffect(() => {
    fileUrls.current = files;
  }, [files]);
  useEffect(() => () => fileUrls.current.forEach((f) => URL.revokeObjectURL(f.url)), []);

  const describe = (name: string, hint?: boolean) =>
    ({
      id: name,
      name,
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? `${name}-error` : hint ? `${name}-hint` : undefined,
      onChange: () => errors[name] && setErrors((prev) => omit(prev, name)),
    }) as const;

  function validateStep(i: number) {
    const el = stepRefs.current[i];
    if (!el) return true;
    const next: Record<string, string> = {};
    el.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea").forEach(
      (input) => {
        if (input.name && !input.checkValidity() && !next[input.name]) next[input.name] = input.validationMessage;
      },
    );
    if (i === 2 && files.length === 0) next.works = f.errors.noPhotos;
    setErrors((prev) => {
      const cleared = { ...prev };
      STEPS[i].fields.forEach((f) => delete cleared[f]);
      return { ...cleared, ...next };
    });
    const firstInvalid = Object.keys(next)[0];
    if (firstInvalid) {
      el.querySelector<HTMLElement>(`[name="${firstInvalid}"], #${firstInvalid}`)?.focus();
      return false;
    }
    return true;
  }

  function goNext() {
    if (validateStep(step)) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    const incoming = Array.from(list);
    const rejected = incoming.find((f) => !["image/jpeg", "image/png", "image/webp"].includes(f.type) || f.size > MAX_FILE_BYTES);
    const accepted = incoming
      .filter((f) => ["image/jpeg", "image/png", "image/webp"].includes(f.type) && f.size <= MAX_FILE_BYTES)
      .slice(0, MAX_FILES - files.length)
      .map((file) => ({ file, url: URL.createObjectURL(file) }));
    setFiles((prev) => [...prev, ...accepted]);
    setErrors((prev) =>
      rejected ? { ...prev, works: f.errors.photoBoth } : omit(prev, "works"),
    );
  }

  function removeFile(i: number) {
    setFiles((prev) => {
      URL.revokeObjectURL(prev[i].url);
      return prev.filter((_, idx) => idx !== i);
    });
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    for (let i = 0; i < STEPS.length; i++) {
      if (!validateStep(i)) {
        setStep(i);
        return;
      }
    }
    const fd = new FormData(e.currentTarget);
    fd.delete("works");
    files.forEach((f) => fd.append("works", f.file));
    startTransition(() => formAction(fd));
  }

  if (state.status === "success") {
    return (
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-[1.75rem] bg-ink/[0.03] p-1.5 ring-1 ring-line"
      >
        <div className="rounded-[calc(1.75rem-0.375rem)] bg-surface p-8 md:p-14">
          <span className="flex size-14 items-center justify-center rounded-full bg-accent text-accent-ink">
            <Check size={26} weight="light" />
          </span>
          <h2 className="mt-8 text-4xl font-semibold tracking-tighter md:text-5xl">{f.thanks(state.name)}</h2>
          <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-ink-2">
            {f.received(state.email)}
          </p>
          <div className="mt-10 inline-flex flex-col gap-1 rounded-2xl bg-bg px-6 py-4 ring-1 ring-line">
            <span className="text-xs text-muted">{f.reference}</span>
            <span className="font-mono text-xl tracking-wide">{state.reference}</span>
          </div>
          <div className="mt-10">
            <Link href="/collection" className="group inline-flex items-center gap-2 text-sm font-medium">
              {f.whileYouWait}
              <ArrowRight size={16} weight="light" className="transition-transform duration-500 ease-spring group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="rounded-[1.75rem] bg-ink/[0.03] p-1.5 ring-1 ring-line">
      <input type="hidden" name="lang" value={lang} />
      <div className="rounded-[calc(1.75rem-0.375rem)] bg-surface p-6 md:p-10">
        {/* Progress */}
        <ol className="grid grid-cols-4 gap-2" aria-label={f.progress}>
          {STEPS.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                disabled={i > step}
                onClick={() => i < step && setStep(i)}
                aria-current={i === step ? "step" : undefined}
                className="group w-full text-left disabled:cursor-default"
              >
                <span className="block h-[3px] overflow-hidden rounded-full bg-line">
                  <span
                    className={`block h-full origin-left rounded-full bg-accent transition-transform duration-700 ease-spring ${
                      i <= step ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </span>
                <span className={`mt-3 hidden text-xs sm:block ${i === step ? "text-ink" : "text-muted"}`}>{f.steps[i]}</span>
              </button>
            </li>
          ))}
        </ol>

        {state.status === "error" && state.message && (
          <p role="alert" className="mt-8 rounded-2xl bg-accent-soft px-5 py-4 text-sm text-accent-text">
            {state.message}
          </p>
        )}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={reduce ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: -24 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10"
          >
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{f.steps[step]}</h2>
          </motion.div>
        </AnimatePresence>

        {/* All steps stay mounted so the form keeps every value; only the current one is shown. */}
        <fieldset ref={(el) => { stepRefs.current[0] = el; }} hidden={step !== 0} className="mt-8 grid gap-6 md:grid-cols-2">
          <legend className="sr-only">{f.steps[0]}</legend>
          <Field name="fullName" label={f.fullName} error={errors.fullName} hint={f.fullNameHint}>
            <input {...describe("fullName", true)} required minLength={2} autoComplete="name" className={inputCls} />
          </Field>
          <Field name="artistName" label={f.artistName} optional error={errors.artistName} hint={f.artistNameHint}>
            <input {...describe("artistName", true)} className={inputCls} />
          </Field>
          <Field name="email" label={f.email} error={errors.email}>
            <input {...describe("email")} type="email" required autoComplete="email" className={inputCls} />
          </Field>
          <Field name="phone" label={f.phone} error={errors.phone} hint={f.phoneHint}>
            <input {...describe("phone", true)} type="tel" required pattern="\+?[0-9\s\-]{8,16}" autoComplete="tel" placeholder="+62 812 3456 7890" className={inputCls} />
          </Field>
          <Field name="birthPlace" label={f.birthPlace} optional error={errors.birthPlace}>
            <input {...describe("birthPlace")} className={inputCls} />
          </Field>
          <Field name="birthDate" label={f.birthDate} optional error={errors.birthDate}>
            <input {...describe("birthDate")} type="date" className={inputCls} />
          </Field>
          <Field name="city" label={f.city} error={errors.city} hint={f.cityHint}>
            <input {...describe("city", true)} required autoComplete="address-level2" placeholder="Klaten" className={inputCls} />
          </Field>
          <Field name="province" label={f.province} error={errors.province}>
            <select {...describe("province")} required defaultValue="" className={inputCls}>
              <option value="" disabled>
                {f.chooseProvince}
              </option>
              {PROVINCES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </Field>
        </fieldset>

        <fieldset ref={(el) => { stepRefs.current[1] = el; }} hidden={step !== 1} className="mt-8 grid gap-6 md:grid-cols-2">
          <legend className="sr-only">{f.steps[1]}</legend>
          <Field name="discipline" label={f.discipline} error={errors.discipline}>
            <select {...describe("discipline")} required defaultValue="" className={inputCls}>
              <option value="" disabled>
                {f.chooseOne}
              </option>
              {f.disciplines.map((d, i) => (
                <option key={stored.disciplines[i]} value={stored.disciplines[i]}>
                  {d}
                </option>
              ))}
            </select>
          </Field>
          <Field name="yearsActive" label={f.yearsActive} optional error={errors.yearsActive}>
            <input {...describe("yearsActive")} type="number" min={0} max={80} inputMode="numeric" className={inputCls} />
          </Field>
          <Field name="education" label={f.education} optional error={errors.education} className="md:col-span-2" hint={f.educationHint}>
            <input {...describe("education", true)} className={inputCls} />
          </Field>
          <Field name="bio" label={f.bio} error={errors.bio} className="md:col-span-2" hint={f.bioHint}>
            <textarea {...describe("bio", true)} required minLength={40} maxLength={1500} rows={6} className={`${inputCls} resize-y`} />
          </Field>
          <Field name="portfolioUrl" label={f.portfolio} optional error={errors.portfolioUrl}>
            <input {...describe("portfolioUrl")} type="url" placeholder="https://" className={inputCls} />
          </Field>
          <Field name="instagram" label={f.instagram} optional error={errors.instagram}>
            <input {...describe("instagram")} placeholder={f.instagramPlaceholder} className={inputCls} />
          </Field>
        </fieldset>

        <fieldset ref={(el) => { stepRefs.current[2] = el; }} hidden={step !== 2} className="mt-8 grid gap-6">
          <legend className="sr-only">{f.steps[2]}</legend>
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium" id="works-label">
              {f.photos}
            </span>
            <label
              htmlFor="works"
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                addFiles(e.dataTransfer.files);
              }}
              className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[1.25rem] border border-dashed px-6 py-12 text-center transition-colors duration-500 ease-spring ${
                dragging || errors.works ? "border-accent bg-accent-soft" : "border-line-strong bg-bg hover:bg-ink/[0.03]"
              } ${files.length >= MAX_FILES ? "pointer-events-none opacity-50" : ""}`}
            >
              <ImageSquare size={32} weight="light" className="text-accent-text" />
              <span className="font-medium">{f.drop}</span>
              <span className="text-xs text-muted">
                {f.dropHint(MAX_FILES, files.length)}
              </span>
              <input
                id="works"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                aria-labelledby="works-label"
                aria-describedby={errors.works ? "works-error" : undefined}
                className="sr-only"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
            {errors.works && (
              <p id="works-error" className="text-sm text-accent-text">
                {errors.works}
              </p>
            )}
          </div>

          {files.length > 0 && (
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {files.map((file, i) => (
                <li key={file.url} className="group relative aspect-square overflow-hidden bg-surface-2">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                  <img src={file.url} alt={file.file.name} className="size-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeFile(i)}
                    aria-label={f.remove(file.file.name)}
                    className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-lg bg-black/60 text-white backdrop-blur transition-transform duration-300 ease-spring hover:scale-105"
                  >
                    <X size={14} weight="light" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <Field name="worksNote" label={f.worksNote} optional error={errors.worksNote} hint={f.worksNoteHint}>
            <textarea {...describe("worksNote", true)} rows={4} className={`${inputCls} resize-y`} />
          </Field>
        </fieldset>

        <fieldset ref={(el) => { stepRefs.current[3] = el; }} hidden={step !== 3} className="mt-8 grid gap-8">
          <legend className="sr-only">{f.consentLegend}</legend>
          <div>
            <p className="text-sm font-medium">{f.servicesQ}</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {f.services.map((s) => (
                <label
                  key={s.v}
                  className="flex cursor-pointer items-start gap-3 rounded-[1.25rem] bg-bg p-4 ring-1 ring-line-strong transition-all duration-300 has-[:checked]:bg-accent-soft has-[:checked]:ring-accent"
                >
                  <input type="checkbox" name="services" value={s.v} defaultChecked className="mt-1 size-4 accent-[var(--accent)]" />
                  <span>
                    <span className="block font-medium">{s.l}</span>
                    <span className="block text-sm text-muted">{s.d}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <Field name="howHeard" label={f.howHeard} optional>
            <select {...describe("howHeard")} defaultValue="" className={inputCls}>
              <option value="">{f.chooseOne}</option>
              {f.howHeardOptions.map((o, i) => (
                <option key={stored.howHeardOptions[i]} value={stored.howHeardOptions[i]}>
                  {o}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid gap-4 border-t border-line pt-6">
            {[
              { n: "ownership", t: f.ownership },
              { n: "dataConsent", t: f.dataConsent },
            ].map((c) => (
              <div key={c.n}>
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    {...describe(c.n)}
                    required
                    className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
                  />
                  <span className="leading-relaxed text-ink-2">{c.t}</span>
                </label>
                {errors[c.n] && (
                  <p id={`${c.n}-error`} className="mt-2 pl-7 text-sm text-accent-text">
                    {errors[c.n]}
                  </p>
                )}
              </div>
            ))}
          </div>
        </fieldset>

        {/* Controls */}
        <div className="mt-12 flex items-center justify-between gap-4 border-t border-line pt-6">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="group inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm ring-1 ring-line-strong transition-all duration-500 ease-spring hover:bg-ink/[0.04] active:scale-[0.98]"
            >
              <ArrowLeft size={16} weight="light" className="transition-transform duration-500 ease-spring group-hover:-translate-x-0.5" />
              {f.back}
            </button>
          ) : (
            <span />
          )}

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={goNext}
              className="group inline-flex items-center gap-3 rounded-xl bg-ink py-2 pr-2 pl-6 text-[15px] font-medium text-bg transition-all duration-500 ease-spring active:scale-[0.98]"
            >
              {f.continue}
              <span className="flex size-9 items-center justify-center rounded-lg bg-white/15 transition-transform duration-500 ease-spring group-hover:translate-x-1">
                <ArrowRight size={16} weight="light" />
              </span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={pending}
              className="group inline-flex items-center gap-3 rounded-xl bg-accent py-2 pr-2 pl-6 text-[15px] font-medium text-accent-ink transition-all duration-500 ease-spring active:scale-[0.98] disabled:opacity-70"
            >
              {pending ? f.sending : f.send}
              <span className="flex size-9 items-center justify-center rounded-lg bg-white/15 transition-transform duration-500 ease-spring group-hover:translate-x-1">
                {pending ? <SpinnerGap size={16} weight="light" className="animate-spin" /> : <ArrowRight size={16} weight="light" />}
              </span>
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
