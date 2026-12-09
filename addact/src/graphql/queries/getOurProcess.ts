import client from "../client";
import { gql } from "graphql-request";

import { HEADINGS_FIELDS } from "../fragments/common";

type Heading = {
  h1?: string;
  h2?: string;
  h3?: string;
  h4?: string;
  h5?: string;
  h6?: string;
};

type ProcessItem = {
  id: string;
  Title: string;
  Description: string;
};

export type OurProcessData = {
  home: {
    ourprocess: {
      Title: Heading[];
      ProcessData: ProcessItem[];
    };
  };
};

export const getOurProcess = async (): Promise<OurProcessData> => {
  const query = gql`
    query Home {
      home {
        ourprocess {
          Title {
            ${HEADINGS_FIELDS}
}
          ProcessData {
            ... on ComponentBaseTemplateTitleWithDescription {
              id
              Title
              Description
            }
          }
        }
      }
    }
  `;

  const data = await client.request<OurProcessData>(query); // ✅ type assertion here
  return data;
};
