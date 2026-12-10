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

      {/* ✅ WebSite Schema */}

      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org/",
            "@type": "WebSite",
            name: "Addact Technologies",
            url: "https://www.addact.net/blogs",
            potentialAction: {
              "@type": "SearchAction",
              target: "{search_term_string}",
              "query-input": "required name=search_term_string",
            },
          }),
        }}
      />

      {/* ✅ Organization Schema */}

      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Addact Technologies",
            alternateName: "Addact",
            url: "https://www.addact.net/",
            logo: "https://d3l7d9gtq0bnch.cloudfront.net/Logo_1_ffdf03e2d1.png",
            contactPoint: {
              "@type": "ContactPoint",
              telephone: "94272 37737",
              contactType: "emergency",
              contactOption: "TollFree",
              areaServed: ["US", "IN"],
              availableLanguage: "en",
            },
            sameAs: [
              "https://www.facebook.com/addacttech/",
              "https://x.com/AddactTech",
              "https://www.instagram.com/addacttechnologies/",
              "https://www.youtube.com/@addact3283",
              "https://www.linkedin.com/company/addact-technologies/posts/?feedView=all",
              "https://www.addact.net/",
            ],
          }),
        }}
      />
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
