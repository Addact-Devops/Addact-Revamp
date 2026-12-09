import { gql } from "graphql-request";
import client from "../client";

import { IMAGE_FIELDS } from "../fragments/common";

const GET_ALL_CASE_STUDY = gql`
  query CaseStudyList {
    caseStudy {
      CaseStudyBanner {
        Banner {
          ... on ComponentBannerBanner {
            BannerTitle
            BannerDescription
            BannerImage {
      ${IMAGE_FIELDS}
    }
            show_searchbox
          }
        }
      }
    }
    addactCaseStudies(pagination: { page: 1, pageSize: 50 }) {
      ReferenceTitle
      Slug
      HeroBanner {
        ... on ComponentBlogHeroBannerBlogHeroBanner {
          PublishDate
          BannerTitle
          BannerImage {
      ${IMAGE_FIELDS}
    }
        }
      }
      caseStudySummary
      documentId
    }
  }
`;

type Image = {
  alternativeText: string;
  name: string;
  height: number;
  url: string;
  width: number;
};

export interface IAllCaseStudy {
  caseStudy: {
    CaseStudyBanner: {
      Banner: {
        BannerTitle: string;
        BannerDescription: string;
        BannerImage: Image;
        show_searchbox: boolean;
      }[];
    };
  };
  addactCaseStudies: {
    ReferenceTitle: string;
    Slug: string;
    HeroBanner: {
      PublishDate: string;
      BannerTitle: string;
      BannerImage: Image;
    }[];
    caseStudySummary: string;
    documentId: string;
  }[];
}

export async function getAllCaseStudyData(): Promise<IAllCaseStudy> {
  const data = await client.request<IAllCaseStudy>(GET_ALL_CASE_STUDY);
  return data;
}
