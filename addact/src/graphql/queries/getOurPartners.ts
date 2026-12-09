// graphql/queries/getOurPartners.ts
import client from "../client";
import { gql } from "graphql-request";

import { IMAGE_FIELDS, HEADINGS_FIELDS } from "../fragments/common";

export type PartnerImage = {
  Image: {
    url: string;
    alternativeText: string | null;
  };
};

export type PartnerTitle =
  | { h1: string }
  | { h2: string }
  | { h3: string }
  | { h5: string }
  | { h6: string };

export type OurPartnerResponse = {
  home: {
    ourpartner: {
      Title: PartnerTitle[];
      Image: PartnerImage[];
    };
  };
};

export const getOurPartners = async (): Promise<OurPartnerResponse> => {
  const query = gql`
    query Home {
      home {
        ourpartner {
          Title {
            ${HEADINGS_FIELDS}
}
          Image {
            ... on ComponentSharedImage {
              Image {
      ${IMAGE_FIELDS}
    }
            }
          }
        }
      }
    }
  `;

  const data = await client.request(query);
  return data as OurPartnerResponse;
};
