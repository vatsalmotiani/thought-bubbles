// Single source of truth for business details, URLs and contact info.
// Used by metadata, structured data, sitemap, robots, manifest and the footer.

export const SITE_URL = "https://www.thoughtbubbles.in";

export const SITE_NAME = "Thought Bubbles Advertising";
export const SITE_SHORT_NAME = "Thought Bubbles";

export const FOUNDING_YEAR = 2009;

export const SITE_DESCRIPTION =
  "Thought Bubbles Advertising is a Mumbai-based advertising agency, working since 2009 on branding, copywriting, digital marketing, social media, production and print, plus website design and development, UI/UX design and app development, for brands across India.";

export const SERVICE_GROUPS = [
  { name: "Creative", services: ["Branding", "Copywriting", "Digital Marketing", "Social Media", "Production", "Logo Design", "Print"] },
  { name: "Tech", services: ["Website Design & Development", "UI/UX Design", "App Development"] },
];

export const SERVICES = SERVICE_GROUPS.flatMap((group) => group.services);

// The only ways to contact the agency. Shown in the footer and in structured data.
export const CONTACT = {
  emails: ["manoj.motiani@thoughtbubbles.in"],
  phones: [{ display: "+91 98765 43210", tel: "+919876543210" }],
};

// Profiles used only to identify the business to search engines (schema.org sameAs).
export const SAME_AS = ["https://www.instagram.com/thoughtbubbles_/", "https://in.linkedin.com/in/thought-bubbles-advertising-0aa385290"];

export const yearsSince = (year = FOUNDING_YEAR, now = new Date()) => now.getFullYear() - year;
