import HeroBanner from "@/components/organisms/HeroBanner";
import VideoList from "@/components/organisms/VideoList";
import { getVideosPageData } from "@/graphql/queries/getVideos";
import { generatePageMetadata } from "@/utils/generatePageMetadata";
import { fetchSinglePage } from "@/utils/fetchSinglePage";
import StructuredDataScript from "@/components/atom/StructuredDataScript";

export async function generateMetadata() {
  return generatePageMetadata("videoListing");
}

export default async function VideosPage() {
  const [data, seoData] = await Promise.all([
    getVideosPageData(),
    fetchSinglePage("videoListing"),
  ]);

  const banner = data.videoListing.banner.Banner?.[0];
  const videos = data.videoListing.VideoList;
  const structuredData = seoData?.SEO?.structuredData || null;

  return (
    <>
      <StructuredDataScript data={structuredData} />
      <main className="bg-[#f4f4f4]">






      <HeroBanner
        title={banner?.BannerTitle || ""}
        description={banner?.BannerDescription || ""}
        backgroundImageUrl={banner?.BannerImage?.url || ""}
        showAnchorLinks={false} // No anchor links on videos page
      />

      <VideoList videoList={videos} />
    </main>
    </>
  );
}
