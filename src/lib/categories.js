// Blog topics. No imports: shared by the browser app and the server pages.

export const CATEGORIES = [
  {
    name: "News",
    slug: "news",
    blurb:
      "Announcements, events and institutional updates from the Centre.",
  },
  {
    name: "Research",
    slug: "research",
    blurb:
      "Findings, analysis and evidence on food systems and food security.",
  },
  {
    name: "Training",
    slug: "training",
    blurb:
      "Capacity building, workshops and learning programmes for practitioners.",
  },
  {
    name: "Partnership",
    slug: "partnership",
    blurb:
      "Collaborations with government, industry and development partners.",
  },
];

export const categorySlug = (name = "") => String(name).trim().toLowerCase();

export const findCategory = (value = "") =>
  CATEGORIES.find((c) => c.slug === categorySlug(value)) || null;
