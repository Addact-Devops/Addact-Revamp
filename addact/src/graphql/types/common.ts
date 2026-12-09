export interface StrapiImage {
  url: string;
  alternativeText?: string | null;
  width?: number | null;
  height?: number | null;
  name?: string | null;
}

export interface StrapiLink {
  id?: string;
  href: string;
  label: string;
  target?: string | null;
  isExternal?: boolean | null;
}

export interface StrapiSEO {
  metaTitle?: string | null;
  metaDescription?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: {
    url: string;
  } | null;
  metaRobots?: string | null;
  twitterCardTitle?: string | null;
  canonicalURL?: string | null;
  structuredData?: unknown;
  languageTag?: string | null;
}

export interface StrapiBanner {
  BannerTitle?: string | null;
  BannerDescription?: string | null;
  BannerImage?: StrapiImage | null;
  BannerLink?: StrapiLink | null;
}

export interface StrapiFAQItem {
  Title?: string | null;
  Description?: string | null;
}
