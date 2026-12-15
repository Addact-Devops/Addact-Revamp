import { notFound } from "next/navigation";
import HeroBanner from "@/components/organisms/HeroBanner";
import ClientTestimonials from "@/components/organisms/ClientTestimonials";
import OurInsights from "@/components/organisms/OurInsights";
import CtaBanner from "@/components/molecules/CtaBanner";
import IndustryMarqueeCards from "@/components/organisms/IndustryMarqueeCards";
import HowEngagementProcessWorks from "@/components/organisms/HowEngagementProcessWorks";
import DetailPageServices from "@/components/organisms/DetailPageServices";
import { generatePageMetadata } from "@/utils/generatePageMetadata";
import { fetchSinglePage } from "@/utils/fetchSinglePage";
import StructuredDataScript from "@/components/atom/StructuredDataScript";
import { getQATestingSupport } from "@/graphql/queries/getQATestingSupport";
import WhyWorkWithUs from "@/components/organisms/WhyWorkWithUs";
import OurTechStack from "@/components/organisms/OurTechStack";
import FAQ from "@/components/organisms/FAQ";
export async function generateMetadata() {
  return generatePageMetadata("qaTestingAndSupport");
}

export default async function QATestingSupport() {
  const [data, seoData] = await Promise.all([
    getQATestingSupport(),
    fetchSinglePage("qaTestingAndSupport"),
  ]);
  if (!data) return notFound();

  const bannerData = data.Banner?.Banner?.[0];
  const structuredData = seoData?.SEO?.structuredData || null;

  return (
    <>
      <StructuredDataScript data={structuredData} />
      <main className="bg-[#0F0F0F]">




      <HeroBanner
        title={bannerData?.BannerTitle ?? ""}
        description={bannerData?.BannerDescription?.replace(/^<p>|<\/p>$/g, "") ?? ""}
        button={{
          label: bannerData?.BannerLink?.label ?? "",
          url: bannerData?.BannerLink?.href ?? "",
        }}
        isVideo={Boolean(bannerData?.isVideo)}
        videoUrl={bannerData?.videoLink ?? ""}
        isTextAlignCenter={bannerData?.isTextAlignCenter ?? false}
        backgroundImageUrl={bannerData?.BannerImage?.url ?? ""}
      />

      {/* {data?.ourService && data.ourService.length > 0 && (
        <>
          {data.ourService.map((service, index) => (
            <DetailPageServices
              key={service.id || index}
              title={service.serviceTitle}
              isCaraousl={service.isCarousel}
              data={service}
            />
          ))}
        </>
      )} */}
      <DetailPageServices data={data?.ourService} />
      {data?.whyaddact && <WhyWorkWithUs data={data.whyaddact} />}
      <OurTechStack data={data?.techStack} />
      <HowEngagementProcessWorks data={data?.ourprocess} />
      <IndustryMarqueeCards data={data?.industry} />
      <ClientTestimonials />
      <OurInsights titleData={data?.ourInshightsTitle?.CommonTitle?.[0]} />
      {data?.faq && <FAQ data={data?.faq} />}
      {data?.cta && <CtaBanner data={data?.cta} />}
    </main>
    </>
  );
}
