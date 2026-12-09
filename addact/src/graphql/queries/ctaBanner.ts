import { cache } from "react";
import client from "../client";
import { gql } from "graphql-request";
import { HEADINGS_FIELDS, IMAGE_FIELDS, LINK_FIELDS } from "../fragments/common";

export type CTAImage = {
    Image: {
        alternativeText: string | null;
        caption: string | null;
        width: number | null;
        height: number | null;
        url: string;
    };
};

export type CtaTitle = { h1: string } | { h2: string } | { h3: string } | { h5: string } | { h6: string };

export type CtaLink = {
    id: string;
    href: string;
    label: string;
    target: string | null;
    isExternal: boolean;
};

export type CtaBannerResponse = {
    home: {
        cta: {
            Title: CtaTitle[];
            CTAImage: CTAImage;
            CTALink: CtaLink;
        };
    };
};

export const getOurPartners = cache(async (): Promise<CtaBannerResponse> => {
    const query = gql`
        query Home {
            home {
                cta {
                    Title {
                        ${HEADINGS_FIELDS}
                    }
                    CTAImage {
                        ... on ComponentSharedImage {
                            Image {
                                ${IMAGE_FIELDS}
                                caption
                            }
                        }
                    }
                    CTALink {
                        ... on ComponentSharedLink {
                            ${LINK_FIELDS}
                        }
                    }
                }
            }
        }
    `;

    const data = await client.request(query);
    return data as CtaBannerResponse;
});
