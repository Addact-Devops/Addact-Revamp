import { gql } from "graphql-request";
import client from "../client";
import { Image, Link } from "@/types/common";

import { LINK_FIELDS, SEO_FIELDS, HEADINGS_FIELDS, IMAGE_FIELDS } from "../fragments/common";

const GET_CAREER_DETAIL = gql`
  query careerDetailBySlug($filters: CareerDetailFiltersInput) {
    careerDetails(filters: $filters) {
      Banner {
        ... on ComponentBannerBanner {
          BannerDescription
          BannerImage {
      ${IMAGE_FIELDS}
    }
          BannerTitle
          show_searchbox
          BannerLink {
      ${LINK_FIELDS}
    }
        }
      }
      JobDescription {
        ${HEADINGS_FIELDS}
... on ComponentBaseTemplateRichtext {
          id
          Richtext
        }
        ... on ComponentSharedLink {
      ${LINK_FIELDS}
    }
        ... on ComponentSharedImage {
          id
          Image {
      ${IMAGE_FIELDS}
    }
        }
      }
      PageHeading {
        PageTitle
        Slug
      }

      Slug
      ReferenceTitle
      careers_form {
        LeftInsights {
          Title
          Description
          Image {
      ${IMAGE_FIELDS}
    }
        }
        FormFields {
          Form {
            ... on ComponentBaseTemplatePromo {
              Title
              Description
              Image {
      ${IMAGE_FIELDS}
    }
              Link {
                label
              }
            }
          }
          NameLable
          EmailLabel
          PhoneLabel
          GeneralText
          RecipientEmails
          ButtonLabel
        }
        fieldName {
          Title
        }
      }

      # ✅ Added SEO fields exactly as per your requirement
      SEO {
      ${SEO_FIELDS}
    }
    }
  }
`;

export interface CareerDetailResponse {
  careerDetails: {
    Banner: {
      BannerDescription: string;
      BannerImage: Image;
      BannerTitle: string;
      show_searchbox: boolean;
      BannerLink: Link;
    }[];
    JobDescription: {
      id: string;
      Richtext?: string;
      h2?: string;
    }[];
    PageHeading: {
      PageTitle: string;
      Slug: string;
    }[];
    Slug: string;
    ReferenceTitle: string;
    careers_form: {
      LeftInsights: {
        Title: string;
        Description: string;
        Image: Image;
      };
      FormFields: {
        Form: {
          Title: string;
          Description: string;
          Image?: Image;
          Link?: Link;
        }[];
        NameLable: string;
        EmailLabel: string;
        PhoneLabel: string;
        GeneralText: string;
        RecipientEmails: string;
        ButtonLabel: string;
      };

      fieldName: {
        Title: string;
      }[];
    };

    SEO: {
      metaTitle: string;
      metaDescription: string;
      ogTitle: string;
      ogDescription: string;
      ogImage: {
        url: string;
      };
      metaRobots: string;
      twitterCardTitle: string;
      canonicalURL: string;
      structuredData: string;
      languageTag: string;
    };
  }[];
}

export async function getCareerDetailsData(slug: string) {
  const data = await client.request<CareerDetailResponse>(GET_CAREER_DETAIL, {
    filters: {
      Slug: {
        eq: `/${slug}`,
      },
    },
  });

  return data;
}
