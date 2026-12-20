// Single source of truth for the services the business offers (ROADMAP D5).
// Used by the navigation, footer, homepage, contact form and project categories.
// Adding a service should only need a new entry here (plus a photo).

import type { LucideIcon } from 'lucide-react';
import {
  Building2,
  Droplets,
  Hammer,
  Home,
  Layers,
  Lightbulb,
  Palette,
  Paintbrush,
  Scissors,
  Settings,
  Sparkles,
  Square,
  Wrench,
  Zap,
} from 'lucide-react';

export interface SubService {
  title: string;
  description: string;
  features: string[];
  icon: LucideIcon;
}

export interface Service {
  slug: string;
  /** Full name, used for page titles and the contact form. */
  name: string;
  /** Short label for navigation, filters and project categories. */
  shortName: string;
  /** One line for menus and cards. */
  tagline: string;
  /** Short paragraph for the top of the service page. */
  intro: string;
  icon: LucideIcon;
  /** Real job photo, when we have one (ROADMAP D6). */
  image?: { src: string; alt: string };
  subServices: SubService[];
}

export const services: Service[] = [
  {
    slug: 'interior-remodeling',
    name: 'Interior Remodeling',
    shortName: 'Interior Remodeling',
    tagline: 'Kitchens, bathrooms and living spaces, start to finish',
    intro:
      'From kitchens to bathrooms, we remodel New York homes and apartments into spaces that work better and look beautiful.',
    icon: Home,
    image: { src: '/icestudios.png', alt: 'Westside Renovation crew renovating an open studio space' },
    subServices: [
      {
        icon: Home,
        title: 'Kitchen Remodeling',
        description: 'Complete kitchen transformations for modern living.',
        features: ['Cabinet installation', 'Countertop installation', 'Modern appliances'],
      },
      {
        icon: Palette,
        title: 'Bathroom Renovation',
        description: 'Bathroom upgrades and complete makeovers.',
        features: ['Tile installation', 'Fixture upgrades', 'Spa-like designs'],
      },
      {
        icon: Wrench,
        title: 'Living Room Renovation',
        description: 'Transform your living spaces into stunning areas.',
        features: ['Built-in storage', 'Lighting design', 'Space optimization'],
      },
      {
        icon: Hammer,
        title: 'Bedroom Makeovers',
        description: 'Create peaceful and functional bedroom retreats.',
        features: ['Closet upgrades', 'Accent walls', 'Modern layouts'],
      },
    ],
  },
  {
    slug: 'installation',
    name: 'Cabinet & Fixture Installation',
    shortName: 'Installation',
    tagline: 'Cabinets, fixtures, appliances and hardware',
    intro:
      'Precise installation of cabinets, fixtures, appliances, doors and hardware, done right the first time.',
    icon: Wrench,
    image: {
      src: '/cabinetinstallation.png',
      alt: 'Westside Renovation crew installing custom glass-front cabinets',
    },
    subServices: [
      {
        icon: Home,
        title: 'Appliance Installation',
        description: 'Professional installation for all home appliances.',
        features: ['Kitchen appliances', 'Smart home devices'],
      },
      {
        icon: Zap,
        title: 'Fixture Installation',
        description: 'Expert installation of lighting and plumbing fixtures.',
        features: ['Light fixtures', 'Ceiling fans', 'Bathroom fixtures'],
      },
      {
        icon: Settings,
        title: 'Cabinet Installation',
        description: 'Precise installation of custom and pre-fab cabinets.',
        features: ['Kitchen cabinets', 'Bathroom vanities', 'Built-in storage'],
      },
      {
        icon: Wrench,
        title: 'Hardware Installation',
        description: 'Professional installation of doors, windows, and hardware.',
        features: ['Door installation', 'Window installation', 'Lock and handle installation'],
      },
    ],
  },
  {
    slug: 'painting',
    name: 'Interior & Exterior Painting',
    shortName: 'Painting',
    tagline: 'Clean, lasting finishes inside and out',
    intro:
      'Interior and exterior painting for homes and businesses, with careful prep and a clean, lasting finish.',
    icon: Paintbrush,
    image: { src: '/fencepainting.png', alt: 'Freshly painted exterior fence by Westside Renovation' },
    subServices: [
      {
        icon: Home,
        title: 'Interior Painting',
        description: 'Transform your indoor spaces with professional painting.',
        features: ['Wall painting', 'Ceiling painting', 'Trim & molding'],
      },
      {
        icon: Building2,
        title: 'Exterior Painting',
        description: "Protect and beautify your home's exterior surfaces.",
        features: ['Siding painting', 'Deck staining', 'Fence painting'],
      },
      {
        icon: Palette,
        title: 'Commercial Painting',
        description: 'Professional painting services for businesses and offices.',
        features: ['Office interiors', 'Retail spaces', 'Coffee shops', 'Restaurants'],
      },
      {
        icon: Paintbrush,
        title: 'Specialty Finishes',
        description: 'Unique finishes and textures for distinctive looks.',
        features: ['Texture painting', 'Accent walls', 'Custom finishes'],
      },
    ],
  },
  {
    slug: 'electrical',
    name: 'Electrical',
    shortName: 'Electrical',
    tagline: 'Safe, reliable lighting, wiring and repairs',
    intro: 'Safe, reliable electrical work for homes, apartments and businesses, done to code.',
    icon: Zap,
    subServices: [
      {
        icon: Lightbulb,
        title: 'Lighting Installation',
        description: 'Professional lighting solutions for every space.',
        features: ['Ceiling fixtures', 'Recessed lighting', 'Outdoor lighting'],
      },
      {
        icon: Zap,
        title: 'Electrical Repairs',
        description: 'Safe and reliable electrical repair services.',
        features: ['Outlet repairs', 'Panel upgrades'],
      },
      {
        icon: Home,
        title: 'Residential Wiring',
        description: 'Complete wiring solutions for homes and apartments.',
        features: ['New installations', 'Rewiring projects', 'Code compliance'],
      },
      {
        icon: Building2,
        title: 'Commercial Electrical',
        description: 'Professional electrical services for businesses.',
        features: ['Office wiring', 'Emergency lighting'],
      },
    ],
  },
  {
    slug: 'plumbing',
    name: 'Plumbing',
    shortName: 'Plumbing',
    tagline: 'Repairs, fixtures and drains, kitchen to bath',
    intro: 'Reliable plumbing repairs and installations for kitchens, bathrooms and everything in between.',
    icon: Droplets,
    subServices: [
      {
        icon: Droplets,
        title: 'Pipe Repairs',
        description: 'Professional pipe repair and replacement services.',
        features: ['Leak repairs', 'Pipe replacement', 'Fixture leak repairs'],
      },
      {
        icon: Home,
        title: 'Bathroom Plumbing',
        description: 'Complete bathroom plumbing installation and repairs.',
        features: ['Toilet installation', 'Sink repairs', 'Shower plumbing'],
      },
      {
        icon: Building2,
        title: 'Kitchen Plumbing',
        description: 'Expert kitchen plumbing solutions and installations.',
        features: ['Faucet installation', 'Garbage disposal', 'Dishwasher hookup'],
      },
      {
        icon: Wrench,
        title: 'Drain Cleaning',
        description: 'Professional drain cleaning and maintenance services.',
        features: ['Clog removal', 'Drain snaking', 'Preventive maintenance'],
      },
    ],
  },
  {
    slug: 'wallpaper',
    name: 'Wallpaper Installation & Removal',
    shortName: 'Wallpaper',
    tagline: 'Pattern-matched installs and damage-free removal',
    intro: 'Pattern-matched wallpaper installation and careful, damage-free removal for homes and businesses.',
    icon: Scissors,
    subServices: [
      {
        icon: Palette,
        title: 'Wallpaper Installation',
        description: 'Professional wallpaper installation for any space.',
        features: ['Pattern matching', 'Smooth application', 'Custom designs'],
      },
      {
        icon: Scissors,
        title: 'Wallpaper Removal',
        description: 'Safe and efficient wallpaper removal services.',
        features: ['Damage-free removal', 'Surface preparation', 'Clean finish'],
      },
      {
        icon: Home,
        title: 'Residential Wallpaper',
        description: 'Beautiful wallpaper solutions for your home.',
        features: ['Living rooms', 'Bedrooms', 'Accent walls'],
      },
      {
        icon: Building2,
        title: 'Commercial Wallpaper',
        description: 'Professional wallpaper services for businesses.',
        features: ['Office spaces', 'Retail stores', 'Hospitality venues'],
      },
    ],
  },
  {
    // URL changes to /services/drywall-repair in Phase 5 (F5.3), with a redirect.
    slug: 'repairs',
    name: 'Drywall Repair',
    shortName: 'Drywall Repair',
    tagline: 'Seamless patches, cracks and water damage',
    intro: 'Seamless drywall repairs, from small holes and cracks to water damage, with matched textures.',
    icon: Hammer,
    subServices: [
      {
        icon: Hammer,
        title: 'Hole Repairs',
        description: 'Professional repair of holes and damage in drywall.',
        features: ['Small nail holes', 'Large holes', 'Seamless patches'],
      },
      {
        icon: Wrench,
        title: 'Crack Repairs',
        description: 'Expert repair of cracks and joint issues.',
        features: ['Settlement cracks', 'Joint repairs', 'Corner bead fixes'],
      },
      {
        icon: Home,
        title: 'Texture Matching',
        description: 'Texture matching for invisible repairs.',
        features: ['Orange peel', 'Knockdown texture', 'Smooth finishes'],
      },
      {
        icon: Building2,
        title: 'Water Damage Repair',
        description: 'Complete restoration of water-damaged drywall.',
        features: ['Moisture assessment', 'Mold prevention', 'Full replacement'],
      },
    ],
  },
  {
    slug: 'cleaning',
    name: 'Cleaning',
    shortName: 'Cleaning',
    tagline: 'Residential, commercial and move-in/out cleaning',
    intro: 'Thorough residential, commercial, deep and move-in/out cleaning, including after construction.',
    icon: Sparkles,
    subServices: [
      {
        icon: Home,
        title: 'Residential',
        description: 'Complete home cleaning for comfortable living.',
        features: ['Kitchen & bathrooms', 'Bedrooms & living areas', 'Regular maintenance'],
      },
      {
        icon: Building2,
        title: 'Commercial',
        description: 'Professional workspace cleaning services.',
        features: ['Office buildings', 'Retail spaces', 'Medical facilities'],
      },
      {
        icon: Droplets,
        title: 'Deep Cleaning',
        description: 'Intensive cleaning for complete restoration.',
        features: ['Post-construction', 'Spring cleaning', 'Sanitization services'],
      },
      {
        icon: Zap,
        title: 'Move In/Out',
        description: 'Comprehensive cleaning for transitions.',
        features: ['Move-in preparation', 'Move-out cleaning', 'Property handover'],
      },
    ],
  },
  {
    slug: 'flooring',
    name: 'Flooring Installation & Refinishing',
    shortName: 'Flooring',
    tagline: 'Hardwood, tile and vinyl, installed and refinished',
    intro: 'Hardwood, tile and vinyl flooring installed and refinished for durable, beautiful floors.',
    icon: Layers,
    image: { src: '/floorsanding.jpeg', alt: 'Westside Renovation technician refinishing wooden stairs' },
    subServices: [
      {
        icon: Layers,
        title: 'Hardwood Flooring',
        description: 'Hardwood installation and refinishing services.',
        features: ['New installation', 'Refinishing', 'Repair services'],
      },
      {
        icon: Square,
        title: 'Tile Installation',
        description: 'Professional tile installation for any space.',
        features: ['Ceramic tiles', 'Porcelain tiles', 'Natural stone'],
      },
      {
        icon: Home,
        title: 'Vinyl & LVP',
        description: 'Modern vinyl and luxury vinyl plank installations.',
        features: ['Waterproof options', 'Click-lock systems', 'Glue-down installation'],
      },
      {
        icon: Building2,
        title: 'Commercial Flooring',
        description: 'Durable flooring solutions for business spaces.',
        features: ['High-traffic areas', 'Slip-resistant options', 'Quick installation'],
      },
    ],
  },
];

export const servicePath = (service: Pick<Service, 'slug'>) => `/services/${service.slug}`;

export const getServiceBySlug = (slug: string) => services.find((service) => service.slug === slug);

/**
 * Project categories stored on Firestore project documents.
 * They match the services' short names, plus "Other" for anything else.
 */
export const OTHER_CATEGORY = 'Other';
export const projectCategories: string[] = [...services.map((service) => service.shortName), OTHER_CATEGORY];
