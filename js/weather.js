import { config } from "../config.js?v=9";
import { t } from "./i18n.js?v=11";

const descriptions = {
  0: ["clear", "sun"], 1: ["mostlyClear", "sun"], 2: ["partlyCloudy", "cloud-sun"],
  3: ["cloudy", "cloud"], 45: ["fog", "smog"], 48: ["rimeFog", "smog"],
  51: ["drizzleLight", "cloud-rain"], 53: ["drizzle", "cloud-rain"], 55: ["drizzleHeavy", "cloud-rain"],
  56: ["freezingDrizzle", "cloud-rain"], 57: ["freezingDrizzleHeavy", "cloud-rain"],
  61: ["rainLight", "cloud-rain"], 63: ["rain", "cloud-rain"], 65: ["rainHeavy", "cloud-showers-heavy"],
  66: ["freezingRain", "cloud-rain"], 67: ["freezingRainHeavy", "cloud-rain"],
  71: ["snowLight", "snowflake"], 73: ["snow", "snowflake"], 75: ["snowHeavy", "snowflake"],
  77: ["snowGrains", "snowflake"], 80: ["showersLight", "cloud-sun-rain"], 81: ["showers", "cloud-showers-heavy"],
  82: ["showersHeavy", "cloud-showers-heavy"], 85: ["snowShowers", "snowflake"], 86: ["snowShowersHeavy", "snowflake"],
  95: ["thunder", "cloud-bolt"], 96: ["thunderHail", "cloud-bolt"], 99: ["thunderHailHeavy", "cloud-bolt"],
};

export async function fetchWeather() {
  const params = new URLSearchParams({
    latitude: config.weather.latitude,
    longitude: config.weather.longitude,
    current: "temperature_2m,weather_code,is_day",
    daily: "temperature_2m_max,temperature_2m_min,rain_sum,showers_sum,uv_index_max",
    timezone: config.timezone,
    forecast_days: "1",
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Weather service returned ${response.status}`);
  const data = await response.json();
  const temperature = data.current?.temperature_2m;
  const code = data.current?.weather_code;
  const high = data.daily?.temperature_2m_max?.[0];
  const low = data.daily?.temperature_2m_min?.[0];
  if (![temperature, code, high, low].every(Number.isFinite)) throw new Error("Invalid weather data");
  return {
    temperature, code, high, low,
    isDay: data.current?.is_day === 1,
    date: data.daily?.time?.[0],
    rain: data.daily?.rain_sum?.[0],
    showers: data.daily?.showers_sum?.[0],
    uv: data.daily?.uv_index_max?.[0],
  };
}

function todayInConfiguredZone() {
  const parts = new Intl.DateTimeFormat("en-US", {
    year: "numeric", month: "2-digit", day: "2-digit", timeZone: config.timezone,
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type).value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function weatherKind(data) {
  if ([71, 73, 75, 77, 85, 86].includes(data.code)) return "snow";
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(data.code)) return "rain";
  if ([0, 1, 2].includes(data.code) && data.isDay === true) return "sun";
  return "cloud";
}

export function renderAdvice(container, data, cached) {
  container.replaceChildren();
  if (!data) {
    container.textContent = t("adviceUnavailable");
    document.documentElement.dataset.weather = "neutral";
    return;
  }
  if (data.date !== todayInConfiguredZone()) {
    container.textContent = t(data.date ? "adviceOld" : "adviceUnavailable");
    document.documentElement.dataset.weather = "neutral";
    return;
  }
  document.documentElement.dataset.weather = weatherKind(data);
  if (cached) {
    const note = document.createElement("p");
    note.className = "advice-note";
    note.textContent = t("adviceCached");
    container.append(note);
  }
  const tips = [];
  if ((Number.isFinite(data.rain) && data.rain > 0) || (Number.isFinite(data.showers) && data.showers > 0)) tips.push(["☂", "adviceRain"]);
  if (data.temperature < 0) tips.push(["❄", "adviceCold"]);
  const hot = data.temperature > 28;
  const highUv = Number.isFinite(data.uv) && data.uv >= 6;
  if (hot && highUv) tips.push(["☀", "adviceHeatUv"]);
  else if (hot) tips.push(["☀", "adviceHeat"]);
  else if (highUv) tips.push(["☀", "adviceUv"]);
  if (!Number.isFinite(data.rain) || !Number.isFinite(data.showers) || !Number.isFinite(data.uv)) tips.push(["ⓘ", "advicePartial"]);
  if (!tips.length) tips.push(["✓", "adviceClear"]);
  const list = document.createElement("ul");
  list.className = "advice-list";
  for (const [icon, key] of tips) {
    const item = document.createElement("li");
    const visual = document.createElement("span");
    visual.setAttribute("aria-hidden", "true");
    visual.textContent = icon;
    const text = document.createElement("span");
    text.textContent = t(key);
    item.append(visual, text);
    list.append(item);
  }
  container.append(list);
}

export function renderWeather(container, data) {
  const [description, icon] = descriptions[data.code] || ["unknownWeather", "cloud"];
  container.replaceChildren();
  const main = document.createElement("div");
  main.className = "weather-main";
  const text = document.createElement("div");
  const temp = document.createElement("div");
  temp.className = "temperature";
  temp.textContent = `${Math.round(data.temperature)}°`;
  const condition = document.createElement("div");
  condition.className = "condition";
  condition.textContent = t(description);
  text.append(temp, condition);
  const visual = document.createElement("div");
  visual.className = "weather-visual";
  visual.setAttribute("aria-hidden", "true");
  const symbol = document.createElement("i");
  symbol.className = `fa-solid fa-${icon}`;
  const fallback = document.createElement("span");
  fallback.className = "icon-fallback";
  fallback.textContent = weatherKind(data) === "snow" ? "❄" : weatherKind(data) === "rain" ? "☂" : "☀";
  visual.append(symbol, fallback);
  main.append(visual, text);
  const range = document.createElement("div");
  range.className = "weather-range";
  range.textContent = `↑ ${Math.round(data.high)}° ${t("high")}  ↓ ${Math.round(data.low)}° ${t("low")}`;
  container.append(main, range);
}
