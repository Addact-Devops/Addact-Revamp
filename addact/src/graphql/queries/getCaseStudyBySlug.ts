import { gql } from "graphql-request";
import client from "../client";

import { LINK_FIELDS, SEO_FIELDS, HEADINGS_FIELDS } from "../fragments/common";

const GET_CASE_STUDY_BY_SLUG = gql`
  query AddactCaseStudies($filters: AddactCaseStudyFiltersInput) {
    addactCaseStudies(filters: $filters) {
      SEO {
      ${SEO_FIELDS}
    }
      Slug
      HeadingSection {
        ... on ComponentBaseTemplateCommonSection {
          PageTitle
        }
      }
      HeroBanner {
        ... on ComponentBlogHeroBannerBlogHeroBanner {
          id
          BannerTitle
          BannerDescription
          PublishDate
          BannerImage {
            width
            name
            height
            url
          }
          blogcategory {
            Category {
              CategoryTitle
            }
          }
          author {
            Author {
              AuthorName
              designation {
                DesignationTitle
              }
            }
          }
          ReadNow {
      ${LINK_FIELDS}
    }
        }
        ... on Error {
          code
          message
        }
      }
      CaseStudyContent {
        ${HEADINGS_FIELDS}
... on ComponentSharedLink {
      ${LINK_FIELDS}
    }
        ... on ComponentSharedImage {
          id
          Image {
            url
            width
            name
            height
          }
        }
        ... on ComponentBaseTemplateRichtext {
          id
          Richtext
        }
        ... on Error {
          code
          message
        }
      }
      FormTitle {
        CommonTitle {
          ... on ComponentBaseTemplateTitleWithDescription {
            Title
            Description
          }
        }
      }
      CaseStudyPDF {
        url
        width
        name
        height
      }
      FormFields {
        NameLable
        EmailLabel
        PhoneLabel
        ButtonLabel
        RecipientEmails
      }
    }
  }
`;

export type CaseStudyBySlugResponse = {
  addactCaseStudies: {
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
    Slug: string;
    HeadingSection: {
      PageTitle: string;
    }[];
    HeroBanner: {
      id: string;
      BannerTitle: string;
      BannerDescription: string;
      PublishDate: string;
      BannerImage: {
        width: number;
        name: string;
        height: number;
        url: string;
      };
      blogcategory: string;
      author: string;
      ReadNow: string;
    }[];
    CaseStudyContent: {
      id: string;
      h2?: string;
      Richtext?: string;
      h3?: string;
    }[];
    FormTitle: {
      CommonTitle: {
        Title: string;
        Description: string;
      }[];
    };
    CaseStudyPDF: {
      url: string;
      width: string;
      name: string;
      height: string;
    };
    FormFields: {
      NameLable: string;
      EmailLabel: string;
      PhoneLabel: string;
      ButtonLabel: string;
      RecipientEmails: string;
    };
  }[];
};

export async function getCaseStudyBySlug(slug: string) {
  const data = await client.request<CaseStudyBySlugResponse>(GET_CASE_STUDY_BY_SLUG, {
    filters: {
      Slug: {
        eq: `/${slug}`,
      },
    },
  });

  return data.addactCaseStudies?.[0] || null;
}
