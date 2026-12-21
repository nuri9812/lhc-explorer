"use strict";

const themeBackgrounds = { dark: "#101414", light: "#f1efe7", blue: "#091629", copper: "#1c1816" };
const preferenceThemes = Object.keys(themeBackgrounds);
const animationModes = ["optimized", "realistic"];
const preferenceLanguages = ["ko", "en"];
const preferenceKey = "lhc-explorer.preferences";
const preferenceRoot = document.documentElement;
const preferenceUrl = new URL(window.location.href);
let storedPreferences = {};
try {
  storedPreferences = JSON.parse(window.localStorage.getItem(preferenceKey) || "{}") ?? {};
} catch {
  // The URL keeps preferences available when local storage is restricted.
}
const preferences = {
  animation: [preferenceUrl.searchParams.get("animation"), storedPreferences.animation].find(value => animationModes.includes(value)) ?? "optimized",
  theme: [preferenceUrl.searchParams.get("theme"), storedPreferences.theme].find(value => preferenceThemes.includes(value)) ?? "light",
  language: [preferenceUrl.searchParams.get("lang"), storedPreferences.language].find(value => preferenceLanguages.includes(value)) ?? "ko",
};
const appLocale = preferences.language === "en" ? "en-US" : "ko-KR";

function applyPreferences() {
  preferenceRoot.dataset.theme = preferences.theme;
  preferenceRoot.lang = preferences.language;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeBackgrounds[preferences.theme]);
}

function savePreferences() {
  try {
    window.localStorage.setItem(preferenceKey, JSON.stringify(preferences));
  } catch {
    // The page links also carry the selected values.
  }
}

function tr(message, ...values) {
  const key = typeof message === "string" ? message
    : message.map((part, index) => part + (index < values.length ? `{${index}}` : "")).join("");
  const text = preferences.language === "en" ? englishTranslations[key] ?? key : key;
  return values.length === 0 ? text : text.replace(/\{(\d+)\}/g, (_, index) => String(values[Number(index)]));
}

function preferenceLink(href) {
  const url = new URL(href, window.location.href);
  url.searchParams.set("lang", preferences.language);
  url.searchParams.set("theme", preferences.theme);
  url.searchParams.set("animation", preferences.animation);
  return url.href;
}

function updatePreferenceLinks() {
  for (const link of document.querySelectorAll('a[href]')) {
    const href = link.getAttribute("href");
    if (href.startsWith("#") || !href) continue;
    const url = new URL(href, window.location.href);
    if (url.protocol === preferenceUrl.protocol && url.host === preferenceUrl.host
      && url.pathname.slice(0, url.pathname.lastIndexOf("/") + 1) === preferenceUrl.pathname.slice(0, preferenceUrl.pathname.lastIndexOf("/") + 1)
      && url.pathname.endsWith(".html")) {
      const common = ["settings.html", "references.html", "fundamentals.html"];
      const page = preferenceUrl.pathname.split("/").pop();
      const dest = url.pathname.split("/").pop();
      const origin = common.includes(page) ? preferenceUrl.searchParams.get("from") : page;
      const back = ["pp.html", "pbpb.html", "jparc.html", "index.html"].includes(origin) ? origin : null;
      if (back && common.includes(dest)) {
        url.searchParams.set("from", back);
        if (back !== "index.html") url.searchParams.set("stage", page === back ? location.hash.slice(1) : preferenceUrl.searchParams.get("stage") || "");
      }
      if (back && !url.hash && !link.hasAttribute("data-direct") && common.includes(page) && ["pp.html","principles.html"].includes(dest)) {
        const details = dest === "principles.html";
        if (back === "index.html" && details) {
          link.hidden = true;
          continue;
        }
        url.pathname = url.pathname.replace(/[^/]+$/, back);
        if (back !== "index.html") {
          const stage = (preferenceUrl.searchParams.get("stage") || "").replace(/-details$/, "");
          const fallback = back === "pp.html" ? "ion-source" : back === "pbpb.html" ? "ip-cms" : "target";
          url.hash = details ? (stage && stage !== "overview" && stage !== "all" ? stage : fallback) + "-details" : stage;
          if(back === "jparc.html") link.textContent = details ? "Details" : "J-PARC";
        } else link.textContent = back === "index.html" ? tr("가속기 선택") : "J-PARC";
      }
      link.href = preferenceLink(url.href);
    }
  }
}

function translateDocument() {
  if (preferences.language !== "en") return;
  const elements = document.querySelectorAll("[aria-label], [title], [alt], [placeholder]");
  for (const element of elements) {
    for (const name of ["aria-label", "title", "alt", "placeholder"]) {
      const value = element.getAttribute(name);
      if (value) element.setAttribute(name, tr(value));
    }
  }
  const nodes = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (nodes.nextNode()) {
    const node = nodes.currentNode;
    const raw = node.nodeValue;
    if (!/[가-힣]/.test(raw) || node.parentElement.closest('script, style, [translate="no"]')) continue;
    const key = raw.trim().replace(/\s+/g, " ");
    const translation = tr(key);
    if (translation === key) continue;
    const leading = translation.startsWith(" ") ? "" : raw.match(/^\s*/)[0];
    node.nodeValue = leading + translation + raw.match(/\s*$/)[0];
  }
}

applyPreferences();
savePreferences();
document.addEventListener("DOMContentLoaded", () => {
  translateDocument();
  updatePreferenceLinks();
  const form = document.getElementById("preferences-form");
  if (!form) return;
  form.querySelector(`[name="theme"][value="${preferences.theme}"]`).checked = true;
  form.querySelector(`[name="language"][value="${preferences.language}"]`).checked = true;
  form.querySelector(`[name="animation"][value="${preferences.animation}"]`).checked = true;
  form.addEventListener("change", event => {
    const { name, value } = event.target;
    if ((name === "theme" && preferenceThemes.includes(value)) || (name === "animation" && animationModes.includes(value))) {
      preferences[name] = value;
      applyPreferences();
      savePreferences();
      updatePreferenceLinks();
      try {
        window.history.replaceState(null, "", preferenceLink(window.location.href));
      } catch {
        window.location.replace(preferenceLink(window.location.href));
      }
    }
    if (name === "language" && preferenceLanguages.includes(value)) {
      preferences.language = value;
      savePreferences();
      window.location.replace(preferenceLink(window.location.href));
    }
  });
});
