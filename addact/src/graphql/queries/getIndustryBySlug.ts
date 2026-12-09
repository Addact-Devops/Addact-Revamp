// src/graphql/queries/getIndustryBySlug.ts
import { gql } from "graphql-request";
import client from "../client";
import { Heading, Image } from "./getHomePage";

import { SEO_FIELDS, IMAGE_FIELDS, HEADINGS_FIELDS } from "../fragments/common";

/**
 * Main detail query — filtered by slug.
 * Now includes `faq`, `ContactUs`, and newly added `ProjectHighlights`.
 */
const GET_INDUSTRY_BY_SLUG = gql`
  query GetIndustryBySlug($slug: String!) {
    industryDetailPages(filters: { Slug: { eq: $slug } }) {
      Slug
      ReferenceTitle

      SEO {
      ${SEO_FIELDS}
    }

      HeroBanner {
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

      OurPartner {
        Title {
          ${HEADINGS_FIELDS}
}
        Image {
          ... on ComponentSharedImage {
            Image {
      ${IMAGE_FIELDS}
    }
          }
        }
      }

      OurChallenges {
        Title
        NumberTitleContent {
          Number
          Title
          Content
        }
      }

      OurSolutions {
        Title
        SolutionsCards {
          Title
          Description
        }
      }

      global_card {
        Title {
          ... on ComponentHeadingsH1 {
            h1
            id
          }
          ... on ComponentHeadingsH2 {
            h2
            id
          }
          ${HEADINGS_FIELDS}
... on ComponentBaseTemplateRichtext {
            id
            Richtext
          }
        }
        GlobalCard {
          ... on ComponentBaseTemplatePromo {
            Title
            Description
            Image {
      ${IMAGE_FIELDS}
    }
          }
        }
      }

      client_testimonial {
        Title
        Item {
          quote
          author_name
          author_position
          rating
        }
      }

      cta {
        CTADescription
        CTAImage {
          ... on ComponentSharedImage {
            Image {
      ${IMAGE_FIELDS}
    }
          }
        }
        CTALink {
          ... on ComponentSharedLink {
            label
            href
            target
          }
        }
        Title {
          ${HEADINGS_FIELDS}
... on Error {
            code
            message
          }
        }
        slug
      }

      faq {
        ReferenceTitle
        Title
        FAQ {
          Title
          Description
        }
      }

      ContactUs {
        pageReference
        Form {
          ... on ComponentBaseTemplatePromo {
            Title
            Description
            Image {
      ${IMAGE_FIELDS}
    }
          }
        }
        NameLable
        CompanyName
        RequirementsLabel
        ButtonLabel
        EmailLabel
        RecipientEmails
      }

      # ✅ Newly added component block
      ProjectHighlights {
        Title
        addact_case_studies {
          Slug
          HeroBanner {
            ... on ComponentBlogHeroBannerBlogHeroBanner {
              BannerTitle
              PublishDate
              BannerImage {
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
    }
  }
`;

/** Slugs helper for SSG/ISR. */
const GET_INDUSTRY_SLUGS = gql`
  query GetIndustrySlugs {
    industryDetailPages {
      Slug
    }
  }
`;

// -------------------- Types --------------------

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

