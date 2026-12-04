import { config } from "../config.js?v=6";
import { load, save } from "./storage.js";
import { fetchWeather, renderWeather, renderAdvice } from "./weather.js?v=8";
import { fetchDepartures, renderDepartures } from "./transit.js?v=8";
import { locale, t, updateLanguage } from "./i18n.js?v=8";

const $ = (id) => document.getElementById(id);
let timeFormatter;
let dateFormatter;
let updatedFormatter;

function updateFormatters() {
  timeFormatter = new Intl.DateTimeFormat(locale(), {
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: config.timezone,
  });
  dateFormatter = new Intl.DateTimeFormat(locale(), {
    year: "numeric", month: "long", day: "numeric", weekday: "long", timeZone: config.timezone,
  });
  updatedFormatter = new Intl.DateTimeFormat(locale(), {
    month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: config.timezone,
  });
}

function updateClock() {
  const now = new Date();
  const parts = timeFormatter.formatToParts(now);
  const get = (type) => parts.find((part) => part.type === type)?.value || "00";
  $("clock").replaceChildren(document.createTextNode(`${get("hour")}:${get("minute")}`));
  const seconds = document.createElement("span");
  seconds.textContent = get("second");
  $("clock").append(seconds);
  $("clock").dateTime = now.toISOString();
  $("date").textContent = `${dateFormatter.format(now)} · ${t("localTime")}`;
}

const languageButtons = document.querySelectorAll("[data-language-choice]");
const storedLanguage = load("language");
let languagePreference = ["auto", "zh", "de", "en"].includes(storedLanguage) ? storedLanguage : "auto";
function markLanguage() {
  languageButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.languageChoice === languagePreference));
  });
}
markLanguage();
updateLanguage(languagePreference);
updateFormatters();
const themeButtons = document.querySelectorAll("[data-theme-choice]");
const storedTheme = load("theme");
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.themeChoice === theme));
  });
}
themeButtons.forEach((button) => button.addEventListener("click", () => {
  const theme = button.dataset.themeChoice;
  applyTheme(theme);
  save("theme", theme);
}));
applyTheme(["auto", "dark", "light"].includes(storedTheme) ? storedTheme : "auto");
if (document.fonts) {
  document.fonts.ready.then(() => {
    if (!document.fonts.check('900 1em "Font Awesome 6 Free"')) {
      document.documentElement.classList.add("icons-unavailable");
    }
  });
}

const modules = [
  { key: "weather", fetch: fetchWeather, render: renderWeather },
  ...config.transit.stations.map((station) => ({
    key: station.key, fetch: () => fetchDepartures(station), render: renderDepartures,
  })),
];

function renderStatus(module) {
  const time = module.updatedAt ? updatedFormatter.format(module.updatedAt) : "";
  module.status.textContent = t(module.state || "waiting", { time });
  module.status.classList.toggle("status-error", module.state === "failed" || module.state === "failedCached");
}

function renderModule(module) {
  if (module.data) module.render(module.content, module.data);
  else if (module.state === "failed") module.content.textContent = t("unavailable");
  renderStatus(module);
  if (module.key === "weather") {
    if (module.data || module.state === "failed") {
      renderAdvice($("advice-content"), module.data, module.state !== "updated");
    }
  }
}

for (const module of modules) {
  module.content = $(`${module.key}-content`);
  module.status = $(`${module.key}-status`);
  const cached = load(module.key);
  if (cached && typeof cached.updatedAt === "number" && cached.data) {
    module.data = cached.data;
    module.updatedAt = cached.updatedAt;
    try {
      module.render(module.content, module.data);
      module.state = "cached";
    } catch (error) {
      console.warn("本地缓存无效", error);
      module.data = null;
    }
    renderModule(module);
  }
}

async function refresh(module) {
  if (module.pending) return module.pending;
  module.pending = (async () => {
    try {
      const data = await module.fetch();
      module.content.classList.remove("loading");
      module.data = data;
      module.updatedAt = Date.now();
      module.state = "updated";
      renderModule(module);
      save(module.key, { data, updatedAt: module.updatedAt });
    } catch (error) {
      console.error(`更新 ${module.key} 失败`, error);
      module.state = module.data ? "failedCached" : "failed";
      if (!module.data) module.content.classList.add("loading");
      renderModule(module);
    } finally {
      module.pending = null;
    }
  })();
  return module.pending;
}

async function refreshAll() {
  const button = $("refresh");
  button.disabled = true;
  button.classList.add("refreshing");
  await Promise.all(modules.map(refresh));
  button.disabled = false;
  button.classList.remove("refreshing");
}

function applyLanguage() {
  markLanguage();
  updateLanguage(languagePreference);
  updateFormatters();
  updateClock();
  modules.forEach(renderModule);
}
languageButtons.forEach((button) => button.addEventListener("click", () => {
  languagePreference = button.dataset.languageChoice;
  save("language", languagePreference);
  applyLanguage();
}));
window.addEventListener("languagechange", () => {
  if (languagePreference === "auto") applyLanguage();
});

// Keep countdowns current without making additional network requests.
let previousDate = "";
setInterval(() => {
  updateClock();
  const currentDate = dateFormatter.format(new Date());
  if (currentDate !== previousDate) {
    previousDate = currentDate;
    if (modules[0].data) renderAdvice($("advice-content"), modules[0].data, modules[0].state !== "updated");
  }
  for (const module of modules) {
    if (module.key !== "weather" && module.data) module.render(module.content, module.data);
  }
}, 1000);
updateClock();
$("refresh").addEventListener("click", refreshAll);
refreshAll();
setInterval(() => refresh(modules[0]), config.weather.refreshMs);
setInterval(() => modules.slice(1).forEach(refresh), config.transit.refreshMs);
window.addEventListener("online", refreshAll);

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./sw.js").catch((error) => console.error("Service Worker 注册失败", error));
}
