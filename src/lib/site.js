// Navigation, contact details and social links shared with the main TCoEFS
// website (www.tcoefs-unijos.org). Mirrors navItems, site and socials in the
// main site's lib/site.ts so the blog header and footer read as one site.
// Every link points to the main site's absolute URL, except the blog itself.

import { MAIN_SITE_URL } from "./content";

const main = (path = "/") => `${MAIN_SITE_URL}${path === "/" ? "" : path}`;
const asset = (path) => `${MAIN_SITE_URL}${path}`;

export const site = {
  name: "TETFund Centre of Excellence in Food Security",
  short: "TCoEFS",
  host: "University of Jos",
  email: "tcoefs@unijos.edu.ng",
  // The Centre's shared account: the editorial desk login, and where "Write for us" posts go.
  deskEmail: "info.tcoefs@gmail.com",
  phone: "+234 803 437 7953",
  phoneHref: "tel:+2348034377953",
  address: ["University of Jos, Naraguta Campus", "Plateau State, Nigeria"],
  home: main("/"),
  partner: main("/partnerships"),
  contact: main("/contact"),
  newsEvents: main("/news/newsletters-events"),
  data: main("/data"),
  cookies: main("/cookies"),
  university: "https://www.unijos.edu.ng",
  mapUrl: "https://maps.app.goo.gl/TB3bqphYLNCMVNGq8",
};

/** The slim top bar of the main site: University of Jos, data, blog, contact. */
export const utilityLinks = [
  { label: "University of Jos", href: site.university, external: true },
  { label: "Food security data", href: site.data },
  { label: "Blog", to: "/", current: true },
  { label: "Write for us", to: "/write-for-us" },
  { label: "Contact", href: site.contact },
];

export const navItems = [
  {
    label: "About",
    href: main("/about"),
    intro:
      "A TETFund Centre of Excellence at the University of Jos, working on food security through research, training and enterprise.",
    feature: {
      title: "Meet the people behind the Centre",
      href: main("/about/leadership"),
      image: asset("/field/tetfund-evaluation.webp"),
      alt: "Centre staff and TETFund evaluators outside the Centre building",
    },
    children: [
      { label: "The Centre", href: main("/about"), description: "Mandate, vision, mission and how we work" },
      { label: "Our people", href: main("/about/leadership"), description: "Leadership, scientific team and staff" },
      { label: "Facilities", href: main("/about/facilities"), description: "Greenhouse, laboratories and research farm" },
      { label: "Enterprise and demonstration", href: main("/enterprise-demonstration"), description: "Poultry, crops and income that sustains the Centre" },
    ],
  },
  {
    label: "Research",
    href: main("/programmes/research-innovation"),
    intro:
      "Applied research on climate-smart farming, livestock, seed systems, food economics and post-harvest losses.",
    feature: {
      title: "Better sheep and goats for Plateau's farmers",
      href: main("/programmes/sheep-goat-breeding"),
      image: asset("/field/sheep-weighing.webp"),
      alt: "A ewe being weighed during selection for the breed improvement programme",
    },
    children: [
      { label: "Research areas", href: main("/programmes/research-innovation"), description: "Six themes and the projects under them" },
      { label: "Sheep and goat breeding", href: main("/programmes/sheep-goat-breeding"), description: "Artificial insemination and embryo transfer with USLGE and RSG" },
      { label: "How we do research", href: main("/research-innovation"), description: "From evidence to adoption on the farm" },
      { label: "Food security data", href: main("/data"), description: "Nigeria's hunger and farming figures beside Africa's and the world's" },
      { label: "Research repository", href: main("/publications"), description: "Papers by our scientists, with abstracts and open-access PDFs" },
    ],
  },
  {
    label: "Study and training",
    href: main("/programmes"),
    intro:
      "Postgraduate degrees across four clusters, and short practical courses for farmers, professionals and students.",
    feature: {
      title: "Post-harvest short course, February 2026",
      href: main("/programmes/training-extension"),
      image: asset("/field/postharvest-sorting.webp"),
      alt: "Participants sorting tomatoes and peppers on the post-harvest course",
    },
    children: [
      { label: "All programmes", href: main("/programmes"), description: "Degrees, research and training at a glance" },
      { label: "Postgraduate study", href: main("/programmes/postgraduate"), description: "MSc programmes running; PhD awaiting accreditation" },
      { label: "Short courses and extension", href: main("/programmes/training-extension"), description: "Hands-on courses and farmer clinics" },
      { label: "Capacity building", href: main("/training-capacity-building"), description: "Training for institutions and staff" },
    ],
  },
  { label: "Partnerships", href: main("/partnerships") },
  {
    label: "News and events",
    href: main("/news/newsletters-events"),
    intro: "Stories from the field, quarterly newsletters and upcoming events.",
    children: [
      { label: "Newsletters and upcoming events", href: main("/news/newsletters-events"), description: "Every quarterly issue and what is coming up" },
      { label: "Events", href: main("/events"), description: "Past workshops, training, webinars and visits" },
      { label: "Photo gallery", href: main("/gallery"), description: "Our work in photographs, 2025 to 2026" },
      { label: "Videos", href: main("/videos"), description: "Films from our YouTube channel" },
      { label: "Social media", href: main("/social"), description: "Our Facebook posts and YouTube films, live" },
      // The blog itself: an in-app link, marked as the current section.
      { label: "News", to: "/", description: "Stories and announcements on the Centre blog", current: true },
    ],
  },
  { label: "Resources", href: main("/resources") },
];

export const socials = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/tetfund-centre-of-excellence-in-food-security-tcoefs-university-of-jos/",
  },
  { label: "Facebook", href: "https://www.facebook.com/share/1NEhKDcopL/" },
  { label: "Instagram", href: "https://www.instagram.com/tcoefs?igsh=MXQwNjlvN3AwN2JyYw==" },
  { label: "YouTube", href: "https://www.youtube.com/@TETFund_TCoEFS" },
];
