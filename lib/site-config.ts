// Single source of truth for business details shown across the site.
// Change a phone number, email, or hours here and every page picks it up.

export const siteConfig = {
  name: 'Westside Renovation Inc',
  shortName: 'Westside Renovation',
  url: 'https://www.westsiderenovationinc.com',
  description:
    'Professional renovation, construction, and home improvement services in New York City. Licensed, insured, and trusted since 2012.',
  foundingYear: 2012,

  phone: {
    display: '(646) 239-1844',
    href: 'tel:+16462391844',
    e164: '+1-646-239-1844',
  },
  email: 'westsiderenovationinc@gmail.com',

  // Service-area business: no public street address (ROADMAP D2).
  serviceArea: {
    short: 'All 5 boroughs',
    long: 'All 5 boroughs of New York City',
    boroughs: ['Manhattan', 'Brooklyn', 'Queens', 'The Bronx', 'Staten Island'],
  },

  hours: {
    display: 'Mon–Fri, 8 AM–5 PM',
    lines: ['Monday – Friday: 8:00 AM – 5:00 PM', 'Saturday – Sunday: Closed'],
    schema: ['Mo-Fr 08:00-17:00'],
  },

  social: {
    instagram: 'https://www.instagram.com/westsiderenovation/',
  },

  logo: {
    /** Tools mark cropped to its artwork; recolored with a CSS mask in components/layout/Logo.tsx. */
    mark: '/brand/logo-mark.svg',
    svg: '/brand/logo.svg',
    png: '/brand/logo.png',
  },
} as const;

export const mailtoHref = `mailto:${siteConfig.email}`;

export interface NavLink {
  name: string;
  path: string;
}

// Primary navigation, in the order customers look for things (ROADMAP F3.1).
// "Services" (with its dropdown) comes first and is built from lib/services.ts.
export const mainNav: NavLink[] = [
  { name: 'Projects', path: '/projects' },
  { name: 'About', path: '/about' },
  { name: 'Contact', path: '/contact' },
];

export const footerCompanyLinks: NavLink[] = [
  { name: 'Home', path: '/' },
  { name: 'About Us', path: '/about' },
  { name: 'All Services', path: '/services' },
  { name: 'Our Projects', path: '/projects' },
  { name: 'Contact Us', path: '/contact' },
];
