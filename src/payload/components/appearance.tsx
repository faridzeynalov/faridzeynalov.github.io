"use client";

import { useConfig, useField, useTranslation } from "@payloadcms/ui";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { THEME_IDS, isThemeId, themeFacts, type ThemeId } from "@/themes/registry";

const copy = {
  az: {
    live: "Aktivdir",
    preview: "Önizləmə",
    activate: "Aktivləşdir",
    question: (name: string) => `“${name}” aktivləşdirilsin?`,
    consequence:
      "Bütün ziyarətçilər saytı dərhal bu dizaynda görəcək. İstənilən vaxt geri qaytara bilərsiniz.",
    cancel: "Ləğv et",
    saving: "Yadda saxlanır…",
    saved: (name: string) => `“${name}” indi bütün ziyarətçilər üçün aktivdir.`,
    denied: "Dizaynı yalnız administrator dəyişə bilər. Yenidən daxil olub sınayın.",
    failed: "Yadda saxlanmadı, sayt əvvəlki dizaynda qalır. Yenidən cəhd edin.",
    note: "Önizləmə yeni vərəqdə açılır və yalnız sizə görünür.",
  },
  en: {
    live: "Active",
    preview: "Preview",
    activate: "Activate",
    question: (name: string) => `Activate “${name}”?`,
    consequence:
      "Every visitor will see the website in this design right away. You can switch back at any time.",
    cancel: "Cancel",
    saving: "Saving…",
    saved: (name: string) => `“${name}” is now live for every visitor.`,
    denied: "Only an administrator can change the design. Sign in again and retry.",
    failed: "That wasn't saved, and the website keeps its current design. Try again.",
    note: "A preview opens in a new tab and only you can see it.",
  },
  ru: {
    live: "Активен",
    preview: "Предпросмотр",
    activate: "Активировать",
    question: (name: string) => `Активировать «${name}»?`,
    consequence:
      "Все посетители сразу увидят сайт в этом дизайне. Вернуть прежний можно в любой момент.",
    cancel: "Отмена",
    saving: "Сохранение…",
    saved: (name: string) => `«${name}» теперь активен для всех посетителей.`,
    denied: "Менять дизайн может только администратор. Войдите снова и повторите.",
    failed: "Не удалось сохранить, на сайте остаётся текущий дизайн. Попробуйте ещё раз.",
    note: "Предпросмотр открывается в новой вкладке и виден только вам.",
  },
};

type Outcome = { ok: boolean; text: string } | null;

/** The designs as cards: what is live, a private preview of each, and the switch itself. */
export function ThemeCards() {
  const { i18n } = useTranslation();
  const { config } = useConfig();
  const router = useRouter();
  const { value } = useField<string>({ path: "theme" });
  const language = (i18n.language in copy ? i18n.language : "en") as keyof typeof copy;
  const t = copy[language];

  const [switched, setSwitched] = useState<ThemeId | null>(null);
  const live = switched ?? (isThemeId(value) ? value : null);
  const [asked, setAsked] = useState<ThemeId | null>(null);
  const [saving, setSaving] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const ask = (id: ThemeId) => {
    setAsked(id);
    setOutcome(null);
    dialog.current?.showModal();
  };

  const activate = async (id: ThemeId) => {
    setSaving(true);
    try {
      const response = await fetch(`${config.routes.api}/globals/appearance`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: id }),
      });
      if (response.ok) {
        setSwitched(id);
        setOutcome({ ok: true, text: t.saved(themeFacts[id].name) });
        // The site itself is what's worth seeing now, not a preview left open earlier.
        void fetch("/api/theme-preview", { method: "POST", redirect: "manual" }).catch(() => {});
        router.refresh();
      } else {
        const refused = response.status === 401 || response.status === 403;
        setOutcome({ ok: false, text: refused ? t.denied : t.failed });
      }
    } catch {
      setOutcome({ ok: false, text: t.failed });
    }
    setSaving(false);
    dialog.current?.close();
  };

  return (
    <div className="fz-themes">
      <p role="status" className="fz-themes__outcome" data-ok={outcome?.ok}>
        {outcome?.text}
      </p>
      <ul>
        {THEME_IDS.map((id) => {
          const theme = themeFacts[id];
          return (
            <li key={id} data-live={id === live || undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a small static file */}
              <img src={theme.preview} alt="" width={1200} height={750} />
              <div>
                <h3>
                  {theme.name}
                  {id === live && <span>{t.live}</span>}
                </h3>
                <p>{theme.description[language]}</p>
                <div className="fz-themes__actions">
                  <a href={`/api/theme-preview?theme=${id}`} target="_blank" rel="noreferrer">
                    {t.preview}
                    <span className="fz-themes__for"> {theme.name}</span>
                  </a>
                  {id !== live && (
                    <button type="button" onClick={() => ask(id)}>
                      {t.activate}
                      <span className="fz-themes__for"> {theme.name}</span>
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="fz-themes__note">{t.note}</p>

      <dialog
        ref={dialog}
        aria-labelledby="fz-themes-question"
        onCancel={(event) => saving && event.preventDefault()}
      >
        {asked && (
          <>
            <h3 id="fz-themes-question">{t.question(themeFacts[asked].name)}</h3>
            <p>{t.consequence}</p>
            <div className="fz-themes__actions">
              <button
                type="button"
                className="fz-themes__cancel"
                disabled={saving}
                onClick={() => dialog.current?.close()}
              >
                {t.cancel}
              </button>
              <button type="button" disabled={saving} onClick={() => void activate(asked)}>
                {saving ? t.saving : t.activate}
              </button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}

/** Stands in for Payload's Save button: a design is switched from its card, once confirmed. */
export function NoSaveButton() {
  return null;
}
