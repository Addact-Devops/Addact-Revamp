export const IMAGE_FIELDS = /* GraphQL */ `
  url
  alternativeText
  width
  height
  name
`;

export const LINK_FIELDS = /* GraphQL */ `
  id
  href
  label
  target
  isExternal
`;

export const LINK_WITH_SUBDISC_FIELDS = /* GraphQL */ `
  ${LINK_FIELDS}
  SubDisc
`;

export const SEO_FIELDS = /* GraphQL */ `
  metaTitle
  metaDescription
  ogTitle
  ogDescription
  ogImage {
    url
  }
  metaRobots
  twitterCardTitle
  canonicalURL
  structuredData
  languageTag
`;

export const BANNER_FIELDS = /* GraphQL */ `
  BannerTitle
  BannerDescription
  BannerImage {
    ${IMAGE_FIELDS}
  }
  BannerLink {
    ${LINK_FIELDS}
  }
`;

export const HEADINGS_FIELDS = /* GraphQL */ `
  ... on ComponentHeadingsH6 {
    id
    h6
  }
  ... on ComponentHeadingsH5 {
    id
    h5
  }
  ... on ComponentHeadingsH4 {
    id
    h4
  }
  ... on ComponentHeadingsH3 {
    id
    h3
  }
  ... on ComponentHeadingsH2 {
    id
    h2
  }
  ... on ComponentHeadingsH1 {
    id
    h1
  }
`;
