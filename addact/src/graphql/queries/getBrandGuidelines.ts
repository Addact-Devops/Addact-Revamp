import { gql } from "graphql-request";
import client from "../client";
import { Heading, Image } from "@/types/common";

import { LINK_FIELDS, HEADINGS_FIELDS, IMAGE_FIELDS } from "../fragments/common";

const GET_BRAND_GUIDELINES = gql`
  query BrandGuideline {
    brandGuideline {
      ReferenceTitle
      Slug
      HeroBanner {
        Banner {
          ... on ComponentBannerBanner {
            BannerTitle
            BannerDescription
            BannerImage {
      ${IMAGE_FIELDS}
    }
          }
        }
      }
      Content {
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
      FromTitle
      FormFileds {
        NameLable
        EmailLabel
        PhoneLabel
        RecipientEmails
        ButtonLabel
      }
      GuidelinePDF {
      ${IMAGE_FIELDS}
    }
    }
  }
`;

export interface BrandGuidelinesResponse {
  brandGuideline: {
    ReferenceTitle: string;
    Slug: string;
    HeroBanner: {
      Banner: {
        BannerTitle: string;
        BannerDescription: string;
        BannerImage: Image;
      }[];
    };
    Content: Heading[];
    FromTitle: string;
    FormFileds: {
      NameLable: string;
      EmailLabel: string;
      PhoneLabel: string;
      RecipientEmails: string;
      ButtonLabel: string;
    };
    GuidelinePDF: {
      alternativeText: string;
      url: string;
    };
  };
}

export async function getBrandGuidelines(): Promise<BrandGuidelinesResponse> {
  const data = await client.request<BrandGuidelinesResponse>(GET_BRAND_GUIDELINES);
  return data;
}
