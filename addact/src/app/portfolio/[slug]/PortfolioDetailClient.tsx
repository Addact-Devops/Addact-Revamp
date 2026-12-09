"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { CaseStudyBySlugResponse, getCaseStudyBySlug } from "@/graphql/queries/getCaseStudyBySlug";
import BlogContentRenderer from "@/components/organisms/BlogContentRenderer";
import DownloadForm from "@/components/templates/downloadForm";
import "../../../styles/components/caseStudy-detail.scss";
import Loader from "@/components/atom/loader";
import { notFound } from "next/navigation";

export default function PortfolioDetailClient({
  slug,
  initialData,
}: {
  slug: string;
  initialData?: CaseStudyBySlugResponse["addactCaseStudies"][number];
}) {
  const [caseStudy, setCaseStudy] = useState<
    CaseStudyBySlugResponse["addactCaseStudies"][number] | undefined
  >(initialData);
  const [loading, setLoading] = useState(!initialData);

  useEffect(() => {
    if (!initialData && slug) {
      const fetchData = async () => {
        const result = await getCaseStudyBySlug(slug);
        setCaseStudy(result);
        setLoading(false);
      };
      fetchData();
    }
  }, [slug, initialData]);

  if (loading) {
    return <Loader />;
  }

  if (!caseStudy) return notFound();

  const hero = caseStudy.HeroBanner[0];
  const formTitle = caseStudy.FormTitle.CommonTitle[0];
  const pdf = caseStudy.CaseStudyPDF;
  const formFields = caseStudy.FormFields;

  return (
    <div className="flex flex-col pt-[60px] md:pt-[120px]">
      <section className="container-main relative w-full text-white overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-6 mx-auto py-[40px] md:py-24">
          <div>
            <p className="text-lg text-white mb-2.5 border rounded max-w-none inline-block px-2 border-[#676767]">
              {hero.PublishDate}
            </p>
            <h1 className="text-3xl md:text-5xl font-bold mt-2">{hero.BannerTitle}</h1>
          </div>
          <div className="relative aspect-[16/9] md:aspect-auto w-full h-60 md:h-auto">
            <Image
              src={hero.BannerImage.url}
              alt={hero.BannerImage.name}
              width={hero.BannerImage.width}
              height={hero.BannerImage.height}
              className="object-cover rounded-lg"
            />
          </div>
        </div>
      </section>

      <section className="bg-[#f4f4f4] caseStudy-wrapper pb-20">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-[70%_30%] gap-8 mx-auto mt-16 text-black">
            <div>
              <BlogContentRenderer blocks={caseStudy.CaseStudyContent} />
            </div>

            <div className="lg:ml-[30px]">
              <div className="sticky top-[140px] w-full">
                <DownloadForm
                  title="Get your free copy now!"
                  description={formTitle?.Description}
                  pdfUrl={pdf.url}
                  pdfName={pdf.name}
                  submitUrl="/api/submit-form"
                  sheetName="Case_Study"
                  NameLabel={formFields?.NameLable}
                  EmailLabel={formFields?.EmailLabel}
                  PhoneLabel={formFields?.PhoneLabel}
                  ButtonLabel={formFields?.ButtonLabel}
                  RecipientEmails={formFields?.RecipientEmails}
                  pageTitle={`Case-Study-Details ${slug}`}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
