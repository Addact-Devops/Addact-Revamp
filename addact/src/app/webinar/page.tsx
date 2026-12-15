import EventCard from "@/components/molecules/EventCard";
import HeroBanner from "@/components/organisms/HeroBanner";
import { getWebinarListData } from "@/graphql/queries/getWebinarList";
import { notFound } from "next/navigation";
import { generatePageMetadata } from "@/utils/generatePageMetadata";
import { fetchSinglePage } from "@/utils/fetchSinglePage";
import StructuredDataScript from "@/components/atom/StructuredDataScript";

export async function generateMetadata() {
  return generatePageMetadata("webinar");
}

export default async function SitecorePage() {
  const [data, seoData] = await Promise.all([
    getWebinarListData(),
    fetchSinglePage("webinar"),
  ]);
  if (!data) return notFound();

  const banner = data.webinar.HeroBanner.Banner[0];
  const structuredData = seoData?.SEO?.structuredData || null;

  return (
    <>
      <StructuredDataScript data={structuredData} />
      <div>



      <HeroBanner
        title={banner.BannerTitle || ""}
        description={banner.BannerDescription || ""}
        backgroundImageUrl={banner.BannerImage?.url || ""}
      />
      <div className="pt-24">
        {data.addactWebinars.map((event, index: number) => {
          const banner = event.HeroBanner[0];
          const formattedDate = banner.PublishDate
            ? new Date(banner.PublishDate).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : undefined;

          return (
            <EventCard
              key={index}
              pageType="Webinar"
              title={banner.BannerTitle}
              date={formattedDate}
              description={banner.BannerDescription}
              imageUrl={banner.BannerImage.url}
              slug={event.Slug}
            />
          );
        })}
      </div>
    </div>
    </>
  );
}
