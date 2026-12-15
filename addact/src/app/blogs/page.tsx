import { generatePageMetadata } from "@/utils/generatePageMetadata";
import type { Metadata } from "next";
import { fetchSinglePage } from "@/utils/fetchSinglePage";
import BlogListContent from "./BlogListContent";
import { Suspense } from "react";
import StructuredDataScript from "@/components/atom/StructuredDataScript";

export async function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata("blogs");
}

export default async function BlogListPage() {
  const seoData = await fetchSinglePage("blogs");
  const structuredData = seoData?.SEO?.structuredData || null;

  return (
    <>
      <StructuredDataScript data={structuredData} />




      <Suspense
        fallback={
          <div className="min-h-[400px] flex items-center justify-center bg-[#0F0F0F] text-white pt-[120px] pb-[60px]">
            <h1 className="!font-bold !text-[33px] md:!text-[45px] leading-[55px] 2xl:!text-[60px] 2xl:!leading-[63px]">
              The think tank
            </h1>
          </div>
        }
      >
        <BlogListContent data={seoData} />
      </Suspense>
    </>
  );
}
