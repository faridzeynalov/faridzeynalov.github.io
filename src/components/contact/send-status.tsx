import { useTranslations } from "next-intl";
import type { SendResult } from "@/components/contact/actions";

/** What became of the message, read out by screen readers; the note until it is sent. */
export function SendStatus({
  id,
  status,
  email,
  mailto,
  className,
}: {
  id: string;
  status: SendResult | null;
  email: string;
  mailto: string;
  className?: string;
}) {
  const t = useTranslations("Composer");
  return (
    <p id={id} role="status" data-status={status ?? undefined} className={className}>
      {status === "sent" && t("sent")}
      {status === "invalid" && t("invalid")}
      {status === "error" && (
        <>
          {t("failed")}{" "}
          <a href={mailto} className="underline underline-offset-4">
            {email}
          </a>
        </>
      )}
      {!status && t("sendNote")}
    </p>
  );
}

/** A field people neither see nor reach; bots fill it in and give themselves away. */
export function Honeypot() {
  return (
    <div hidden>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden />
    </div>
  );
}
