# Sunshine Continent Dashboard

无框架、无后端的家庭 Dashboard，支持天气、Vaterstetten S-Bahn / 公交发车、主题切换和 PWA。默认以德国当地时间显示，发车数据每 60 秒、天气每 10 分钟更新；右上角可手动刷新。

A framework-free, backend-free family dashboard supporting weather, Vaterstetten S-Bahn / bus departures, theme switching, and PWA. Displays German local time by default, with departure data updating every 60 seconds and weather every 10 minutes; manual refresh is available in the top-right corner.

Ein Family-Dashboard ohne Framework und ohne Backend mit Unterstützung für Wetter, S-Bahn- und Busabfahrten in Vaterstetten, Theme-Wechsel und PWA. Standardmäßig wird die deutsche Ortszeit angezeigt; Abfahrtsdaten aktualisieren sich alle 60 Sekunden und das Wetter alle 10 Minuten, oben rechts ist ein manueller Refresh möglich.

语言和主题可在页面顶部手动选择，设置会保存在当前浏览器。语言默认跟随浏览器报告的系统语言：德语显示德文，中文显示中文，其他语言显示英文；选择“跟随系统”时语言改变会自动更新。主题可一键选择自动、浅色或深色。天气背景按当前天气显示日光、雨或雪，尊重系统的“减少动态效果”设置。

Language and theme can be manually selected at the top of the page, and settings are saved in the current browser. Language defaults to the system language reported by the browser: German for German, Chinese for Chinese, and English for other languages; selecting "Follow System" automatically updates when the language changes. Themes can be switched in one click between Auto, Light, or Dark. Weather backgrounds show sun, rain, or snow based on current weather, respecting the system's "Reduce Motion" setting.

Sprache und Theme lassen sich oben auf der Seite manuell wählen und werden im aktuellen Browser gespeichert. Standardmäßig folgt die Sprache der vom Browser gemeldeten Systemsprache: Deutsch bei Deutsch, Chinesisch bei Chinesisch und Englisch bei anderen Sprachen; bei „System folgen“ wird die Sprache bei Änderungen automatisch aktualisiert. Das Theme lässt sich mit einem Klick zwischen Automatisch, Hell und Dunkel wechseln. Der Wetterhintergrund zeigt je nach aktuellem Wetter Sonne, Regen oder Schnee und berücksichtigt die Systemeinstellung „Bewegung reduzieren“.

出门提醒以 Open-Meteo 数据为依据：今日预计降雨或阵雨量大于 0 mm 时提醒带伞；当前气温低于 0°C 时提醒保暖，高于 28°C 时提醒防晒和补水；今日最高紫外线指数达到 6 时提醒防晒。这些是预测信息，不代表精确到出门时刻的天气。离线时会标记缓存；若缓存不是当天的数据，不显示今日天气提醒。

Departure reminders are based on Open-Meteo data: reminds you to take an umbrella when today's forecast rain or showers exceed 0 mm; reminds you to dress warmly below 0°C and apply sunscreen plus hydrate above 28°C; reminds you of sun protection when today's peak UV index reaches 6. These are forecasts and do not represent exact weather at the moment you step out. Cached status is indicated when offline; if cached data is not from today, today's weather reminders are not shown.

Ausgeh-Hinweise basieren auf Open-Meteo-Daten: Erinnerung an einen Regenschirm, wenn heute Regen oder Schauer über 0 mm erwartet werden; Erinnerung an warme Kleidung unter 0°C sowie Sonnenschutz und Flüssigkeitszufuhr über 28°C; Erinnerung an Sonnenschutz, sobald der heutige Höchst-UV-Index 6 erreicht. Das sind Prognosen und nicht das exakte Wetter zum Zeitpunkt des Losgehens. Offline wird der Cache markiert; stammt der Cache nicht von heute, werden heutige Wetterhinweise nicht angezeigt.

## 目录 / Directory / Verzeichnis

```text
index.html
styles.css
config.js
manifest.webmanifest
sw.js
icons/                 PWA 图标 / PWA icons / PWA-Icons
js/
  app.js               初始化、刷新与主题 / Initialization, refresh & theme / Initialisierung, Refresh & Theme
  i18n.js              系统语言与界面文案 / System language & UI copy / Systemsprache & UI-Texte
  weather.js           天气接口与展示 / Weather API & display / Wetter-API & Darstellung
  transit.js           交通接口与展示 / Transit API & display / ÖPNV-API & Darstellung
  storage.js           本地缓存 / Local cache / Lokaler Cache
```

