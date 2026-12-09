import { Image } from "@/types/common";
import client from "../client";
import { gql } from "graphql-request";
import { Heading, Link } from "./getHomePage";

import { LINK_FIELDS, SEO_FIELDS, HEADINGS_FIELDS, IMAGE_FIELDS } from "../fragments/common";

const qaTestingSupportSlugQuery = gql`
  query QATestingDetails($filters: QaTestingDetailFiltersInput) {
    qaTestingDetails(filters: $filters) {
      SEO {
      ${SEO_FIELDS}
    }
      whyaddact {
        Title {
          ${HEADINGS_FIELDS}
}
        pageReference
        GlobalCard {
          ... on ComponentBaseTemplatePromo {
            id
            Title
            Description
            Image {
      ${IMAGE_FIELDS}
    }
            Link {
      ${LINK_FIELDS}
    }
          }
        }
      }
      industry {
        industryListTitle
        industry_list {
          Slug
          listingContext {
            title
            description
            image {
      ${IMAGE_FIELDS}
    }
            link {
              id
              href
              label
              isExternal
              SubDisc
              Icon {
      ${IMAGE_FIELDS}
    }
            }
          }
        }
      }

      Banner {
        Banner {
          ... on ComponentBannerBanner {
            BannerTitle
            BannerDescription
            BannerLogo {
      ${IMAGE_FIELDS}
    }
            BannerImage {
      ${IMAGE_FIELDS}
    }
            isTextAlignCenter
            isVideo
            show_searchbox
            videoLink
            BannerLink {
              id
              href
              label
              target
              isExternal
              SubDisc
              Icon {
      ${IMAGE_FIELDS}
    }
            }
          }
        }
      }

      ourService {
        ... on ComponentHomeServiceList {
          id
          serviceTitle
          serviceVariant {
            variant
          }
          serviceList {
            listingContext {
              id
              title
              description
              image {
      ${IMAGE_FIELDS}
    }
              link {
                id
                href
                label
                target
                isExternal
                SubDisc
                Icon {
      ${IMAGE_FIELDS}
    }
              }
            }
          }
          isCarousel
        }
      }

      cta {
        CTADescription
        pageReference
        CTAImage {
          ... on ComponentSharedImage {
            Image {
      ${IMAGE_FIELDS}
    }
          }
        }
        CTALink {
          ... on ComponentSharedLink {
            href
            id
            isExternal
            label
            target
          }
        }
        Title {
          ${HEADINGS_FIELDS}
}
      }
      techStack {
        title
        description
        tab {
          category {
            categoryTitle
          }
          tabContent {
            title
            logo {
      ${IMAGE_FIELDS}
    }
          }
        }
      }

      ourprocess {
        Title {
          ${HEADINGS_FIELDS}
}
        link {
          id
          href
          label
          target
          isExternal
          SubDisc
          Icon {
      ${IMAGE_FIELDS}
    }
        }
        ProcessData {
          ... on ComponentBaseTemplateTitleWithDescription {
            id
            Title
            Description
          }
        }
      }

      faq {
        Title
        FAQ {
          Description
          Title
          id
        }
      }
      ourInshightsTitle {
        CommonTitle {
          ... on ComponentBaseTemplateTitleWithDescription {
            Title
            Description
            Link {
              id
              href
              label
              target
              isExternal
              SubDisc
              Icon {
      ${IMAGE_FIELDS}
    }
            }
          }
        }
      }
    }
  }
`;

export interface QATestingDetailResponse {
  qaTestingDetails: QATestingDetail[];
}

export interface OurInshightsTitle {
  CommonTitle: {
    Title: string;
    Description: string;
    Link: {
      id: string;
      href: string;
      label: string;
      target: string;
      isExternal: boolean;
      SubDisc: string | null;
      Icon: { alternativeText: string | null; height: number; url: string; width: number } | null;
    };
  }[];
}

export interface QATestingDetail {
  SEO: SEO | null;
  industry: Industry;
  Banner: BannerSection;
  ourService: OurServiceList[];
  techStack: TechStack;
  cta: CTA | null;
  ourprocess: OurProcess;
  whyaddact: Whyaddact | null;
  faq: FAQ;
  ourInshightsTitle?: OurInshightsTitle | null;
}
export interface FAQ {
  Title: string;
  FAQ: {
    id: string;
    Title: string;
    Description: string;
  }[];
}
export interface Whyaddact {
  Title: Heading[];
  pageReference?: string;
  GlobalCard: GlobalCard2[];
}

export interface GlobalCard2 {
  id?: string;
  Title: string;
  Description: string;
  Image: Image;
  Link?: Link | null;
}

export interface TechStack {
  title: string;
  description: string;
  tab: Tab[];
}
export interface Tab {
  category: {
    categoryTitle: string;
  };
  tabContent: TabContent[];
}
export interface TabContent {
  title: string;
  logo: Image | null;
}
export interface SEO {
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: {
    url: string;
  } | null;
  metaRobots: string;
  twitterCardTitle: string;
  canonicalURL: string;
  structuredData: string | null;
  languageTag: string;
}

export interface Industry {
  industryListTitle: string;
  industry_list: IndustryListItem[];
}

export interface IndustryListItem {
  Slug: string;
  listingContext: {
    title: string;
    description: string;
    image: Image | null;
    link: {
      id: string;
      href: string;
      label: string;
      isExternal: boolean;
      SubDisc: string | null;
      Icon: Image | null;
    } | null;
  } | null;
}

export interface BannerSection {
  Banner: BannerItem[];
}

export interface BannerItem {
  BannerTitle: string;
  BannerDescription: string;
  BannerLogo: Image | null;
  BannerImage: Image | null;
  isTextAlignCenter: boolean | null;
  isVideo: boolean | null;
  show_searchbox: boolean;
  videoLink: string | null;
  BannerLink: BannerLink | null;
}

export interface BannerLink {
  id: string;
  href: string;
  label: string;
  target: string;
  isExternal: boolean;
  SubDisc: string | null;
  Icon: Image | null;
}

export interface OurServiceList {
  id: string;
  isCarousel: boolean | null;
  serviceTitle: string | null;
  serviceVariant: {
    variant: string;
  } | null;
  serviceList: ServiceListItem[];
}

export interface ServiceListItem {
  listingContext: {
    id: string;
    title: string | null;
    description: string | null;
    image: Image | null;
    link: {
      id: string;
      href: string;
      label: string;
      target: string;
      isExternal: boolean;
      SubDisc: string | null;
      Icon: Image | null;
    } | null;
  } | null;
}

export interface CTA {
  CTADescription: string;
  pageReference: string;
  CTAImage: {
    Image: Image;
  }[];
  CTALink: Link[];
  Title: Heading[];
}

export interface LinkProps {
  id: string;
  href: string;
  label: string;
  target: string;
  isExternal: boolean;
  SubDisc: string | null;
  Icon: Image | null;
}

export interface OurProcess {
  Title: Heading[];
  ProcessData: ProcessDataItem[];
  link: LinkProps;
}

export interface ProcessDataItem {
  id: string;
  Title: string;
  Description: string;
}
export interface ProcessDataItem {
  id: string;
  Title: string;
  Description: string;
}

// Fetch function
export async function getQATestingSupportSlug(slug: string): Promise<QATestingDetail | null> {
  const data = await client.request<QATestingDetailResponse>(qaTestingSupportSlugQuery, {
    filters: {
      Slug: {
        eq: `/${slug}`,
      },
    },
  });

  return data.qaTestingDetails?.[0] ?? null;
}
