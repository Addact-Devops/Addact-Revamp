import { gql } from "graphql-request";
import client from "../client";
import { Heading, Image } from "@/types/common";

import { LINK_FIELDS, SEO_FIELDS, HEADINGS_FIELDS, IMAGE_FIELDS } from "../fragments/common";

const GET_WEBINAR_DETAIL_PAGE = gql`
  query AddactWebinars($filters: AddactWebinarFiltersInput) {
    addactWebinars(filters: $filters) {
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
          PublishDate
          ReadNow {
            id
            href
            label
            isExternal
          }
        }
      }
      WebinarContent {
        ${HEADINGS_FIELDS}
... on ComponentBaseTemplateRichtext {
          id
          Richtext
        }
        ... on ComponentSharedImage {
          id
          Image {
      ${IMAGE_FIELDS}
    }
        }
        ... on ComponentSharedLink {
      ${LINK_FIELDS}
    }
      }
      Speakers {
        Author {
          AuthorImage {
      ${IMAGE_FIELDS}
    }
          AuthorName
          designation {
            DesignationTitle
          }
        }
      }
      Host {
        Author {
          AuthorImage {
      ${IMAGE_FIELDS}
    }
          AuthorName
          designation {
            DesignationTitle
          }
        }
      }
    }
  }
`;

export interface WebinarDetailResponse {
  addactWebinars: {
    SEO?: {
      metaTitle?: string;
      metaDescription?: string;
      ogTitle?: string;
      ogDescription?: string;
      ogImage?: { url: string };
      metaRobots?: string;
      twitterCardTitle?: string;
      canonicalURL?: string;
      structuredData?: string;
      languageTag?: string;
    };
    HeroBanner: {
      BannerTitle: string;
      BannerDescription: string;
      BannerImage: Image;
      PublishDate: string;
      ReadNow: {
        id: string;
        href: string;
        label: string;
        isExternal: boolean;
      };
    }[];
    WebinarContent: Heading[];
    Speakers: {
      Author: {
        AuthorImage: Image;
        AuthorName: string;
        designation: {
          DesignationTitle: string;
        };
      };
    }[];
    Host: {
      Author: {
        AuthorImage: Image;
        AuthorName: string;
        designation: {
          DesignationTitle: string;
        };
      };
    }[];
  }[];
}

export async function getWebinarDetailBySlug(slug: string): Promise<WebinarDetailResponse> {
  const data = await client.request<WebinarDetailResponse>(GET_WEBINAR_DETAIL_PAGE, {
    filters: {
      Slug: {
        eq: `/${slug}`,
      },
    },
  });
  return data;
}
