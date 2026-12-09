import { gql } from "graphql-request";
import client from "../client"; // Adjust path if needed
import { Image, Link } from "@/types/common";

import { LINK_FIELDS, SEO_FIELDS, IMAGE_FIELDS } from "../fragments/common";

export const GET_CONTACT_US = gql`
  query Contactus {
    contactus {
      PageHeading {
        PageTitle
        Slug
      }
      banner {
        Banner {
          ... on ComponentBannerBanner {
            BannerImage {
      ${IMAGE_FIELDS}
    }
            BannerTitle
            BannerDescription
            BannerLink {
              href
              label
            }
          }
        }
      }
      AddactTeamImage {
      ${IMAGE_FIELDS}
    }
      TitleLine1
      TitleLine2
      Descriptions
      ContactUsAvailability {
        Days
        Availability
      }
      AddressContent {
        OfficeCountry
        OfficeCity
        Address
        ContactUsEmailPhone {
          Label
          Link
        }
        MapIframe
      }
      ContactUsFormBlock {
        LeftTitle
        LeftDescription
        LeftBackgroundImage {
      ${IMAGE_FIELDS}
    }
        RightTitle
        RightDescription
        RecipientEmails
      }
      contactus {
        Form {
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
        pageReference
        RecipientEmails
      }
      SEO {
      ${SEO_FIELDS}
    }
    }
  }
`;

export interface ImageType {
  url: string;
  alternativeText: string;
  width: number;
  height: number;
}

export interface RichTextBlock {
  type: string;
  children: {
    text: string;
    type?: string;
  }[];
}

export interface ContactUsResponse {
  contactus: {
    PageHeading: {
      PageTitle: string;
      Slug: string;
    };
    banner: {
      Banner: {
        BannerImage: ImageType;
        BannerTitle: string;
        BannerDescription: string;
        BannerLink: {
          href: string;
          label: string;
        };
      }[];
    };
    AddactTeamImage: ImageType;
    TitleLine1: string;
    TitleLine2: string;
    Descriptions: RichTextBlock[];
    ContactUsAvailability: {
      Days: string;
      Availability: string;
    }[];
    AddressContent: {
      OfficeCountry: string;
      OfficeCity: string;
      Address: string;
      ContactUsEmailPhone: {
        Label: string;
        Link: string;
      }[];
      MapIframe: RichTextBlock[];
    };
    ContactUsFormBlock: {
      LeftTitle: string;
      LeftDescription: string;
      LeftBackgroundImage: ImageType;
      RightTitle: string;
      RightDescription: string;
      RecipientEmails: string;
    };
    contactus: CONTACTUS;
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
  };
}

export interface CONTACTUS {
  pageReference: string;
  RecipientEmails: string;
  Form: {
    id: string;
    Title: string;
    Description: string;
    Image: Image;
    Link: Link;
  }[];
}

export async function getContactUsData(): Promise<ContactUsResponse> {
  const data = await client.request<ContactUsResponse>(GET_CONTACT_US);
  return data;
}
