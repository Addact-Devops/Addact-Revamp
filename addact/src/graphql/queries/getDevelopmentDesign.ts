import { gql } from "graphql-request";
import client from "../client";
import { Heading, Image, Link } from "./getHomePage";

import { LINK_FIELDS, SEO_FIELDS, HEADINGS_FIELDS, IMAGE_FIELDS } from "../fragments/common";

const developementDesignQuery = gql`
  query DevelopmentDesign {
    developmentAndDesign {
      SEO {
      ${SEO_FIELDS}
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

      ourService {
        ... on ComponentHomeServiceList {
          id
          serviceTitle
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
          serviceVariant {
            variant
          }
        }
        ... on ComponentHomeDevelopmentAndDesignListing {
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

      ourprocess {
        Title {
          ${HEADINGS_FIELDS}
}
        ProcessData {
          ... on ComponentBaseTemplateTitleWithDescription {
            id
            Title
            Description
          }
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
  }
`;

export interface DevelopmentDesignResponse {
  developmentAndDesign: DevelopmentDesign;
}

export interface DevelopmentDesign {
  SEO: SEO | null;
  Banner: BannerSection;
  cta: CTA | null;
  whyaddact: Whyaddact | null;
  faq: FAQ;
  ourInshightsTitle?: OurInshightsTitle | null;
  techStack: TechStack;
  ourService: OurServiceList[];
  industry: Industry;
  ourprocess: OurProcess;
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
  BannerLink: BannerLink;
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

export interface CTA {
  CTADescription: string;
  pageReference: string;
  CTAImage: {
    Image: Image;
  }[];
  CTALink: Link[];
  Title: Heading[];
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

export interface FAQ {
  Title: string;
  FAQ: {
    id: string;
    Title: string;
    Description: string;
  }[];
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

// Fetch function
export async function getDevelopmentDesign(): Promise<DevelopmentDesign> {
  const data = await client.request<DevelopmentDesignResponse>(developementDesignQuery);

  return data.developmentAndDesign;
}
