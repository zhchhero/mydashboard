import { config } from "../config.js?v=11";
import { locale, t } from "./i18n.js?v=16";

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

async function fetchEvents(station, event) {
  const params = new URLSearchParams({
    stopId: station.stopId,
    mode: station.mode,
    n: String(config.transit.count * 4),
    arriveBy: String(event === "arrival"),
    direction: "LATER",
  });
  const response = await fetch(`${config.transit.baseUrl}?${params}`, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`交通服务返回 ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data.stopTimes)) throw new Error("交通数据格式不正确");
  const eventKey = event === "arrival" ? "arrival" : "departure";
  const reasonKey = event === "arrival" ? "arrivalTimestampReason" : "departureTimestampReason";
  return data.stopTimes
    .filter((item) => item.mode === station.mode && !item.cancelled && !item.tripCancelled && !item.place?.cancelled)
    .map((item) => ({
      line: item.displayName || item.routeShortName || "—",
      destination: item.headsign || item.tripTo?.name || null,
      [eventKey]: item.place?.[eventKey] || item.place?.[`scheduled${eventKey[0].toUpperCase()}${eventKey.slice(1)}`],
      scheduled: item.place?.[`scheduled${eventKey[0].toUpperCase()}${eventKey.slice(1)}`],
      realtime: item.realTime === true && ["OBSERVED", "PROPAGATED", "PREDICTED"].includes(item.place?.[reasonKey]),
      track: item.place?.track || item.place?.scheduledTrack || null,
      directionId: item.directionId == null ? null : String(item.directionId),
      tripId: item.tripId || null,
      stopArrival: item.place?.arrival || item.place?.scheduledArrival || null,
      tripFrom: item.tripFrom,
      tripTo: item.tripTo,
    }))
    .filter((item) => Number.isFinite(Date.parse(item[eventKey])))
    .sort((a, b) => Date.parse(a[eventKey]) - Date.parse(b[eventKey]));
}

export async function fetchDepartures(station) {
  const events = await fetchEvents(station, "departure");
  return events.map(({ departure, ...item }) => ({ ...item, departure }));
}

export async function fetchArrivals(station) {
  const events = await fetchEvents(station, "arrival");
  return events.map(({ arrival, ...item }) => ({ ...item, arrival }));
}

function isRailLine(event) {
  return /^S\d+/i.test(event.line);
}

function isEastbound(event) {
  const longitude = Number(event.tripTo?.lon);
  return Number.isFinite(longitude) ? longitude > config.transit.transfer.hubLongitude : /Ebersberg|Grafing/i.test(event.destination || "");
}

function isWestbound(event) {
  const longitude = Number(event.tripTo?.lon);
  return Number.isFinite(longitude) ? longitude < config.transit.transfer.hubLongitude : /Tutzing|München|Munich|Pasing/i.test(event.destination || "");
}

function nextConnections(incomingEvents, onwardEvents, incomingTime, onwardTime) {
  const now = Date.now();
  const upcomingOnward = onwardEvents
    .filter((event) => Date.parse(event[onwardTime]) >= now)
    .sort((a, b) => Date.parse(a[onwardTime]) - Date.parse(b[onwardTime]));
  return incomingEvents
    .filter((event) => Date.parse(event[incomingTime]) >= now)
    .sort((a, b) => Date.parse(a[incomingTime]) - Date.parse(b[incomingTime]))
    .slice(0, config.transit.transfer.count)
    .map((incoming) => {
      const onward = upcomingOnward.find((event) => Date.parse(event[onwardTime]) >= Date.parse(incoming[incomingTime])) || null;
      return {
        incoming,
        onward,
        waitMinutes: onward ? Math.ceil((Date.parse(onward[onwardTime]) - Date.parse(incoming[incomingTime])) / 60000) : null,
      };
    });
}

export function buildTransferConnections({ railArrivals, busArrivals, railDepartures, busDepartures, homeDepartures }) {
  const railLine = (event) => isRailLine(event);
  const busLine = (event) => event.line === config.transit.transfer.busLine;
  const busToHome = (event) => busLine(event) && event.destination?.includes(config.transit.transfer.busToHomeVia);
  const busFromHome = (event) => busLine(event) && event.directionId === config.transit.transfer.busFromHomeDirectionId;
  const homeTrips = new Map(homeDepartures.filter(busFromHome).filter((event) => event.tripId).map((event) => [event.tripId, event]));
  const busesFromHome = busArrivals.filter(busFromHome).map((event) => {
    const homeStop = event.tripId ? homeTrips.get(event.tripId) : null;
    return { ...event, homeStop: homeStop && Date.parse(homeStop.departure) <= Date.parse(event.arrival) ? homeStop : null };
  }).filter((event) => event.homeStop && Date.parse(event.homeStop.departure) >= Date.now());
  return {
    railToBus: nextConnections(
      railArrivals.filter((event) => railLine(event) && isEastbound(event)),
      busDepartures.filter(busToHome),
      "arrival",
      "departure",
    ),
    busToRail: nextConnections(
      busesFromHome,
      railDepartures.filter((event) => railLine(event) && isWestbound(event)),
      "arrival",
      "departure",
    ),
  };
}

function renderTransferSection(container, connections, fromHome = false) {
  container.replaceChildren();
  if (fromHome) connections = connections.filter((connection) => Date.parse(connection.incoming.homeStop?.departure) >= Date.now());
  if (!connections.length) {
    const empty = document.createElement("div");
    empty.className = "transfer-empty";
    empty.textContent = t(fromHome ? "transferNoHomeEvents" : "transferNoEvents");
    container.append(empty);
    return;
  }
  const { clock } = getFormatters();
  for (const connection of connections) {
    const row = document.createElement("article");
    row.className = "transfer-connection";
    const info = document.createElement("div");
    info.className = "transfer-info";
    const route = document.createElement("div");
    route.className = "transfer-route";
    const firstLine = document.createElement("span");
    firstLine.className = "line-badge";
    firstLine.textContent = connection.incoming.line;
    route.append(firstLine);
    if (connection.onward) {
      const arrow = document.createElement("span");
      arrow.className = "transfer-arrow";
      arrow.textContent = "→";
      const nextLine = document.createElement("span");
      nextLine.className = "line-badge";
      nextLine.textContent = connection.onward.line;
      route.append(arrow, nextLine);
    }
    const times = document.createElement("div");
    times.className = "transfer-times";
    if (fromHome) {
      const homeTime = document.createElement("div");
      const homeStop = connection.incoming.homeStop;
      if (homeStop && Number.isFinite(Date.parse(homeStop.stopArrival))) {
        homeTime.textContent = t("transferHomeArrival", { time: clock.format(new Date(homeStop.stopArrival)) });
      } else if (homeStop) {
        homeTime.textContent = t("transferHomeDeparture", { time: clock.format(new Date(homeStop.departure)) });
      } else homeTime.textContent = t("transferHomeUnknown");
      times.append(homeTime);
    }
    const hubTime = document.createElement("div");
    if (connection.onward) {
      hubTime.textContent = t(fromHome ? "transferHomeHubTimes" : "transferTimes", {
        firstTime: clock.format(new Date(connection.incoming.arrival)),
        nextTime: clock.format(new Date(connection.onward.departure)),
      });
    } else {
      hubTime.textContent = fromHome
        ? t("transferHubArrival", { time: clock.format(new Date(connection.incoming.arrival)) })
        : t("transferNoNext");
    }
    times.append(hubTime);
    info.append(route, times);
    const wait = document.createElement("div");
    wait.className = "transfer-wait";
    if (connection.waitMinutes === null) {
      wait.classList.add("transfer-wait-late");
      wait.textContent = t("transferNoNext");
    } else {
      const status = connection.waitMinutes < config.transit.transfer.tightWaitMinutes
        ? "transferTight"
        : connection.waitMinutes <= config.transit.transfer.maxWaitMinutes ? "transferWithin" : "transferBeyond";
      wait.classList.add(status === "transferTight" ? "transfer-wait-tight" : status === "transferBeyond" ? "transfer-wait-late" : "transfer-wait-ok");
      wait.textContent = t(status, { minutes: connection.waitMinutes });
    }
    row.append(info, wait);
    container.append(row);
  }
}

export function renderTransferConnections(container, data) {
  renderTransferSection(container.querySelector('[data-transfer-list="railToBus"]'), data.railToBus);
  renderTransferSection(container.querySelector('[data-transfer-list="busToRail"]'), data.busToRail, true);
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