## 本地运行与部署 / Local Run & Deployment / Lokaler Betrieb & Deployment

在项目目录运行 `python -m http.server 8000`，然后访问 `http://localhost:8000`。不要直接双击 HTML：ES 模块和 Service Worker 需要 HTTP(S)。Vercel 导入项目时选择 **Other**，不设置构建命令，输出目录使用项目根目录，即可静态部署。HTTPS 或 localhost 是 PWA 安装和离线功能的必要条件。

Run `python -m http.server 8000` in the project directory, then open `http://localhost:8000`. Do not double-click HTML files directly: ES modules and Service Workers require HTTP(S). When importing into Vercel, choose **Other**, leave the build command empty, and use the project root as the output directory for static deployment. HTTPS or localhost is required for PWA installation and offline functionality.

Im Projektverzeichnis `python -m http.server 8000` ausführen und dann `http://localhost:8000` öffnen. HTML-Dateien nicht per Doppelklick öffnen: ES-Module und Service Worker benötigen HTTP(S). Beim Import in Vercel **Other** wählen, keinen Build-Befehl festlegen und das Projektverzeichnis als Output-Verzeichnis für das statische Deployment nutzen. HTTPS oder localhost ist Voraussetzung für PWA-Installation und Offline-Funktionen.

首次联网访问后，Service Worker 缓存应用文件；天气和发车信息分别保存在浏览器本地。离线或请求失败时会标注缓存时间，已过时的发车不会被当成即将发车。字体和 Font Awesome 来自外部 CDN，不参与离线缓存，离线时使用系统字体和备用图标。浏览器清除站点数据后缓存也会消失。

After the first online visit, the Service Worker caches app files; weather and departure data are stored separately in local browser storage. When offline or when requests fail, cache timestamps are shown, and past departures are not treated as upcoming ones. Fonts and Font Awesome come from external CDNs and are not cached offline, falling back to system fonts and fallback icons when offline. Clearing site data in the browser also removes the cache.

Nach dem ersten Online-Aufruf cached der Service Worker die App-Dateien; Wetter- und Abfahrtsdaten werden separat lokal im Browser gespeichert. Offline oder bei fehlgeschlagenen Anfragen wird der Cache-Zeitstempel angezeigt, und vergangene Abfahrten werden nicht als kommende Abfahrten dargestellt. Schriften und Font Awesome stammen von externen CDNs, werden nicht offline gecached und nutzen offline Systemschriften sowie Ersatz-Icons. Das Löschen der Websitedaten im Browser entfernt ebenfalls den Cache.

## 数据与限制 / Data & Limitations / Daten & Einschränkungen

