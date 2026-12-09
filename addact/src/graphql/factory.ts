import { cache } from "react";
import type { Variables } from "graphql-request";
import client from "./client";

/**
 * Creates a React-cached GraphQL query fetcher for single-type or parameterless queries.
 * Deduplicates identical POST requests within the same server render pass.
 */
export function createSingleTypeQuery<TResponse>(query: string): () => Promise<TResponse> {
  return cache(async (): Promise<TResponse> => {
    return client.request<TResponse>(query);
  });
}

/**
 * Creates a React-cached GraphQL query fetcher that accepts variables.
 */
export function createCachedQuery<TResponse, TVariables extends Variables = Variables>(
  query: string,
): (variables?: TVariables) => Promise<TResponse> {
  return cache(async (variables?: TVariables): Promise<TResponse> => {
    return client.request<TResponse>(query, variables);
  });
}

/**
 * Creates a React-cached GraphQL query fetcher for slug-based detail pages.
 */
export function createSlugQuery<TResponse>(
  query: string,
): (slug: string) => Promise<TResponse> {
  return cache(async (slug: string): Promise<TResponse> => {
    return client.request<TResponse>(query, { slug });
  });
}
