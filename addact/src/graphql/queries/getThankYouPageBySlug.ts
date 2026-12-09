import { gql } from "graphql-request";
import client from "../client";

import { LINK_FIELDS, SEO_FIELDS, HEADINGS_FIELDS, IMAGE_FIELDS } from "../fragments/common";

const GET_THANK_YOU_PAGE = gql`
  query ThankyouPages($filters: ThankyouPageFiltersInput) {
    thankyouPages(filters: $filters) {
      ReferenceTitle
      Slug
      SEO {
      ${SEO_FIELDS}
    }
      Content {
        ... on ComponentBaseTemplateRichtext {
          id
          Richtext
        }
        ... on ComponentSharedLink {
      ${LINK_FIELDS}
    }
        ${HEADINGS_FIELDS}
}
      AnimationVideo {
      ${IMAGE_FIELDS}
    }
    }
  }
`;

export interface ThankYouPageResponse {
  thankyouPages: {
    ReferenceTitle: string;
    Slug: string;
    Content: Content[];
    AnimationVideo: {
      alternativeText: string;
      name: string;
      url: string;
    };
    SEO?: {
      metaTitle?: string;
      metaDescription?: string;
      ogTitle?: string;
      ogDescription?: string;
      ogImage?: { url?: string };
      metaRobots?: string;
      twitterCardTitle?: string;
      canonicalURL?: string;
      structuredData?: Record<string, unknown>;
      languageTag?: string;
    } | null;
  }[];
}

export interface Content {
  id: string;
  h1?: string;
  Richtext?: string;
  href?: string;
  label?: string;
  target?: string;
  isExternal?: boolean;
}

export async function getThankYouPageBySlug(slug: string): Promise<ThankYouPageResponse> {
  // Ensure slug starts with leading slash because data has leading slash in Slug field
  const cleanSlug = slug.startsWith("/") ? slug : `/${slug}`;

  const data = await client.request<ThankYouPageResponse>(GET_THANK_YOU_PAGE, {
    filters: {
      Slug: {
        eq: cleanSlug,
      },
    },
  });

  return data;
}
