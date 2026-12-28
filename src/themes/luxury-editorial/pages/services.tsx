import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/themes/luxury-editorial/components/layout/page-header";
import { ContactCta } from "@/themes/luxury-editorial/components/sections/contact-cta";
import {
  Accent,
  SectionHeading,
} from "@/themes/luxury-editorial/components/sections/section-heading";
import { ProcessPath } from "@/themes/luxury-editorial/components/services/process-path";
import { ServicesShowcase } from "@/themes/luxury-editorial/components/services/services-showcase";
import { buttonVariants } from "@/components/ui/button";
import { Faq } from "@/themes/luxury-editorial/components/services/faq";
import { Link } from "@/i18n/navigation";
import { getServicesContent } from "@/lib/cms";
import { faqStructuredData, jsonLd } from "@/lib/structured-data";
import type { ThemePageProps } from "@/themes/types";

export default async function ServicesPage({ locale }: ThemePageProps) {
  const t = await getTranslations("ServicesPage");
  const tc = await getTranslations("Common");
  const { services, process, faq } = await getServicesContent(locale);

  return (
    <>
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        accent={t("accent")}
        description={t("description")}
      >
        <ul className="mt-10 flex flex-wrap gap-2" aria-label={t("jump")}>
          {services.map((service, index) => (
            <li key={service.id}>
              <a
                href={`#${service.id}`}
                className="inline-flex items-center gap-2 rounded-pill border border-border bg-bg-elevated/60 px-4 py-2 text-sm text-fg-muted backdrop-blur transition-colors hover:border-border-strong hover:text-fg"
              >
                <span className="font-mono text-[11px] text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {service.title}
              </a>
            </li>
          ))}
        </ul>
      </PageHeader>

      <ServicesShowcase services={services} />

      <section id="process" aria-labelledby="process-title" className="scroll-mt-16 py-24 md:py-32">
        <div className="container-page">
          <SectionHeading
            id="process-title"
            index="—"
            eyebrow={t("processEyebrow")}
            title={
              <>
                {t("processTitle")} <Accent>{t("processAccent")}</Accent>
              </>
            }
            description={t("processDescription")}
            action={
              <Link href="/contact" className={buttonVariants({ variant: "secondary" })}>
                {tc("startProject")}
                <ArrowRight aria-hidden />
              </Link>
            }
          />
          <div className="mt-16 md:mt-20">
            <ProcessPath steps={process} />
          </div>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-title" className="scroll-mt-16 pb-24 md:pb-32">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd(faqStructuredData(faq))}
        />
        <div className="container-page">
          <SectionHeading
            id="faq-title"
            index="?"
            eyebrow={t("faqEyebrow")}
            title={
              <>
                {t("faqTitle")} <Accent>{t("faqAccent")}</Accent>
              </>
            }
            description={t("faqDescription")}
          />
          <div className="mt-12 md:mt-16">
            <Faq items={faq} />
          </div>
        </div>
      </section>

      <ContactCta />
    </>
  );
}
