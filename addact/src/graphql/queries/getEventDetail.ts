import { gql } from "graphql-request";
import client from "../client";
import { Heading, Image } from "@/types/common";

import { SEO_FIELDS, HEADINGS_FIELDS, IMAGE_FIELDS } from "../fragments/common";

const GET_EVENT_DETAIL_PAGE = gql`
  query AddactsEvents($filters: AddactEventsFiltersInput) {
    addactsEvents(filters: $filters) {
      EventBanner {
        ... on ComponentBlogHeroBannerBlogHeroBanner {
          BannerDescription
          BannerImage {
      ${IMAGE_FIELDS}
    }
          BannerTitle
          PublishDate
          eventLocation
        }
      }
      EventContent {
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
          id
          href
          label
          isExternal
        }
      }
      HeadingSection {
        ... on ComponentBaseTemplateCommonSection {
          PageTitle
        }
      }
      contact_us_card {
        ButtonLabel
        CompanyName
        EmailLabel
        NameLable
        RequirementsLabel
        RecipientEmails
        PhoneLabel
        Form {
          ... on ComponentBaseTemplatePromo {
            Title
            Description
          }
        }
      }
      SEO {
      ${SEO_FIELDS}
    }
    }
  }
`;

export interface EventDetailResponse {
  addactsEvents: {
    EventBanner: {
      BannerDescription: string;
      BannerImage: Image;
      BannerTitle: string;
      PublishDate: string;
      eventLocation: string;
    }[];
    EventContent: Heading[];
    HeadingSection: {
      PageTitle: string;
    }[];
    contact_us_card: {
      ButtonLabel: string;
      CompanyName: string;
      EmailLabel: string;
      NameLable: string;
      RequirementsLabel: string;
      RecipientEmails: string;
      PhoneLabel: string;
      Form: {
        Title: string;
        Description: string;
      }[];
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

export async function getEventDetailBySlug(slug: string): Promise<EventDetailResponse> {
  const data = await client.request<EventDetailResponse>(GET_EVENT_DETAIL_PAGE, {
    filters: {
      Slug: {
        eq: `/${slug}`,
      },
    },
  });
  return data;
}
