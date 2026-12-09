import { Image } from "@/types/common";
import client from "../client";
import { gql } from "graphql-request";

import { IMAGE_FIELDS } from "../fragments/common";

const GET_PRESS_RELEASE_LIST_PAGE = gql`
  query PressRelease {
    pressRelease {
      PageHeading {
        PageTitle
        Slug
      }
      HeroBanner {
        Banner {
          ... on ComponentBannerBanner {
            BannerDescription
            BannerTitle
            BannerImage {
      ${IMAGE_FIELDS}
    }
          }
        }
      }
    }
    addactPressReleases {
      Slug
      HeroBanner {
        ... on ComponentBlogHeroBannerBlogHeroBanner {
          BannerTitle
          BannerImage {
      ${IMAGE_FIELDS}
    }
        }
      }
      PressReleaseSummary
    }
  }
`;

export interface PressReleaseResponse {
  pressRelease: {
    PageHeading: {
      PageTitle: string;
      Slug: string;
    };
    HeroBanner: {
      Banner: {
        BannerDescription: string;
        BannerTitle: string;
        BannerImage: Image;
      }[];
    };
  };
  addactPressReleases: {
    Slug: string;
    HeroBanner: {
      BannerTitle: string;
      BannerImage: Image;
    }[];
    PressReleaseSummary: string;
  }[];
}

export async function getPressReleaseData(): Promise<PressReleaseResponse> {
  const data = await client.request<PressReleaseResponse>(GET_PRESS_RELEASE_LIST_PAGE);
  return data;
}
