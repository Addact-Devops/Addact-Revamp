import { gql } from "graphql-request";
import client from "../client";
import { Heading, Image, Link } from "@/types/common";

import { SEO_FIELDS, HEADINGS_FIELDS, IMAGE_FIELDS } from "../fragments/common";

const GET_PRESS_RELEASE_DETAIL_PAGE = gql`
  query AddactPressReleases($filters: AddactPressReleaseFiltersInput) {
    addactPressReleases(filters: $filters) {
      SEO {
      ${SEO_FIELDS}
    }
      HeroBanner {
        ... on ComponentBlogHeroBannerBlogHeroBanner {
          BannerTitle
          BannerDescription
          BannerImage {
      ${IMAGE_FIELDS}
    }
        }
      }
      PressContent {
        ... on ComponentSharedLink {
          id
          href
          label
          isExternal
        }
        ... on ComponentSharedImage {
          id
          Image {
      ${IMAGE_FIELDS}
    }
        }
        ${HEADINGS_FIELDS}
... on ComponentBaseTemplateRichtext {
          id
          Richtext
        }
      }
      social_icons {
        SocialIcon {
          ... on ComponentBaseTemplateLinkImage {
            Title
            Links {
              href
              id
              isExternal
              label
            }
            Icons {
      ${IMAGE_FIELDS}
    }
            HoverIcon {
      ${IMAGE_FIELDS}
    }
          }
        }
      }
    }
  }
`;

export interface PressReleaseDetailResponse {
  addactPressReleases: {
    SEO: {
      metaTitle: string | null;
      metaDescription: string | null;
      ogTitle: string | null;
      ogDescription: string | null;
      ogImage: { url: string | null } | null;
      metaRobots: string | null;
      twitterCardTitle: string | null;
      canonicalURL: string | null;
      structuredData: Record<string, unknown> | null;
      languageTag: string | null;
    } | null;
    HeroBanner: {
      BannerTitle: string;
      BannerDescription: string;
      BannerImage: Image;
    }[];
    PressContent: Heading[];
    social_icons: {
      SocialIcon: {
        Title: string;
        Links: Link;
        Icons: Image;
        HoverIcon: Image;
      }[];
    }[];
  }[];
}

export async function getPressReleaseDetailBySlug(
  slug: string,
): Promise<PressReleaseDetailResponse> {
  const data = await client.request<PressReleaseDetailResponse>(GET_PRESS_RELEASE_DETAIL_PAGE, {
    filters: {
      Slug: {
        eq: `/${slug}`,
      },
    },
  });
  return data;
}
