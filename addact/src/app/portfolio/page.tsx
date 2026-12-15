import { generatePageMetadata } from "@/utils/generatePageMetadata";
import { fetchSinglePage } from "@/utils/fetchSinglePage";
import StructuredDataScript from "@/components/atom/StructuredDataScript";
import CaseStudyListing from "./CaseStudyListing"; // Direct import (MUST be a client component)
import { Fragment } from "react";

// ✅ Server-side SEO
export async function generateMetadata() {
  return generatePageMetadata("caseStudy");
}

export default async function PortfolioPage() {
  const seoData = await fetchSinglePage("caseStudy");
  const structuredData = seoData?.SEO?.structuredData || null;

  return (
    <Fragment>
      <StructuredDataScript data={structuredData} />



      <CaseStudyListing />
    </Fragment>
  );
}
