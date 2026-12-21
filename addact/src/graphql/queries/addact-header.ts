import { cache } from "react";
import { gql } from "graphql-request";
import client from "../client";

const HEADER_IMAGE_FIELDS = /* GraphQL */ `
  alternativeText
  url
  width
  height
`;

const HEADER_LINK_FIELDS = /* GraphQL */ `
  id
  href
  label
  target
  isExternal
  SubDisc
  Icon {
    ${HEADER_IMAGE_FIELDS}
  }
`;

const HEADER_CARD_FIELDS = /* GraphQL */ `
  title
  image {
    ${HEADER_IMAGE_FIELDS}
  }
  link {
    ${HEADER_LINK_FIELDS}
  }
`;

const GET_ADDACT_HEADER = gql`
  query AddactHeader {
    addactHeader {
      logo {
        ${HEADER_IMAGE_FIELDS}
      }
      contactButton {
        ${HEADER_CARD_FIELDS}
      }
      menu(pagination: { limit: -1 }) {
        id
        link {
          ${HEADER_LINK_FIELDS}
        }
        card {
          ${HEADER_CARD_FIELDS}
        }
        subLayers(pagination: { limit: -1 }) {
          id
          link {
            ${HEADER_LINK_FIELDS}
          }
          card {
            ${HEADER_CARD_FIELDS}
          }
          subLayers(pagination: { limit: -1 }) {
            id
            link {
              ${HEADER_LINK_FIELDS}
            }
            card {
              title
              link {
                ${HEADER_LINK_FIELDS}
              }
            }
            isCardShow
            isNavHide
          }
          isCardShow
          isNavHide
        }
        isCardShow
        isNavHide
      }
      additionalText
      announcementText {
        Title
      }
      announcementLink {
        ${HEADER_LINK_FIELDS}
      }
      contactDetails {
        ${HEADER_LINK_FIELDS}
      }
    }
  }
`;

// ─── Types ────────────────────────────────────────────────────────────────────

export interface HeaderImage {
  alternativeText?: string;
  url?: string;
  width?: number;
  height?: number;
}

export interface HeaderLink {
  id?: string;
  href?: string;
  label?: string;
  target?: string;
  isExternal?: boolean;
  SubDisc?: string;
  Icon?: HeaderImage;
}

// Card.link is a single Link (repeatable: false)
export interface HeaderCard {
  title?: string;
  image?: HeaderImage;
  link?: HeaderLink; // SINGLE, not array
}

// Layer 3 — deepest level
export interface HeaderSubLayer2 {
  id?: string;
  link?: HeaderLink; // SINGLE (repeatable: false)
  card?: HeaderCard; // SINGLE (repeatable: false)
  isCardShow?: boolean;
  isNavHide?: boolean;
}

// Layer 2
export interface HeaderSubLayer {
  id?: string;
  link?: HeaderLink; // SINGLE (repeatable: false)
  card?: HeaderCard; // SINGLE (repeatable: false)
  subLayers?: HeaderSubLayer2[]; // ARRAY (repeatable: true)
  isCardShow?: boolean;
  isNavHide?: boolean;
}

// Layer 1 — top-level menu item
export interface HeaderMenuItem {
  id?: string;
  link?: HeaderLink; // SINGLE (repeatable: false)
  card?: HeaderCard; // SINGLE (repeatable: false)
  subLayers?: HeaderSubLayer[]; // ARRAY (repeatable: true)
  isCardShow?: boolean;
  isNavHide?: boolean;
}

// contactButton is a single Card (repeatable: false)
export interface AddactHeaderData {
  logo?: HeaderImage;
  contactButton?: HeaderCard; // SINGLE (repeatable: false)
  menu?: HeaderMenuItem[]; // ARRAY (repeatable: true)
  additionalText?: string;
  announcementText?: {
    Title?: string;
  };
  announcementLink?: HeaderLink;
  contactDetails?: HeaderLink[]; // ARRAY (repeatable: true)
  festivalBanner?: {
    name?: string;
    bannerText?: string;
    bannerLink?: string;
    primaryColor?: string;
    accentColor?: string;
  };
}

export interface AddactHeaderResponse {
  addactHeader: AddactHeaderData;
}

// ─── Fetcher ──────────────────────────────────────────────────────────────────

export const getAddactHeaderData = cache(async (): Promise<AddactHeaderResponse> => {
  const data = await client.request<AddactHeaderResponse>(GET_ADDACT_HEADER);
  return data;
});
