import { gql } from "graphql-request";
import client from "../client";
import { Image } from "@/types/common";

import { IMAGE_FIELDS } from "../fragments/common";

const GET_RECENT_PRESS_RELEASE = gql`
  query Recentitem($pagination: PaginationArg, $sort: [String]) {
    addactPressReleases(pagination: $pagination, sort: $sort) {
      HeroBanner {
        ... on ComponentBlogHeroBannerBlogHeroBanner {
          BannerTitle
          BannerImage {
      ${IMAGE_FIELDS}
    }
        }
      }
      Slug
    }
  }
`;

export interface RecentPressRelease {
  addactPressReleases: {
    HeroBanner: {
      BannerTitle: string;
      BannerImage: Image;
    }[];
    Slug: string;
  }[];
}

export async function getRecentPressRelease(options: {
  pagination?: { limit?: number; start?: number };
  sort?: string[];
}): Promise<RecentPressRelease> {
  const variables = {
    pagination: options.pagination,
    sort: options.sort,
  };

  const data = await client.request<RecentPressRelease>(GET_RECENT_PRESS_RELEASE, variables);
  return data;
}