- 天气由 [Open-Meteo](https://open-meteo.com/) 提供。
  Weather data is provided by [Open-Meteo](https://open-meteo.com/).
  Wetterdaten werden von [Open-Meteo](https://open-meteo.com/) bereitgestellt.

- 交通使用 [Transitous MOTIS API](https://transitous.org/api/)，默认站点 ID 在 `config.js` 中。接口聚合同站站台，显示未来最多 5 班；取消的班次不显示。数据提供实时预测时会显示延误，否则明确标为时刻表，不能保证所有线路都有实时信息。线路及站点覆盖、服务可用性受第三方影响，请以车站公告为准。
  Transit uses the [Transitous MOTIS API](https://transitous.org/api/), with the default stop ID in `config.js`. The API aggregates platforms at the same station and shows up to 5 upcoming departures; canceled trips are hidden. Delays are shown when real-time predictions are available, otherwise explicitly marked as timetable; real-time data is not guaranteed for all lines. Route/stop coverage and service availability depend on third parties—please check station notices.
  Für den ÖPNV wird die [Transitous MOTIS API](https://transitous.org/api/) genutzt, die Standard-Haltestellen-ID steht in `config.js`. Die API bündelt Bahnsteige/Steige derselben Station und zeigt bis zu 5 kommende Abfahrten; ausgefallene Fahrten werden ausgeblendet. Bei Echtzeitprognosen werden Verspätungen angezeigt, sonst ausdrücklich als Fahrplan markiert; Echtzeitdaten sind nicht für alle Linien garantiert. Linien-/Haltestellenabdeckung und Verfügbarkeit hängen von Dritten ab – maßgeblich sind die Aushänge am Bahnhof/an der Haltestelle.

- Transitous 是志愿者提供的服务，其[使用政策](https://transitous.org/api/)要求非商业、开源、公开源码和在网站上提供联系信息，并要求展示[数据来源](https://transitous.org/sources/)及 [OpenStreetMap 署名](https://www.openstreetmap.org/copyright)。本页已提供来源链接；正式使用或部署前，项目所有者须选择适当的开源许可证、公开源码，并在页面上添加自己的联系方式。浏览器请求使用 Referer 代替 User-Agent；请勿设置会禁用 Referer 的策略。
  Transitous is a volunteer-run service whose [usage policy](https://transitous.org/api/) requires non-commercial use, open source, publishing source code, and providing contact details on the site, as well as displaying [data sources](https://transitous.org/sources/) and [OpenStreetMap attribution](https://www.openstreetmap.org/copyright). Source links are provided here; before production use or deployment, the project owner must choose an appropriate open-source license, publish the source code, and add their own contact details on the page. Browser requests use Referer instead of User-Agent; do not configure policies that disable Referer.
  Transitous ist ein ehrenamtlich betriebener Dienst; dessen [Nutzungsrichtlinie](https://transitous.org/api/) verlangt nicht-kommerzielle Nutzung, Open Source, Veröffentlichung des Quellcodes und Kontaktangaben auf der Website sowie die Angabe der [Datenquellen](https://transitous.org/sources/) und des [OpenStreetMap-Hinweises](https://www.openstreetmap.org/copyright). Quellenlinks sind hier enthalten; vor dem Produktivbetrieb oder Deployment muss der Projektverantwortliche eine passende Open-Source-Lizenz wählen, den Quellcode veröffentlichen und eigene Kontaktdaten auf der Seite ergänzen. Browser-Anfragen nutzen Referer statt User-Agent; Richtlinien, die Referer deaktivieren, sollten nicht gesetzt werden.

- 纯前端部署不提供访问控制。Vercel 免费静态站点默认公开；仅供家庭使用并不等于受到密码保护，请勿放置私人信息。
  Frontend-only deployment provides no access control. Free static sites on Vercel are public by default; family-only use is not the same as password protection, so do not place private information here.
  Ein reines Frontend-Deployment bietet keine Zugriffskontrolle. Kostenlose statische Websites auf Vercel sind standardmäßig öffentlich; „nur für den Hausgebrauch“ ersetzt keinen Passwortschutz – keine privaten Daten hinterlegen.

## 配置与扩展 / Configuration & Extension / Konfiguration & Erweiterung

在 `config.js` 修改坐标、时区、刷新间隔和 Transitous 站点 ID；页面标题也应与站点配置保持一致。新增模块可参考 `js/weather.js`，提供获取和渲染函数，并在 `js/app.js` 的模块列表注册、添加对应页面卡片。发布修改时，同步更新变更资源的引用版本、`sw.js` 中的资源清单及缓存版本，避免旧缓存与新代码混用。

Update coordinates, timezone, refresh intervals, and Transitous stop ID in `config.js`; the page title should also stay consistent with the station configuration. For new modules, follow `js/weather.js` to provide fetch and render functions, register in the module list in `js/app.js`, and add the corresponding page card. When releasing changes, update changed asset query/reference versions, the asset list in `sw.js`, and the cache version to avoid mixing old caches with new code.

In `config.js` Koordinaten, Zeitzone, Aktualisierungsintervalle und Transitous-Haltestellen-ID anpassen; der Seitentitel sollte ebenfalls zur Stationskonfiguration passen. Für neue Module an `js/weather.js` orientieren, Fetch- und Render-Funktionen bereitstellen, in der Modulliste in `js/app.js` registrieren und die passende Karte auf der Seite hinzufügen. Bei Releases Referenzversionen geänderter Ressourcen, die Ressourcenliste in `sw.js` und die Cache-Version gemeinsam aktualisieren, damit alter Cache und neuer Code nicht gemischt werden.
