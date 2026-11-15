import { Braces, Layers, ShieldCheck, Wrench, type LucideIcon } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { Accent, SectionHeading } from "@/components/sections/section-heading";
import { useTranslations } from "next-intl";
import { getContent } from "@/content";
import { useProfile } from "@/data/profile";
import { cn, toFileName } from "@/lib/utils";

const icons: LucideIcon[] = [Braces, Layers, ShieldCheck, Wrench];

export function Skills() {
  const t = useTranslations("Skills");
  const profile = useProfile();
  return (
    <section aria-labelledby="skills-title" className="relative py-24 md:py-32">
      <div className="container-page">
        <SectionHeading
          id="skills-title"
          index="03"
          eyebrow={t("eyebrow")}
          title={
            <>
              {t("title")} <Accent>{t("accent")}</Accent>
            </>
          }
          description={t("description")}
        />

        {/* Classic: open rows (group on the left, the tools in large type on the right); the other
            styles keep the cards they decorate. */}
        <Stagger
          className="mt-14 grid gap-3 md:grid-cols-6 classic:gap-0 classic:border-t classic:border-border md:classic:grid-cols-1"
          stagger={0.1}
        >
          {profile.skills.map((group, index) => {
            const Icon = icons[index % icons.length];
            const wide = index === 1 || index === 3;
            return (
              <StaggerItem
                key={group.title}
                file={toFileName(getContent("en").profile.skills[index].title, "ts")}
                className={cn(
                  "group relative overflow-hidden rounded-2xl border border-border bg-bg-elevated p-6 transition-colors duration-500 hover:border-border-strong md:p-7 dev:pt-14 dev:md:pt-15",
                  "classic:rounded-none classic:border-x-0 classic:border-t-0 classic:bg-transparent classic:px-0 classic:py-8 md:classic:grid md:classic:grid-cols-12 md:classic:gap-x-6 md:classic:px-0 md:classic:py-10",
                  wide ? "md:col-span-4" : "md:col-span-2",
                  "md:classic:col-span-1",
                )}
              >
                <div
                  className="pointer-events-none absolute -top-36 -right-36 size-80 opacity-0 transition-opacity duration-700 [--glow-strength:15%] glow group-hover:opacity-100 classic:hidden"
                  aria-hidden
                />
                <div className="relative flex items-start justify-between gap-4 classic:hidden">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-bg-subtle text-fg-muted transition-colors group-hover:text-accent">
                    <Icon className="size-[18px]" aria-hidden />
                  </span>
                  <span className="font-mono text-xs text-fg-subtle">
                    {t("items", { count: group.items.length })}
                  </span>
                </div>
                <div className="md:classic:col-span-4">
                  <h3 className="relative mt-6 text-lg font-semibold tracking-tight classic:mt-0 classic:text-2xl classic:font-normal classic:tracking-[-0.03em]">
                    <span className="mr-3 hidden font-mono text-xs text-accent classic:inline">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {group.title}
                  </h3>
                  <p className="relative mt-1 text-sm text-fg-muted classic:mt-2">
                    {group.description}
                  </p>
                </div>
                <ul className="relative mt-5 flex flex-wrap gap-2 classic:gap-x-0 classic:gap-y-1 md:classic:col-span-8 md:classic:mt-0">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-lg border border-border bg-bg-subtle/60 px-3 py-1.5 text-[13px] text-fg transition-colors hover:border-border-strong classic:rounded-none classic:border-0 classic:bg-transparent classic:p-0 classic:text-[clamp(1.35rem,2.5vw,2.1rem)] classic:leading-tight classic:font-light classic:tracking-[-0.03em] classic:after:mx-3 classic:after:text-fg-subtle classic:after:content-['/'] classic:last:after:content-none classic:hover:text-accent"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
