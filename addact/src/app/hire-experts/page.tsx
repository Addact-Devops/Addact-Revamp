import HeroBanner from "@/components/organisms/HeroBanner";
import ClientTestimonials from "@/components/organisms/ClientTestimonials";
import OurInsights from "@/components/organisms/OurInsights";
import { notFound } from "next/navigation";
import FAQ from "@/components/organisms/FAQ";
import CtaBanner from "@/components/molecules/CtaBanner";
import IndustryMarqueeCards from "@/components/organisms/IndustryMarqueeCards";
import HowEngagementProcessWorks from "@/components/organisms/HowEngagementProcessWorks";
import { getHireExperts } from "@/graphql/queries/getHireExperts";
import WhyWorkWithUs from "@/components/organisms/WhyWorkWithUs";
import { generatePageMetadata } from "@/utils/generatePageMetadata";
import { fetchSinglePage } from "@/utils/fetchSinglePage";
import StructuredDataScript from "@/components/atom/StructuredDataScript";
import OurTechStack from "@/components/organisms/OurTechStack";
import DetailPageServices from "@/components/organisms/DetailPageServices";

export async function generateMetadata() {
  return generatePageMetadata("hireExpert");
}
export default async function umbracoPage() {
  const [data, seoData] = await Promise.all([
    getHireExperts(),
    fetchSinglePage("hireExpert"),
  ]);
  if (!data) return notFound();
  const bannerData = data.Banner?.Banner?.[0];
  const structuredData = seoData?.SEO?.structuredData || null;

  return (
    <>
      <StructuredDataScript data={structuredData} />
      <main className="bg-dark">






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
      <DetailPageServices data={data?.ourService} />
      {data?.ourprocess && <HowEngagementProcessWorks data={data?.ourprocess} />}
      {data?.whyaddact && <WhyWorkWithUs data={data.whyaddact} />}
      {/* {data?.cta2 && <CtaBanner2 data={data?.cta2} />} */}
      {/* <OurProcess data={data?.our_process} /> */}
      <OurTechStack data={data?.techStack} />
      <IndustryMarqueeCards data={data?.industry} />
      <ClientTestimonials />
      {data?.faq && <FAQ data={data?.faq} />}
      <OurInsights titleData={data?.ourInshightsTitle?.CommonTitle?.[0]} />
      {data?.cta && <CtaBanner data={data?.cta} />}
    </main>
    </>
  );
}
