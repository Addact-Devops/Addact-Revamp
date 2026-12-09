import { gql } from "graphql-request";
import client from "../client";

import { LINK_FIELDS, IMAGE_FIELDS } from "../fragments/common";

const GET_HEADER = gql`
  query Headers {
    headers {
      HeaderLogo {
      ${IMAGE_FIELDS}
    }
      main_navigations {
        Parent {
          HeaderNavLink {
            ... on ComponentBaseTemplateTitle {
              Title
            }
          }
          ReferenceTitle
        }
        SubNavLink {
          ... on ComponentSharedLink {
            href
            isExternal
            id
            label
            target
            SubDisc
            Icon {
      ${IMAGE_FIELDS}
    }
          }
        }
        ReferenceTitle
        SubNavImage {
      ${IMAGE_FIELDS}
    }
      }
      contact_us {
        ... on ComponentSharedLink {
      ${LINK_FIELDS}
    }
      }
    }
  }
`;

export interface HeaderItem {
  HeaderLogo: {
    width: number;
    url: string;
    height: number;
    name: string;
    alternativeText: string;
  };
  main_navigations: {
    Parent: {
      HeaderNavLink: {
        Title: string;
      }[];
      ReferenceTitle: string;
    };
    SubNavLink: {
      href: string;
      isExternal?: boolean;
      id?: string;
      label?: string;
      target?: string;
      SubDisc?: string;
      Icon?: {
        url: string;
        alternativeText: string;
        height: number;
        width: number;
      };
    }[];
    ReferenceTitle: string;
    SubNavImage: {
      alternativeText: string;
      height: number;
      name: string;
      url: string;
      width: number;
    };
  }[];
  contact_us: {
    id: string;
    href: string;
    label: string;
    target: string;
    isExternal: boolean;
  }[];
}

export interface HeaderResponse {
  headers: HeaderItem[];
}

export interface HeaderProps {
  data: HeaderResponse;
}

export async function getHeaderData(): Promise<HeaderResponse> {
  const data = await client.request<HeaderResponse>(GET_HEADER);
  return data;
}
