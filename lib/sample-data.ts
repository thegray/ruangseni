// SAMPLE ARTIST: Claude Monet (1840-1926), whose paintings are public domain, so the
// site looks populated while real member catalogues are collected. He is not a member.
// Images: Wikimedia Commons (Google Art Project and Cleveland Museum of Art scans).
// Titles and sizes: Wikidata. Delete this file, public/artists/claude-monet/ and the
// two `...sample*` spreads in data.ts once real members are added.
import type { Artist, Work } from "./data";

export const sampleArtists: Artist[] = [
  {
    slug: "claude-monet",
    name: "Claude Monet",
    portrait: "/artists/claude-monet/portrait.jpg", // Nadar, 1899
    discipline: "Painting",
    bornPlace: "Paris",
    bornYear: 1840,
    base: "Giverny",
    province: "Normandy, France",
    education: "Académie Suisse, Paris",
    short:
      "French painter and a founder of Impressionism, known for painting the same subject again and again as the light changed.",
    bio: [
      "Claude Monet was born in Paris in 1840 and grew up in Le Havre, where the painter Eugène Boudin taught him to work outdoors. His painting Impression, Sunrise gave the Impressionist movement its name.",
      "From 1883 until his death in 1926 he lived in Giverny, where his garden and water-lily pond became the subject of his late work.",
    ],
    themes: ["Light", "Water", "Gardens", "Series"],
    awards: [],
    exhibitions: [
      { year: 1874, title: "First Impressionist exhibition", venue: "Studio of the photographer Nadar, Paris", kind: "Group" },
    ],
  },
];

const monet = (slug: string, title: string, w: number, h: number, pixelsH: number, extra: Partial<Work> = {}): Work => ({
  slug,
  title,
  artist: "claude-monet",
  category: "Painting",
  medium: "Oil on canvas",
  size: { w, h, unit: "cm" },
  image: `/artists/claude-monet/${slug}.jpg`,
  pixels: { w: 960, h: pixelsH },
  ipStatus: "Public domain",
  ...extra,
});

export const sampleWorks: Work[] = [
  monet("woman-with-a-parasol", "Woman with a Parasol, Madame Monet and Her Son", 82, 100, 1193, { curatorPick: true }),
  monet("rouen-cathedral-portal", "Rouen Cathedral, Portal", 66, 100, 1494),
  monet("poplars", "Poplars", 74, 93, 1210, { curatorPick: true }),
  monet("on-the-boat", "On the Boat", 134, 146, 1055),
  monet("poppy-field", "Poppy Field", 79, 58, 702, { originalTitle: "Champ de coquelicots" }),
  monet("the-red-kerchief", "The Red Kerchief", 80, 99, 1195),
  monet("the-saint-lazare-station", "The Saint-Lazare Station", 104, 75, 714, {
    originalTitle: "La Gare Saint-Lazare",
    curatorPick: true,
  }),
  monet("haystacks", "Haystacks", 82, 65, 770),
  monet("water-lilies", "Water Lilies", 201, 201, 961),
  monet("the-japanese-bridge", "The Japanese Bridge", 116, 89, 738),
];
