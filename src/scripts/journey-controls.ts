import { getStoredLang, onI18nLanguageChange, type LangCode } from "./i18n";

type JourneyFilter = "all" | "event" | "prize" | "cert";

function getToggleLabel(expanded: boolean, lang: LangCode): string {
  if (lang === "en") {
    return expanded
      ? "Hide earlier journey (2023 - 1998)"
      : "Show full journey (2023 - 1998)";
  }
  return expanded
    ? "Masquer l'historique (2023 - 1998)"
    : "Voir tout le parcours (2023 - 1998)";
}

export function initJourneyControls(): void {
  const section = document.getElementById("journey");
  if (!section) return;

  const filterButtons = Array.from(
    section.querySelectorAll<HTMLButtonElement>("[data-journey-filter]"),
  );
  const items = Array.from(
    section.querySelectorAll<HTMLElement>(".journey-tl-item"),
  );
  const toggleBtn = section.querySelector<HTMLButtonElement>("#journeyToggleHistory");
  const toggleWrapper = section.querySelector<HTMLElement>(".journey-history-toggle-wrap");

  if (items.length === 0) return;

  let activeFilter: JourneyFilter = "all";
  let historyExpanded = false;

  const updateToggleText = (): void => {
    if (!toggleBtn) return;
    const lang = getStoredLang();
    toggleBtn.textContent = getToggleLabel(historyExpanded, lang);
    toggleBtn.setAttribute("aria-expanded", String(historyExpanded));
  };

  const applyState = (): void => {
    filterButtons.forEach((btn) => {
      const f = btn.dataset.journeyFilter as JourneyFilter | undefined;
      const isSelected = f === activeFilter;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    items.forEach((item) => {
      const cats = (item.dataset.journeyCategories ?? "").split(/\s+/).filter(Boolean);
      const isOlder = item.dataset.journeyOlder === "true";

      const matchesFilter = activeFilter === "all" || cats.includes(activeFilter);
      const visibleByHistory = activeFilter !== "all" || !isOlder || historyExpanded;
      const shouldShow = matchesFilter && visibleByHistory;

      item.hidden = !shouldShow;
      if (shouldShow) {
        item.classList.add("is-visible");
      }
    });

    if (toggleWrapper) {
      toggleWrapper.hidden = activeFilter !== "all";
    }
    updateToggleText();
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.journeyFilter as JourneyFilter | undefined;
      if (!next || next === activeFilter) return;
      activeFilter = next;
      applyState();
    });
  });

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      historyExpanded = !historyExpanded;
      applyState();
    });
  }

  onI18nLanguageChange(() => {
    updateToggleText();
  });

  applyState();
}
