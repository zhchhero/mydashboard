import { config } from "../config.js?v=11";
import { load, save } from "./storage.js";
import { fetchWeather, renderWeather, renderAdvice } from "./weather.js?v=10";
import { buildTransferConnections, fetchArrivals, fetchDepartures, renderDepartures, renderTransferConnections } from "./transit.js?v=15";
import { locale, t, updateLanguage } from "./i18n.js?v=16";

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

const weatherModule = { key: "weather", fetch: fetchWeather, render: renderWeather };
const stationModules = config.transit.stations.map((station) => ({
  key: station.key, group: station.group, fetch: () => fetchDepartures(station), render: renderDepartures,
}));
const transferModule = {
  key: "transfers",
  cacheKey: "transfers-v2",
  fetch: async () => {
    const railModule = stationModules.find((module) => module.key === "rail");
    const busModule = stationModules.find((module) => module.key === "returnbus");
    const homeModule = stationModules.find((module) => module.key === "bus");
    const railStation = config.transit.stations.find((station) => station.key === "rail");
    const busStation = config.transit.stations.find((station) => station.key === "returnbus");
    if (railModule?.state !== "updated" || busModule?.state !== "updated" || homeModule?.state !== "updated" || !railStation || !busStation) {
      throw new Error("换乘提醒缺少最新发车数据");
    }
    const [railArrivals, busArrivals] = await Promise.all([
      fetchArrivals(railStation),
      fetchArrivals(busStation),
    ]);
    return buildTransferConnections({
      railArrivals,
      busArrivals,
      railDepartures: railModule.data,
      busDepartures: busModule.data,
      homeDepartures: homeModule.data,
    });
  },
  render: renderTransferConnections,
};
const modules = [weatherModule, ...stationModules, transferModule];

const stationGroups = {
  rail: {
    picker: document.querySelector('[data-station-picker="rail"]'),
    trigger: $("rail-station-trigger"),
    menu: $("rail-station-menu"),
    current: $("rail-station-current"),
    selectedKey: "rail",
    content: $("rail-content"),
    status: $("rail-status"),
  },
  bus: {
    picker: document.querySelector('[data-station-picker="bus"]'),
    trigger: $("bus-station-trigger"),
    menu: $("bus-station-menu"),
    current: $("bus-station-current"),
    selectedKey: "bus",
    content: $("bus-content"),
    status: $("bus-status"),
  },
};

function renderStatus(module, status = module.status) {
  const time = module.updatedAt ? updatedFormatter.format(module.updatedAt) : "";
  status.textContent = t(module.state || "waiting", { time });
  status.classList.toggle("status-error", module.state === "failed" || module.state === "failedCached");
}

function renderModule(module) {
  if (module.key === "transfers") {
    if (module.data) module.render(module.content, module.data);
    else if (module.state === "failed") {
      module.content.querySelectorAll(".transfer-list").forEach((list) => { list.textContent = t("unavailable"); });
    }
    renderStatus(module);
    return;
  }
  if (module.key !== "weather") {
    const group = stationGroups[module.group];
    if (group.selectedKey !== module.key) return;
    if (module.data) module.render(group.content, module.data);
    else if (module.state === "failed") group.content.textContent = t("unavailable");
    renderStatus(module, group.status);
    return;
  }
  if (module.data) module.render(module.content, module.data);
  else if (module.state === "failed") module.content.textContent = t("unavailable");
  renderStatus(module);
  if (module.data || module.state === "failed") {
    renderAdvice($("advice-content"), module.data, module.state !== "updated");
  }
}

for (const module of modules) {
  if (module.key === "weather") {
    module.content = $("weather-content");
    module.status = $("weather-status");
  } else if (module.key === "transfers") {
    module.content = $("transfer-content");
    module.status = $("transfer-status");
  } else if (!stationGroups[module.group]) {
    throw new Error(`Unknown transit station group: ${module.group}`);
  }
  const cached = load(module.cacheKey || module.key);
  if (cached && typeof cached.updatedAt === "number" && cached.data) {
    module.data = cached.data;
    module.updatedAt = cached.updatedAt;
    module.state = "cached";
    try {
      if (module.key !== "transfers") {
        if (module.key === "weather") module.render(module.content, module.data);
        else module.render(document.createElement("div"), module.data);
      }
    } catch (error) {
      console.warn("本地缓存无效", error);
      module.data = null;
      module.state = undefined;
    }
    renderModule(module);
  }
}

function contentFor(module) {
  return module.key === "weather" || module.key === "transfers" ? module.content : stationGroups[module.group].content;
}

async function refresh(module) {
  if (module.pending) return module.pending;
  module.pending = (async () => {
    try {
      const data = await module.fetch();
      const content = contentFor(module);
      if (module.key === "weather" || module.key === "transfers" || stationGroups[module.group].selectedKey === module.key) {
        content.classList.remove("loading");
      }
      module.data = data;
      module.updatedAt = Date.now();
      module.state = "updated";
      renderModule(module);
      save(module.cacheKey || module.key, { data, updatedAt: module.updatedAt });
    } catch (error) {
      console.error(`更新 ${module.key} 失败`, error);
      module.state = module.data ? "failedCached" : "failed";
      if (!module.data && (module.key === "weather" || module.key === "transfers" || stationGroups[module.group].selectedKey === module.key)) {
        contentFor(module).classList.add("loading");
      }
      renderModule(module);
    } finally {
      module.pending = null;
    }
  })();
  return module.pending;
}

