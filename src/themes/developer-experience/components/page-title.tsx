import type { ReactNode } from "react";
import { longest } from "@/themes/developer-experience/lib/fit";
import { Letters } from "@/themes/developer-experience/components/letters";

/** The opening of an inner page: its name as large as the window allows, then what it is about. */
export function PageTitle({
  title,
  note,
  children,
}: {
  title: string;
  note?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="dx-title" data-scene="title">
      <h1 style={longest(title)}>
        <span className="sr-only">{title}</span>
        <Letters text={title} />
      </h1>
      <div className="dx-title-note">
        {note && <p>{note}</p>}
        {children}
      </div>
    </header>
  );
}
