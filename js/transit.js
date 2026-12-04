import { config } from "../config.js?v=6";
import { locale, t } from "./i18n.js?v=8";

let formatters;
function getFormatters() {
  if (!formatters || formatters.locale !== locale()) {
    formatters = {
      locale: locale(),
      clock: new Intl.DateTimeFormat(locale(), { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: config.timezone }),
      day: new Intl.DateTimeFormat(locale(), { year: "numeric", month: "2-digit", day: "2-digit", timeZone: config.timezone }),
      shortDay: new Intl.DateTimeFormat(locale(), { month: "2-digit", day: "2-digit", timeZone: config.timezone }),
    };
  }
  return formatters;
}

export async function fetchDepartures(station) {
  const params = new URLSearchParams({ stopId: station.stopId, mode: station.mode, n: String(config.transit.count * 4) });
  const response = await fetch(`${config.transit.baseUrl}?${params}`, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`交通服务返回 ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data.stopTimes)) throw new Error("交通数据格式不正确");
  return data.stopTimes
    .filter((item) => item.mode === station.mode && !item.cancelled && !item.tripCancelled && !item.place?.cancelled)
    .map((item) => ({
      line: item.displayName || item.routeShortName || "—",
      destination: item.headsign || item.tripTo?.name || null,
      departure: item.place?.departure || item.place?.scheduledDeparture,
      scheduled: item.place?.scheduledDeparture,
      realtime: item.realTime === true && ["OBSERVED", "PROPAGATED", "PREDICTED"].includes(item.place?.departureTimestampReason),
    }))
    .filter((item) => Number.isFinite(Date.parse(item.departure)))
    .sort((a, b) => Date.parse(a.departure) - Date.parse(b.departure));
}

export function renderDepartures(container, departures) {
  container.replaceChildren();
  const { clock, day, shortDay } = getFormatters();
  const upcoming = departures.filter((item) => Date.parse(item.departure) >= Date.now()).slice(0, config.transit.count);
  if (!upcoming.length) {
    const empty = document.createElement("div");
    empty.className = "loading";
    empty.textContent = t("noDepartures");
    container.append(empty);
    return;
  }
  for (const item of upcoming) {
    const row = document.createElement("div");
    row.className = "departure";
    const line = document.createElement("span");
    line.className = "line-badge";
    line.textContent = item.line;
    const info = document.createElement("div");
    info.className = "departure-info";
    const destination = document.createElement("div");
    destination.className = "destination";
    destination.textContent = !item.destination || item.destination === "未知方向" ? t("unknownDestination") : item.destination;
    const detail = document.createElement("div");
    detail.className = "departure-detail";
    const scheduled = Date.parse(item.scheduled);
    const delay = Number.isFinite(scheduled) ? Math.round((Date.parse(item.departure) - scheduled) / 60000) : null;
    detail.textContent = item.realtime ? (delay === null ? t("unknownDelay") : delay > 0 ? t("delay", { minutes: delay }) : delay < 0 ? t("early", { minutes: Math.abs(delay) }) : t("onTime")) : t("scheduled");
    if (item.realtime && delay > 0) detail.classList.add("delayed");
    info.append(destination, detail);
    const timing = document.createElement("div");
    timing.className = "departure-timing";
    const wait = document.createElement("strong");
    const minutes = Math.max(0, Math.ceil((Date.parse(item.departure) - Date.now()) / 60000));
    wait.textContent = minutes === 0 ? t("leaving") : t("minutes", { minutes });
    const time = document.createElement("span");
    const departureDate = new Date(item.departure);
    const datePrefix = day.format(departureDate) === day.format(new Date()) ? "" : `${shortDay.format(departureDate)} `;
    time.textContent = datePrefix + clock.format(departureDate);
    timing.append(wait, time);
    row.append(line, info, timing);
    container.append(row);
  }
}
