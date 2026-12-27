import type { ComponentProps, ComponentType } from "react";
import { ThemeGuard } from "@/themes/shared/theme-context";
import { getSiteTheme } from "@/themes/site-theme";
import type { ThemePages } from "@/themes/types";

type Props = {
  [Name in keyof ThemePages]: { page: Name } & ComponentProps<ThemePages[Name]>;
}[keyof ThemePages];

/** A page as the current design lays it out. */
export async function ThemedPage({ page, ...props }: Props) {
  const theme = await getSiteTheme();
  const Page = theme.pages[page] as ComponentType<typeof props>;
  return (
    <>
      <ThemeGuard theme={theme.id} />
      <Page {...props} />
    </>
  );
}
