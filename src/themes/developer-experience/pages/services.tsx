import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import { getServicesContent } from "@/lib/cms";
import { faqStructuredData, jsonLd } from "@/lib/structured-data";
import { Ending } from "@/themes/developer-experience/components/ending";
import { ServicesMotion } from "@/themes/developer-experience/components/inner/services-motion";
import { PageTitle } from "@/themes/developer-experience/components/page-title";
import { TitleMotion } from "@/themes/developer-experience/components/title-motion";
import { longest } from "@/themes/developer-experience/lib/fit";
import { Choreography } from "@/themes/developer-experience/world/choreography";
import type { Cue } from "@/themes/developer-experience/world/world";
import type { ThemePageProps } from "@/themes/types";

/**
 * Ground first; then the services raise a building on it. Heading and text of each service stand
 * in opposite corners, so the object moves from one free corner to the other.
 */
const cuesFor = (count: number): Cue[] => [
  {
    scene: "title",
    at: 0,
    form: "field",
    x: 0.16,
    y: 0,
    scale: 1.45,
    rx: 0.62,
    ry: 0.55,
    light: 0.9,
    narrow: { x: 0, y: 0.2, scale: 1.15 },
  },
  ...Array.from({ length: count }, (_, index): Cue => {
    const side = index % 2 ? 1 : -1;
    const height = count > 1 ? index / (count - 1) : 1;
    return {
      scene: "services",
      at: height + 0.05,
      form: index === 0 ? "field" : "tower",
      x: side * 0.26,
      y: -0.2,
      scale: 0.75 + height * 0.35,
      rx: 0.42,
      ry: 1.6 + index * 1.3,
      light: 0.75,
      narrow: { x: side * 0.2, y: -0.1, scale: 0.9, light: 0.18 },
    };
  }),
  {
    scene: "process",
    at: 0.5,
    form: "tunnel",
    y: 0.1,
    scale: 2.1,
    ry: 9.4,
    light: 0.2,
    narrow: { light: 0.18 },
  },
  {
    scene: "faq",
    at: 0.3,
    form: "knot",
    x: 0.34,
    scale: 1.1,
    rx: 0.5,
    ry: 10,
    light: 0.3,
    narrow: { light: 0.16 },
  },
  {
    scene: "ending",
    at: 0.5,
    form: "monogram",
    y: 0.14,
    scale: 0.9,
    ry: 12.566 + 0.3,
    frame: 0.8,
    narrow: { y: 0.2 },
  },
];

export default async function ServicesPage({ locale }: ThemePageProps) {
  const [t, tcta, td, { services, process, faq }] = await Promise.all([
    getTranslations("ServicesPage"),
    getTranslations("ContactCta"),
    getTranslations("Dx"),
    getServicesContent(locale),
  ]);
  const cues = cuesFor(services.length);
  return (
    <>
      <Choreography cues={cues} />
      <TitleMotion way="sink" />
      <PageTitle title={t("title")} note={t("description")}>
        <ul className="dx-jump" aria-label={t("jump")}>
          {services.map((service) => (
            <li key={service.id}>
              <a href={`#${service.id}`}>{service.title}</a>
            </li>
          ))}
        </ul>
      </PageTitle>
      <ServicesMotion>
        <div data-scene="services">
          {services.map((service) => (
            <section
              key={service.id}
              id={service.id}
              className="dx-service"
              aria-labelledby={`${service.id}-title`}
            >
              <div className="dx-service-head">
                <h2 id={`${service.id}-title`} style={longest(service.title)}>
                  {service.title}
                </h2>
                <p>{service.tagline}</p>
              </div>
              <div className="dx-service-body">
                <p>{service.description}</p>
                <div className="dx-returns">
                  <span aria-hidden>return [</span>
                  <ul>
                    {service.deliverables.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <span aria-hidden>]</span>
                </div>
              </div>
            </section>
          ))}
        </div>
        <section
          id="process"
          data-scene="process"
          className="dx-process"
          aria-labelledby="process-title"
        >
          <h2 id="process-title">
            {t("processTitle")} {t("processAccent")}
          </h2>
          <p>{t("processDescription")}</p>
          <ol
            className="dx-pipeline"
            style={{ "--signal": 1, "--steps": process.length } as CSSProperties}
          >
            {process.map((step) => (
              <li key={step.title}>
                <i className="dx-node" aria-hidden />
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </section>
      </ServicesMotion>
      <section id="faq" data-scene="faq" className="dx-faq" aria-labelledby="faq-title">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd(faqStructuredData(faq))}
        />
        <h2 id="faq-title">
          {t("faqTitle")} {t("faqAccent")}
        </h2>
        <p className="sr-only">{td("openAnswer")}</p>
        <div>
          {faq.map((item) => (
            <details key={item.question} name="faq">
              <summary>
                <h3>{item.question}</h3>
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
      <Ending title={tcta("accent")} />
    </>
  );
}