function renderSelectedStation(groupName) {
  const group = stationGroups[groupName];
  const module = modules.find((item) => item.key === group.selectedKey && item.group === groupName);
  if (!module) throw new Error(`Unknown station selected for ${groupName}: ${group.selectedKey}`);
  group.content.classList.remove("loading");
  if (module.data || module.state === "failed") {
    renderModule(module);
  } else {
    const loading = document.createElement("div");
    loading.className = "loading";
    loading.textContent = t("transitLoading");
    group.content.replaceChildren(loading);
    renderStatus(module, group.status);
    refresh(module);
  }
}

function stationOptions(group) {
  return [...group.menu.querySelectorAll(".station-picker-option")];
}

function updateStationPicker(group) {
  const options = stationOptions(group);
  const selected = options.find((option) => option.dataset.stationKey === group.selectedKey);
  if (!selected) throw new Error(`No picker option for station: ${group.selectedKey}`);
  group.current.textContent = selected.querySelector("span").textContent;
  options.forEach((option) => {
    option.setAttribute("aria-selected", String(option === selected));
  });
}

function closeStationPicker(groupName, restoreFocus = false) {
  const group = stationGroups[groupName];
  group.menu.hidden = true;
  group.trigger.setAttribute("aria-expanded", "false");
  group.picker.closest(".transit-card").classList.remove("station-picker-open");
  if (restoreFocus) group.trigger.focus();
}

function openStationPicker(groupName, step = 0) {
  for (const name of Object.keys(stationGroups)) {
    if (name !== groupName) closeStationPicker(name);
  }
  const group = stationGroups[groupName];
  const options = stationOptions(group);
  const selectedIndex = options.findIndex((option) => option.dataset.stationKey === group.selectedKey);
  if (!options.length || selectedIndex === -1) throw new Error(`No picker options for station group: ${groupName}`);
  const targetIndex = (selectedIndex + step + options.length) % options.length;
  group.menu.hidden = false;
  group.trigger.setAttribute("aria-expanded", "true");
  group.picker.closest(".transit-card").classList.add("station-picker-open");
  options[targetIndex].focus();
}

function chooseStation(groupName, key) {
  const module = modules.find((item) => item.key === key && item.group === groupName);
  if (!module) throw new Error(`Unknown station selected for ${groupName}: ${key}`);
  stationGroups[groupName].selectedKey = key;
  updateStationPicker(stationGroups[groupName]);
  closeStationPicker(groupName, true);
  renderSelectedStation(groupName);
}

for (const [name, group] of Object.entries(stationGroups)) {
  updateStationPicker(group);
  group.trigger.addEventListener("click", () => {
    if (group.trigger.getAttribute("aria-expanded") === "true") closeStationPicker(name);
    else openStationPicker(name);
  });
  group.trigger.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openStationPicker(name, event.key === "ArrowDown" ? 1 : -1);
    }
  });
  group.menu.addEventListener("keydown", (event) => {
    const options = stationOptions(group);
    const currentIndex = options.findIndex((option) => option === event.target);
    if (currentIndex === -1) return;
    let targetIndex = null;
    if (event.key === "ArrowDown") targetIndex = (currentIndex + 1) % options.length;
    else if (event.key === "ArrowUp") targetIndex = (currentIndex - 1 + options.length) % options.length;
    else if (event.key === "Home") targetIndex = 0;
    else if (event.key === "End") targetIndex = options.length - 1;
    else if (event.key === "Escape") {
      event.preventDefault();
      closeStationPicker(name, true);
    }
    if (targetIndex !== null) {
      event.preventDefault();
      options[targetIndex].focus();
    }
  });
  group.menu.querySelectorAll(".station-picker-option").forEach((option) => {
    option.addEventListener("click", () => chooseStation(name, option.dataset.stationKey));
  });
  group.picker.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !group.picker.contains(event.relatedTarget)) closeStationPicker(name);
  });
}
document.addEventListener("pointerdown", (event) => {
  for (const [name, group] of Object.entries(stationGroups)) {
    if (!group.picker.contains(event.target)) closeStationPicker(name);
  }
});

async function refreshAll() {
  const button = $("refresh");
  button.disabled = true;
  button.classList.add("refreshing");
  try {
    await Promise.all([refresh(weatherModule), ...stationModules.map(refresh)]);
    await refresh(transferModule);
  } finally {
    button.disabled = false;
    button.classList.remove("refreshing");
  }
}

async function refreshTransit() {
  await Promise.all(stationModules.map(refresh));
  await refresh(transferModule);
}

function applyLanguage() {
  markLanguage();
  updateLanguage(languagePreference);
  updateFormatters();
  updateClock();
  modules.forEach(renderModule);
  Object.keys(stationGroups).forEach(renderSelectedStation);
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
    if (module.key !== "weather" && module.key !== "transfers" && module.data && stationGroups[module.group].selectedKey === module.key) {
      module.render(stationGroups[module.group].content, module.data);
    }
  }
}, 1000);
updateClock();
$("refresh").addEventListener("click", refreshAll);
refreshAll();
setInterval(() => refresh(modules[0]), config.weather.refreshMs);
setInterval(refreshTransit, config.transit.refreshMs);
window.addEventListener("online", refreshAll);

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./sw.js").catch((error) => console.error("Service Worker 注册失败", error));
}