export type IndustryDetail = {
  Slug: string;
  ReferenceTitle?: string;

  SEO?: {
    metaTitle?: string;
    metaDescription?: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: { url?: string } | null;
    metaRobots?: string | null;
    twitterCardTitle?: string | null;
    canonicalURL?: string | null;
    structuredData?: Record<string, unknown> | null;
    languageTag?: string | null;
  } | null;

  HeroBanner?: {
    Banner?: {
      BannerTitle?: string | null;
      BannerDescription?: string | null;
      BannerImage?: {
        url?: string | null;
        alternativeText?: string | null;
        width?: number | null;
        height?: number | null;
      } | null;
      BannerLink?: {
        href?: string | null;
        label?: string | null;
        target?: string | null;
        SubDisc?: string | null;
      } | null;
      isTextAlignCenter: boolean | null;
      isVideo: boolean | null;
      show_searchbox: boolean | null;
      videoLink: string | null;
      BannerLogo: Image | null;
    }[];
  } | null;

  OurPartner?: {
    Title?: Array<
      | { id?: string; h1?: string }
      | { id?: string; h2?: string }
      | { id?: string; h3?: string }
      | { id?: string; h5?: string }
      | { id?: string; h6?: string }
    > | null;
    Image?: { Image?: { url?: string; alternativeText?: string | null } | null }[] | null;
  } | null;

  OurChallenges?: {
    Title?: string | null;
    NumberTitleContent?: { Number?: string; Title?: string; Content?: string }[] | null;
  } | null;

  OurSolutions?: {
    Title?: string | null;
    SolutionsCards?: { Title?: string | null; Description?: string | null }[] | null;
  } | null;

  Tech_Stack?: {
    ExpertiseTitle?: { Title?: string | null }[] | null;
    CMS?: Array<{
      Title?: string | null;
      Links?: {
        label?: string | null;
        target?: string | null;
        href?: string | null;
        SubDisc?: string | null;
        Icon?: {
          url?: string | null;
          height?: number | null;
          alternativeText?: string | null;
          width?: number | null;
        } | null;
      } | null;
      Icons?: {
        url?: string | null;
        alternativeText?: string | null;
        width?: number | null;
        height?: number | null;
      } | null;
      ClassName?: string | null;
    }> | null;
  } | null;

  global_card?: {
    Title?: Array<
      | { id?: string; h1?: string }
      | { id?: string; h2?: string }
      | { id?: string; h3?: string }
      | { id?: string; h5?: string }
      | { id?: string; h6?: string }
      | { id?: string; Richtext?: string }
    > | null;
    GlobalCard?: Array<{
      Title?: string | null;
      Description?: string | null;
      Image?: {
        url?: string | null;
        alternativeText?: string | null;
        width?: number | null;
        height?: number | null;
      } | null;
    }> | null;
  } | null;

  client_testimonial?: {
    Title?: string | null;
    Item?: Array<{
      quote?: unknown;
      author_name?: string | null;
      author_position?: string | null;
      rating?: string | null;
    }> | null;
  } | null;

  cta?: {
    CTADescription?: string | null;
    CTAImage: {
      Image: {
        alternativeText: string | null;
        height: number;
        name: string;
        url: string;
        width: number;
      };
    }[];
    CTALink: {
      href: string;
      id: string;
      isExternal: boolean;
      label: string;
      target: string;
    }[];
    Title: Heading[];
  };

  faq?: {
    ReferenceTitle?: string | null;
    Title?: string | null;
    FAQ?: { Title?: string | null; Description?: string | null }[] | null;
  } | null;

  ContactUs?: {
    pageReference?: string | null;
    Form?: Array<{
      Title?: string | null;
      Description?: string | null;
      Image?: {
        url?: string | null;
        alternativeText?: string | null;
        width?: number | null;
        height?: number | null;
      } | null;
    }> | null;
    NameLable?: string | null;
    CompanyName?: string | null;
    RequirementsLabel?: string | null;
    ButtonLabel?: string | null;
    EmailLabel?: string | null;
    RecipientEmails?: string | null;
  } | null;

  /** ✅ New type for ProjectHighlights */
  ProjectHighlights?: {
    Title?: string | null;
    addact_case_studies?: Array<{
      Slug?: string | null;
      HeroBanner?: Array<{
        BannerTitle?: string | null;
        PublishDate?: string | null;
        BannerImage?: {
          url?: string | null;
          alternativeText?: string | null;
          width?: number | null;
          height?: number | null;
        } | null;
      }> | null;
    }> | null;
  } | null;

  techStack?: TechStack | null;
};

export type IndustryBySlugResponse = {
  industryDetailPages: IndustryDetail[];
};

// -------------------- Fetchers --------------------

export async function getIndustryBySlug(slug: string) {
  const normalized = slug.startsWith("/") ? slug : `/${slug}`;
  const data = await client.request<IndustryBySlugResponse>(GET_INDUSTRY_BY_SLUG, {
    slug: normalized,
  });
  return data.industryDetailPages?.[0] || null;
}

export async function getAllIndustrySlugs() {
  const data = await client.request<{
    industryDetailPages: { Slug: string }[];
  }>(GET_INDUSTRY_SLUGS);
  return (data.industryDetailPages || []).map((i) => i.Slug?.replace(/^\//, "")).filter(Boolean);
}
