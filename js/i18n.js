const messages = {
  zh: {
    title: "Sunshine Continent Dashboard", description: "家庭天气与 Vaterstetten 公共交通信息面板",
    home: "Sunshine Continent Dashboard 首页", language: "语言", languageAuto: "跟随系统语言", theme: "主题", themeAuto: "自动", themeLight: "浅色", themeDark: "深色", refresh: "刷新所有数据",
    dateTime: "日期和时间", eyebrow: "READY FOR THE DAY", greeting: "准备出发", greetingSub: "出门之前，先看看今天的天气和交通。",
    overview: "实时车次信息", weatherTitle: "今日天气", weatherLabel: "本地天气", weatherLoading: "正在获取天气…",
    railLabel: "S-BAHN", railSubtitle: "S-Bahn 车站", busLabel: "区域公交", busSubtitle: "Vaterstetten · 公交站",
    departureInfo: "发车信息", routeDirection: "线路 / 方向", departureWait: "发车 / 等待",
    transitLoading: "正在获取发车信息…", waiting: "等待更新", weatherRefresh: "每 10 分钟更新 ↻", transitRefresh: "每 60 秒更新 ↻",
    dayLabel: "01 / 今天", glance: "一览今日 ↗", bottomLeft: "为每一次出发做好准备", bottomRight: "祝你今天愉快 ♥",
    weatherSource: "天气数据：", transitSource: " · 交通数据：", sources: "Transitous 数据来源", disclaimer: "实际发车请以车站信息为准",
    localTime: "德国当地时间", updated: "更新于 {time}", cached: "缓存 · 更新于 {time}", failedCached: "更新失败 · 缓存于 {time}",
    failed: "连接失败 · 请稍后重试", unavailable: "暂时无法获取数据，请检查网络后重试。",
    unknownDestination: "未知方向", noDepartures: "暂无即将发车的班次", unknownDelay: "实时 · 延误未知",
    delay: "延误 {minutes} 分钟", early: "提前 {minutes} 分钟", onTime: "实时 · 准点", scheduled: "时刻表 · 无可靠实时数据",
    leaving: "即将发车", minutes: "{minutes} 分钟", high: "今日最高", low: "今日最低",
    adviceTitle: "出门提醒", adviceRain: "今天预计有雨，记得带伞。", adviceCold: "当前气温低于 0°C，注意保暖。",
    adviceHeat: "当前气温高于 28°C，注意防晒和补水。", adviceUv: "今天紫外线较强，注意防晒。",
    adviceHeatUv: "天气炎热且紫外线较强，注意防晒和补水。", adviceClear: "天气已更新，出门前记得查看下方信息。",
    adviceLoading: "正在获取天气提醒…", adviceUnavailable: "天气提醒暂不可用，请检查天气数据。",
    adviceCached: "以下提醒基于缓存天气，请留意更新时间。", adviceOld: "缓存天气不是今天的数据，无法提供今日提醒。", advicePartial: "降雨或紫外线预报暂不可用。",
    clear: "晴朗", mostlyClear: "大部晴朗", partlyCloudy: "局部多云", cloudy: "阴天", fog: "雾", rimeFog: "雾凇",
    drizzleLight: "小毛毛雨", drizzle: "毛毛雨", drizzleHeavy: "强毛毛雨", freezingDrizzle: "冻毛毛雨", freezingDrizzleHeavy: "强冻毛毛雨",
    rainLight: "小雨", rain: "中雨", rainHeavy: "大雨", freezingRain: "冻雨", freezingRainHeavy: "强冻雨",
    snowLight: "小雪", snow: "中雪", snowHeavy: "大雪", snowGrains: "雪粒", showersLight: "小阵雨", showers: "阵雨",
    showersHeavy: "强阵雨", snowShowers: "阵雪", snowShowersHeavy: "强阵雪", thunder: "雷雨", thunderHail: "雷雨伴冰雹",
    thunderHailHeavy: "强雷雨伴冰雹", unknownWeather: "天气未知",
  },
  de: {
    title: "Sunshine Continent Dashboard", description: "Wetter und Abfahrten für Vaterstetten",
    home: "Sunshine Continent Dashboard Startseite", language: "Sprache", languageAuto: "Systemsprache", theme: "Design", themeAuto: "Auto", themeLight: "Hell", themeDark: "Dunkel", refresh: "Alle Daten aktualisieren",
    dateTime: "Datum und Uhrzeit", eyebrow: "BEREIT FÜR DEN TAG", greeting: "Bereit zum Aufbruch", greetingSub: "Wetter und Abfahrten auf einen Blick, bevor es losgeht.",
    overview: "Aktuelle Abfahrten", weatherTitle: "Wetter heute", weatherLabel: "LOKALES WETTER", weatherLoading: "Wetter wird geladen …",
    railLabel: "S-BAHN", railSubtitle: "S-Bahn-Haltestelle", busLabel: "REGIONALBUS", busSubtitle: "Vaterstetten · Bushaltestelle",
    departureInfo: "Abfahrten", routeDirection: "Linie / Richtung", departureWait: "Abfahrt / Wartezeit",
    transitLoading: "Abfahrten werden geladen …", waiting: "Warte auf Aktualisierung", weatherRefresh: "ALLE 10 MIN ↻", transitRefresh: "ALLE 60 SEK ↻",
    dayLabel: "01 / DEIN TAG", glance: "ALLES AUF EINEN BLICK ↗", bottomLeft: "GUT VORBEREITET UNTERWEGS", bottomRight: "HAB EINEN SCHÖNEN TAG ♥",
    weatherSource: "Wetter: ", transitSource: " · Verkehr: ", sources: "Transitous-Datenquellen", disclaimer: "Bitte die Anzeigen vor Ort beachten",
    localTime: "Ortszeit Deutschland", updated: "Aktualisiert: {time}", cached: "Cache · Stand: {time}", failedCached: "Aktualisierung fehlgeschlagen · Cache: {time}",
    failed: "Verbindung fehlgeschlagen · bitte erneut versuchen", unavailable: "Daten nicht verfügbar. Bitte die Verbindung prüfen und erneut versuchen.",
    unknownDestination: "Richtung unbekannt", noDepartures: "Keine kommenden Abfahrten", unknownDelay: "Echtzeit · Verspätung unbekannt",
    delay: "{minutes} Min. Verspätung", early: "{minutes} Min. früher", onTime: "Echtzeit · pünktlich", scheduled: "Fahrplan · keine verlässlichen Echtzeitdaten",
    leaving: "Fährt jetzt", minutes: "{minutes} Min.", high: "Maximum", low: "Minimum",
    adviceTitle: "Hinweise für unterwegs", adviceRain: "Heute ist Regen vorhergesagt. Nimm einen Schirm mit.",
    adviceCold: "Aktuell unter 0 °C. Zieh dich warm an.", adviceHeat: "Aktuell über 28 °C. Denk an Sonnenschutz und genug Wasser.",
    adviceUv: "Heute ist die UV-Belastung hoch. Denk an Sonnenschutz.", adviceHeatUv: "Es ist heiß und die UV-Belastung ist hoch. Denk an Sonnenschutz und genug Wasser.",
    adviceClear: "Das Wetter ist aktualisiert. Schau vor dem Aufbruch auf die Informationen unten.",
    adviceLoading: "Wetterhinweise werden geladen …", adviceUnavailable: "Wetterhinweise nicht verfügbar. Bitte Wetterdaten prüfen.",
    adviceCached: "Diese Hinweise basieren auf zwischengespeicherten Wetterdaten. Bitte den Aktualisierungszeitpunkt beachten.",
    adviceOld: "Die Wetterdaten im Cache sind nicht von heute. Hinweise für heute sind nicht verfügbar.", advicePartial: "Regen- oder UV-Vorhersage derzeit nicht verfügbar.",
    clear: "Klar", mostlyClear: "Überwiegend klar", partlyCloudy: "Teilweise bewölkt", cloudy: "Bewölkt", fog: "Nebel", rimeFog: "Reifnebel",
    drizzleLight: "Leichter Nieselregen", drizzle: "Nieselregen", drizzleHeavy: "Starker Nieselregen", freezingDrizzle: "Gefrierender Nieselregen", freezingDrizzleHeavy: "Starker gefrierender Nieselregen",
    rainLight: "Leichter Regen", rain: "Regen", rainHeavy: "Starker Regen", freezingRain: "Gefrierender Regen", freezingRainHeavy: "Starker gefrierender Regen",
    snowLight: "Leichter Schnee", snow: "Schnee", snowHeavy: "Starker Schnee", snowGrains: "Schneegriesel", showersLight: "Leichte Schauer", showers: "Regenschauer",
    showersHeavy: "Starke Schauer", snowShowers: "Schneeschauer", snowShowersHeavy: "Starke Schneeschauer", thunder: "Gewitter", thunderHail: "Gewitter mit Hagel",
    thunderHailHeavy: "Starkes Gewitter mit Hagel", unknownWeather: "Wetter unbekannt",
  },
  en: {
    title: "Sunshine Continent Dashboard", description: "Weather and departures for Vaterstetten",
    home: "Sunshine Continent Dashboard homepage", language: "Language", languageAuto: "System language", theme: "Theme", themeAuto: "Auto", themeLight: "Light", themeDark: "Dark", refresh: "Refresh all data",
    dateTime: "Date and time", eyebrow: "READY FOR THE DAY", greeting: "Ready to head out?", greetingSub: "Check the weather and departures before you go.",
    overview: "Live departures", weatherTitle: "Today's weather", weatherLabel: "LOCAL WEATHER", weatherLoading: "Loading weather…",
    railLabel: "S-BAHN", railSubtitle: "S-Bahn station", busLabel: "REGIONAL BUS", busSubtitle: "Vaterstetten · Bus stop",
    departureInfo: "Departures", routeDirection: "Line / destination", departureWait: "Departure / wait",
    transitLoading: "Loading departures…", waiting: "Waiting for update", weatherRefresh: "EVERY 10 MIN ↻", transitRefresh: "EVERY 60 SEC ↻",
    dayLabel: "01 / YOUR DAY", glance: "EVERYTHING AT A GLANCE ↗", bottomLeft: "READY FOR EVERY JOURNEY", bottomRight: "HAVE A LOVELY DAY ♥",
    weatherSource: "Weather: ", transitSource: " · Transit: ", sources: "Transitous data sources", disclaimer: "Please check the station displays",
    localTime: "German local time", updated: "Updated: {time}", cached: "Cached · updated: {time}", failedCached: "Update failed · cached: {time}",
    failed: "Connection failed · please retry", unavailable: "Data unavailable. Check your connection and try again.",
    unknownDestination: "Unknown destination", noDepartures: "No upcoming departures", unknownDelay: "Live · delay unknown",
    delay: "{minutes} min delayed", early: "{minutes} min early", onTime: "Live · on time", scheduled: "Scheduled · no reliable live data",
    leaving: "Leaving now", minutes: "{minutes} min", high: "High", low: "Low",
    adviceTitle: "Before you go", adviceRain: "Rain is forecast today. Take an umbrella.", adviceCold: "It's below 0°C now. Dress warmly.",
    adviceHeat: "It's above 28°C now. Use sun protection and stay hydrated.", adviceUv: "UV levels are high today. Use sun protection.",
    adviceHeatUv: "It's hot and UV levels are high. Use sun protection and stay hydrated.", adviceClear: "Weather updated. Check the information below before heading out.",
    adviceLoading: "Loading weather tips…", adviceUnavailable: "Weather tips unavailable. Please check the weather data.",
    adviceCached: "These tips use cached weather. Please check when it was updated.", adviceOld: "Cached weather is not from today. Today's tips are unavailable.", advicePartial: "Rain or UV forecast is unavailable.",
    clear: "Clear", mostlyClear: "Mostly clear", partlyCloudy: "Partly cloudy", cloudy: "Cloudy", fog: "Fog", rimeFog: "Rime fog",
    drizzleLight: "Light drizzle", drizzle: "Drizzle", drizzleHeavy: "Heavy drizzle", freezingDrizzle: "Freezing drizzle", freezingDrizzleHeavy: "Heavy freezing drizzle",
    rainLight: "Light rain", rain: "Rain", rainHeavy: "Heavy rain", freezingRain: "Freezing rain", freezingRainHeavy: "Heavy freezing rain",
    snowLight: "Light snow", snow: "Snow", snowHeavy: "Heavy snow", snowGrains: "Snow grains", showersLight: "Light showers", showers: "Rain showers",
    showersHeavy: "Heavy showers", snowShowers: "Snow showers", snowShowersHeavy: "Heavy snow showers", thunder: "Thunderstorm", thunderHail: "Thunderstorm with hail",
    thunderHailHeavy: "Heavy thunderstorm with hail", unknownWeather: "Unknown weather",
  },
};

let language = "en";

export function updateLanguage(preference = "auto") {
  const primary = preference === "auto" ? (navigator.language || "").toLowerCase().split("-")[0] : preference;
  language = primary === "zh" || primary === "de" ? primary : "en";
  document.documentElement.lang = language === "zh" ? "zh-CN" : language;
  document.querySelectorAll("[data-i18n]").forEach((element) => { element.textContent = t(element.dataset.i18n); });
  document.querySelectorAll("[data-i18n-aria]").forEach((element) => { element.setAttribute("aria-label", t(element.dataset.i18nAria)); });
  document.querySelectorAll("[data-i18n-title]").forEach((element) => { element.title = t(element.dataset.i18nTitle); });
  document.title = t("title");
  document.querySelector('meta[name="description"]').content = t("description");
}

export function locale() {
  return { zh: "zh-CN", de: "de-DE", en: "en-GB" }[language];
}

export function t(key, values = {}) {
  const template = messages[language][key];
  if (template === undefined) throw new Error(`Missing translation: ${language}.${key}`);
  return template.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? `{${name}}`));
}
