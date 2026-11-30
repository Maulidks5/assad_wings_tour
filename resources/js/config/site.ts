import { usePage } from "@inertiajs/react";

export type SiteConfig = {
  name: string;
  tagline: string;
  footerDescription: string;
  seoTitle: string;
  seoDescription: string;
  logoPath: string;
  ctaImagePath: string;
  whatsappNumber: string;
  whatsappMessage: string;
  email: string;
  phone: string;
  location: string;
  workingHours: string;
  social: {
    facebook: string;
    instagram: string;
    tiktok: string;
    twitter: string;
    youtube: string;
  };
};

export const SITE_CONFIG: SiteConfig = {
  name: "Assad Wings Tours and Travel",
  tagline: "Explore. Experience. Remember.",
  footerDescription: "Simple, memorable Zanzibar tours planned by a local team.",
  seoTitle: "Assad Wings Tours and Travel — Zanzibar Tours",
  seoDescription: "Explore Zanzibar with simple, memorable tours planned by a trusted local team.",
  logoPath: "/brand/assad-wings-horizontal.png",
  ctaImagePath: "/images/experiences/cta-zanzibar.webp",
  whatsappNumber: "",
  whatsappMessage: "Hello Assad Wings Tours and Travel, I would like help planning a Zanzibar tour.",
  email: "",
  phone: "",
  location: "Zanzibar, Tanzania",
  workingHours: "",
  social: {
    facebook: "",
    instagram: "",
    tiktok: "",
    twitter: "#",
    youtube: "#",
  },
};

export function useSiteConfig(): SiteConfig {
  return (usePage().props.site as SiteConfig | undefined) ?? SITE_CONFIG;
}

export const getWhatsAppLink = (customMessage?: string, config: SiteConfig = SITE_CONFIG) => {
  if (!config.whatsappNumber) return "/contact";
  const msg = encodeURIComponent(customMessage || config.whatsappMessage);
  return `https://wa.me/${config.whatsappNumber}?text=${msg}`;
};
