// Stub data sourced from the catalogue "katalog eric.pdf".
// Private contact details from the catalogue (phone, home address, email) are
// intentionally NOT published here. They belong in the member registry only.

import { sampleArtists, sampleWorks } from "./sample-data";

export type Discipline =
  | "Painting"
  | "Drawing"
  | "Sculpture"
  | "Printmaking"
  | "Photography"
  | "Textile"
  | "Ceramics"
  | "Mixed media"
  | "Performance"
  | "Digital media";

/** Centimetres per unit. */
export const sizeUnits = { mm: 0.1, cm: 1, m: 100, in: 2.54, ft: 30.48 };

export type Work = {
  slug: string;
  title: string;
  originalTitle?: string;
  artist: string; // artist slug
  medium: string;
  size?: { w: number; h: number; unit: keyof typeof sizeUnits };
  image: string;
  imageSet?: string; // srcset of the resized copies
  pixels: { w: number; h: number };
  ipStatus: "Recorded" | "In process" | "Public domain"; // Recorded / In process are sample statuses, not legal records
  category: Discipline;
  curatorPick?: boolean;
  sold?: boolean; // sample status for the demo
  note?: string;
};

export const categories: Discipline[] = [
  "Painting",
  "Drawing",
  "Sculpture",
  "Printmaking",
  "Photography",
  "Textile",
  "Ceramics",
  "Mixed media",
  "Performance",
  "Digital media",
];

export type Artist = {
  slug: string;
  name: string;
  portrait?: string;
  portraitSet?: string; // srcset of the resized copies
  discipline: Discipline;
  bornPlace?: string;
  bornYear?: number;
  base: string;
  province: string;
  education?: string;
  short?: string;
  bio: string[];
  themes: string[];
  awards: { title: string; detail: string }[];
  exhibitions: { year: number; title: string; venue: string; kind: "Solo" | "Group"; note?: string }[];
  memberSince?: number;
};

export const artists: Artist[] = [
  {
    slug: "eric-pradana",
    name: "Eric Pradana",
    portrait: "/artists/eric-pradana/p01.jpg",
    discipline: "Painting",
    bornPlace: "Klaten",
    bornYear: 1990,
    base: "Pedan, Klaten",
    province: "Central Java",
    education: "Institut Seni Indonesia (ISI) Yogyakarta",
    short:
      "Painter from Klaten whose fractured, layered canvases turn family, relationships and daily struggle into social reflection.",
    bio: [
      "Eric Pradana is a graduate of the Institut Seni Indonesia (ISI) Yogyakarta who exhibits at national and international level. Painting is his way of carrying ideas, arguments and personal unrest onto the canvas.",
      "Alongside his own practice he teaches at an art studio in Klaten. His work often takes up social questions and reflections on his own life: family, relationships, struggle, and the ordinary moments that happen around him.",
    ],
    themes: ["Family", "Relationships", "Struggle", "Everyday life"],
    awards: [
      { title: "1st place", detail: "Synthesishuis Art Competition, Jakarta" },
      { title: "Top 3", detail: "Painting Competition, KODIM Klaten" },
    ],
    exhibitions: [
      { year: 2024, title: "Beautiful3x", venue: "Unicorn Gallery", kind: "Solo" },
      { year: 2013, title: "Relationship", venue: "District Café, Yogyakarta", kind: "Solo" },
      {
        year: 2012,
        title: "Sally",
        venue: "Plengkung Resto Café, Yogyakarta",
        kind: "Solo",
        note: "With a performance artist from Poland",
      },
    ],
    memberSince: 2026,
  },
  ...sampleArtists,
];

const eric = (
  n: string,
  slug: string,
  title: string,
  w: number,
  h: number,
  pw: number,
  ph: number,
  extra: Partial<Work> = {},
): Work => ({
  slug,
  title,
  artist: "eric-pradana",
  medium: "Acrylic on canvas",
  size: { w, h, unit: "cm" },
  image: `/artists/eric-pradana/${n}.jpg`,
  pixels: { w: pw, h: ph },
  ipStatus: "Recorded",
  category: "Painting",
  ...extra,
});

export const works: Work[] = [
  eric("p16", "ready-to-be-a-winner", "Ready to Be a Winner", 120, 150, 1350, 1617, { curatorPick: true }),
  eric("p03", "a-long-night", "A Long Night", 40, 60, 869, 1389),
  eric("p05", "no-body", "No Body", 60, 80, 1171, 1444),
  eric("p12", "flower-ritual", "Flower Ritual", 90, 110, 1236, 1488, { curatorPick: true }),
  eric("p04", "touching-with-feeling", "Touching with Feeling", 60, 80, 1132, 1440),
  eric("p10", "saling-bersandar", "Leaning on Each Other", 120, 150, 1269, 1592, { curatorPick: true,
    originalTitle: "Saling Bersandar",
  }),
  eric("p06", "playing-with-emotions", "Playing with Emotions", 60, 80, 1150, 1495),
  eric("p08", "there-is-someone-waiting-for-you", "There Is Someone Waiting for You", 120, 100, 1265, 1429, {
    ipStatus: "In process",
  }),
  eric("p07", "creating-harmony", "Creating Harmony", 60, 80, 1203, 1565, { sold: true }),
  eric("p14", "flowers-and-life", "Flowers and Life", 120, 100, 1299, 1559, { curatorPick: true }),
  eric("p09", "calm-down", "Calm Down", 90, 110, 1195, 1544, { sold: true }),
  eric("p11", "creating-a-moment", "Creating a Moment", 40, 40, 1222, 1250),
  eric("p13", "beauty-in-the-corner-of-the-table", "Beauty in the Corner of the Table", 50, 40, 1203, 1509, {
    ipStatus: "In process",
  }),
  eric("p15", "couple", "Couple", 60, 80, 1258, 1559, { curatorPick: true }),
  ...sampleWorks,
];

export type SizeClass = "Small" | "Medium" | "Large";

export function sizeCm({ size }: Pick<Work, "size">) {
  return size && { w: size.w * sizeUnits[size.unit], h: size.h * sizeUnits[size.unit] };
}

export function sizeClass(w: Work): SizeClass | undefined {
  const cm = sizeCm(w);
  if (!cm) return;
  const longest = Math.max(cm.w, cm.h);
  if (longest <= 60) return "Small";
  if (longest <= 100) return "Medium";
  return "Large";
}

export function formatSize({ size }: Pick<Work, "size">) {
  return size ? `${size.w} x ${size.h} ${size.unit}` : "";
}

// PLACEHOLDER open call: dates, venue and selection size are invented for the demo.
// Its wording lives in lib/dictionaries (openCall); keep deadlineLabel there in sync with this date.
export const openCall = {
  deadline: "2026-11-30",
};
