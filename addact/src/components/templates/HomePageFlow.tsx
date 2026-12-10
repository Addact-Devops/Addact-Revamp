"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import type { HomeItems } from "@/graphql/queries/getHomePage";

import HomeBanner from "@/components/organisms/HomeBanner";
import WhoWeAre from "@/components/organisms/WhoWeAre";
import IntroSplash from "../organisms/IntroSplash";

const OurCapabilities = dynamic(() => import("@/components/organisms/OurCapabilities"), {
  ssr: false,
});
const BuildingAIEcosystem = dynamic(() => import("@/components/organisms/BuildingAIEcosystem"), {
  ssr: false,
});
const CtaBanner = dynamic(() => import("@/components/molecules/CtaBanner"), { ssr: false });
const OurProcess = dynamic(() => import("@/components/organisms/OurProcess"), { ssr: false });
const ClientTestimonials = dynamic(() => import("@/components/organisms/ClientTestimonials"), {
  ssr: false,
});
const OurInsights = dynamic(() => import("@/components/organisms/OurInsights"), { ssr: false });
const IndustryMarqueeCards = dynamic(() => import("../organisms/IndustryMarqueeCards"), {
  ssr: false,
});
const WhyWorkWithUs = dynamic(() => import("../organisms/WhyWorkWithUs"), { ssr: false });

interface HomePageFlowProps {
  homeData: HomeItems;
}

const HomePageFlow = ({ homeData }: HomePageFlowProps) => {
  const [isIntroVisible, setIsIntroVisible] = useState(true);

  useEffect(() => {
    // Disable browser scroll restoration so refresh always starts at top.
    if (typeof window !== "undefined" && "scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIsIntroVisible(false);
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      {isIntroVisible && (
        <IntroSplash
          onComplete={handleIntroComplete}
          animationTitle={homeData?.animationBanner?.animationTitle}
          firstAnimationImage={homeData?.animationBanner?.firstAnimationImage}
          secondAnimationImage={homeData?.animationBanner?.secondAnimationImage}
        />
      )}

      <main className="bg-dark">
        <HomeBanner data={homeData?.animationBanner} />
        {/* <OurPartners /> */}
        <WhoWeAre data={homeData?.whoarewe} />
        <OurCapabilities data={homeData?.ourCapabilitiy} />
        <BuildingAIEcosystem data={homeData?.aiEcoSystem} />
        <IndustryMarqueeCards data={homeData?.industry} />
        <WhyWorkWithUs data={homeData?.whyaddact} />
        {/* <OurServices data={homeData?.ourservices} /> */}
        {/* <OurCmsExperts /> */}
        {/* <WhyAddact data={homeData?.whyaddact} /> */}
        {homeData?.ourprocess && <OurProcess data={homeData?.ourprocess} />}
        <ClientTestimonials />
        <OurInsights />
        <CtaBanner data={homeData?.cta} />
        {/* <GlobeAnimation data={homeData?.GlobeAnimation} />
         */}
      </main>
    </>
  );
};

export default HomePageFlow;
