import { contact, github, linkedin } from "../assets/icons";

// Content for the About and Projects pages, from Luka Bagdavadze's
// capability CV (2025). No phone number or personal email on purpose.

export const GITHUB_URL = "https://github.com/nlightmarecx";
export const LINKEDIN_URL = "https://www.linkedin.com/in/luka-bagdavadze/";
export const COMPANY_LINKEDIN_URL =
  "https://www.linkedin.com/company/103666551";

export const skillGroups = [
  {
    title: "3D & Hardware",
    items: [
      "Fusion 360",
      "Blender sculpting and modeling",
      "KiCad PCB design",
      "3D printing",
    ],
  },
  {
    title: "Web",
    items: [
      "JavaScript (ES6+)",
      "HTML",
      "CSS",
      "React",
      "three.js",
      "Node.js / npm",
      "Git / GitHub",
      "REST APIs",
      "MongoDB",
      "Netlify",
    ],
  },
  {
    title: "Making",
    items: [
      "Silicone mold-making",
      "Plaster casting",
      "Epoxy resin",
      "Polyurethane resin",
      "Polyester resin & marble powder",
      "NFC integration",
    ],
  },
  {
    title: "Writing & Strategy",
    items: [
      "Technical proposals for US government procurement (SAM.gov, GSA MAS)",
      "M&A materials",
      "UI/UX document design",
    ],
  },
];

// Newest first.
export const experiences = [
  {
    title: "Casting workshops for children",
    company_name: "School LILE · Board Games Guild, Tbilisi",
    iconBg: "#e6c88f",
    date: "2025",
    points: [
      "Designed and ran hands-on chess-mold casting workshops, supplying custom molds and supervising team-based production.",
      "School LILE, Tbilisi (April 2025, grades 2–4) and the Board Games Guild (June 2025, grades 5–6).",
    ],
  },
  {
    title: "GovCon proposals and M&A",
    company_name: "GSA MAS · veteran-owned GovCon business",
    iconBg: "#accbe1",
    date: "2025",
    points: [
      "Researched and wrote an educational-game proposal for GSA MAS under SIN 339930 (Doll, Toy, and Game Manufacturing).",
      "Created M&A materials for a veteran-owned GovCon business: buyer personas, investor teaser and confidential information memorandum (CIM).",
    ],
  },
  {
    title: "European Solidarity Corps volunteer",
    company_name: "Poland · Sweden · Belgium",
    iconBg: "#b7e4c7",
    date: "2024",
    points: [
      "Krakow (NAUSIKA Foundation): educational board games, D&D scenarios and LARP on climate and social impact.",
      "Uddevalla, Sweden: built hobbit houses and viking halls, and helped host the GIMLE LARP festival for 250+ people.",
      "Rixensart, Belgium (Fedasil): workshops and games for children at an asylum seekers centre.",
    ],
  },
  {
    title: "Chessteros Club",
    company_name: "Social Impact Award Georgia",
    iconBg: "#fbc3bc",
    date: "2023",
    points: [
      "Four-player chess education with clans and houses, where children level up and upgrade their own pieces.",
      "Hand-cast chess pieces with embedded NFC tags that open each piece's digital profile.",
    ],
  },
  {
    title: "English teacher",
    company_name: "Engoo.com",
    iconBg: "#a2d2ff",
    date: "2022–2023",
    points: [
      "1-on-1 online lessons for students from Japan and across Asia.",
      "Rated 4.96/5 from 200+ student reviews.",
    ],
  },
  {
    title: "AIESEC volunteer",
    company_name: "Istanbul · Vilnius",
    iconBg: "#d8c4f0",
    date: "2022",
    points: [
      "Istanbul: taught public speaking, sales and pitching in English.",
      "Vilnius: volunteered at a Montessori forest kindergarten.",
    ],
  },
  {
    title: "Technical proposals for US government procurement",
    company_name: "SAM.gov",
    iconBg: "#c9d6df",
    date: "2021–2022",
    points: [
      "Research, content, document design and capture management for proposals across accessibility, design, marketing and web development.",
    ],
  },
];

export const education = {
  degree: "BA in Social Sciences (International Relations)",
  certifications:
    "Google (Agile Project Management, UX Design), Johns Hopkins and Harvard (neuroscience), freeCodeCamp, The Odin Project",
  languages: "Georgian (native), English, Russian, Japanese (basic)",
  funFacts: [
    "Aikido brown belt",
    "2nd place at the 2017 Tbilisi Boxing Championship",
  ],
};

// Used by the footer.
export const socialLinks = [
  { name: "Contact", iconUrl: contact, link: "/contact" },
  { name: "GitHub", iconUrl: github, link: GITHUB_URL },
  { name: "LinkedIn", iconUrl: linkedin, link: COMPANY_LINKEDIN_URL },
];

export const projects = [
  {
    theme: "btn-back-red",
    name: "WineHead talking souvenirs",
    description:
      "NFC figurines that sing Georgian folk songs, say toasts and store memories from a trip.",
    link: LINKEDIN_URL,
  },
  {
    theme: "btn-back-green",
    name: "Motion CV",
    description:
      "NFC rings and hand-cast chess pieces that open my resume with a tap of a phone.",
    link: LINKEDIN_URL,
  },
  {
    theme: "btn-back-blue",
    name: "Papermen Kingdom",
    description:
      "A childhood world of hand-painted paper warriors, each with a name, faction, stats and skills.",
    link: LINKEDIN_URL,
  },
  {
    theme: "btn-back-yellow",
    name: "4-player Chessteros chess",
    description:
      "Four-player chess for education: clans, houses and hand-cast pieces children make themselves.",
    link: GITHUB_URL,
  },
];
