import { notFound } from "next/navigation";
import StructuredDataScript from "@/components/atom/StructuredDataScript";
import SiteDetailClient from "./SiteDetailClient";
import {
  DigitalMarketingService,
  getDigitalMarketingSlug,
} from "@/graphql/queries/getDigitalMarketingSlug";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const data: DigitalMarketingService | null = await getDigitalMarketingSlug(slug);

  if (!data || !data.SEO) return {};

  const {
    metaTitle,
    metaDescription,
    ogTitle,
    ogDescription,
    ogImage,
    metaRobots,
    twitterCardTitle,
    canonicalURL,
  } = data.SEO;

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical: canonicalURL || undefined,
    },
    openGraph: {
      title: ogTitle || metaTitle,
      description: ogDescription || metaDescription,
      images: ogImage?.url ? [{ url: ogImage.url }] : [],
    },
    twitter: {
      title: twitterCardTitle || metaTitle,
    },
    robots: metaRobots?.replace(/_/g, ", ") || undefined,
    metadataBase: new URL("https://www.addact.net"),
  };
}

const SiteDetailPage = async ({ params }: { params: Params }) => {
  const { slug } = await params;
  const data: DigitalMarketingService | null = await getDigitalMarketingSlug(slug);

  if (!data) return notFound();
  return (
    <>
      <StructuredDataScript data={data?.SEO?.structuredData} />
      <SiteDetailClient data={data} />
    </>
  );
};

export default SiteDetailPage;
