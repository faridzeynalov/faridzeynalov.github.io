import { withBasePath } from "@/lib/site";
import { themeFacts, type ThemeId } from "@/themes/registry";

/** Over every page of an administrator's preview: what this is, and the way out. */
export function PreviewBar({ theme }: { theme: ThemeId }) {
  return (
    <aside
      aria-label="Theme preview"
      className="fixed bottom-14 left-1/2 z-[110] flex w-max max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-4 bg-[#f4f4f1] py-2 pr-2 pl-4 font-sans text-[13px] leading-tight text-[#111] shadow-[0_8px_40px_rgb(0_0_0/0.5)] print:hidden"
    >
      <p>
        <strong className="font-semibold">{themeFacts[theme].name}</strong>
        <span className="block text-[#555]">Preview. Only you see this.</span>
      </p>
      <a
        href={withBasePath("/admin/globals/appearance")}
        className="px-1 underline underline-offset-4"
      >
        Admin
      </a>
      <form action={withBasePath("/api/theme-preview")} method="post">
        <button type="submit" className="cursor-pointer bg-[#111] px-3.5 py-2.5 text-[#f4f4f1]">
          Exit preview
        </button>
      </form>
    </aside>
  );
}
