import { PageHeader } from "@/themes/luxury-editorial/components/layout/page-header";
import type { PortalFrameProps } from "@/themes/types";

export function PortalFrame({ aside, children, ...heading }: PortalFrameProps) {
  return (
    <>
      <PageHeader compact {...heading}>
        {aside && <div className="mt-6 md:mt-8">{aside}</div>}
      </PageHeader>
      <section className="pb-16 md:pb-28">
        <div className="container-page">{children}</div>
      </section>
    </>
  );
}
