"use strict";

const themeBackgrounds = { light: "#F7F5F0", dark: "#0D0F12" };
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
  theme: [preferenceUrl.searchParams.get("theme"), storedPreferences.theme].find(value => preferenceThemes.includes(value)) ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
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
      const back = ["pbpb.html", "jparc.html", "index.html"].includes(origin) ? origin : null;
      if (back && common.includes(dest)) {
        url.searchParams.set("from", back);
        if (back === "pbpb.html" || back === "jparc.html") url.searchParams.set("stage", page === back ? location.hash.slice(1) : preferenceUrl.searchParams.get("stage") || "");
      }
      if (back && !url.hash && !link.hasAttribute("data-direct") && common.includes(page) && ["pp.html","principles.html"].includes(dest)) {
        const details = dest === "principles.html";
        if (back === "index.html" && details) {
          link.hidden = true;
          continue;
        }
        url.pathname = url.pathname.replace(/[^/]+$/, back);
        if (back === "pbpb.html" || back === "jparc.html") {
          const stage = (preferenceUrl.searchParams.get("stage") || "").replace(/-details$/, "");
          const fallback = back === "pbpb.html" ? "ip-cms" : "target";
          url.hash = details ? (stage && stage !== "overview" && stage !== "all" ? stage : fallback) + "-details" : stage;
          if(back === "jparc.html") link.textContent = details ? (preferences.language === "ko" ? "상세" : "Details") : "J-PARC";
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
  const header = document.querySelector(".masthead");
  const english = preferences.language === "en";
  const names = { Details:"상세", Settings:"설정", References:"참고문헌" };
  for (const a of document.querySelectorAll(".masthead nav a")) {
    if (!english && names[a.textContent]) a.textContent = names[a.textContent];
  }
  translateDocument();
  if (header) {
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "theme-switch";
    toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></g><path class="moon" d="M21 14A9 9 0 0 1 10 3a8 8 0 0 0 11 11Z"/></svg>';
    header.append(toggle);
    const describe = () => {
      const dark = preferences.theme === "dark";
      toggle.title = english ? (dark ? "Light theme" : "Dark theme") : (dark ? "밝은 테마" : "어두운 테마");
      toggle.setAttribute("aria-label", toggle.title);
    };
    describe();
    toggle.onclick = () => {
      preferences.theme = preferences.theme === "dark" ? "light" : "dark";
      const option = document.querySelector('[name="theme"][value="'+preferences.theme+'"]');
      if (option) option.checked = true;
      applyPreferences();
      savePreferences();
      const url = preferenceLink(location.href);
      updatePreferenceLinks();
      try { history.replaceState(null, "", url); } catch { location.replace(url); }
      describe();
      window.dispatchEvent(new Event("palettechange"));
    };
    document.querySelector("#preferences-form")?.addEventListener("change", () => queueMicrotask(describe));
  }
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
