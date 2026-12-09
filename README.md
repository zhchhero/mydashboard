# Sunshine Continent Dashboard

[中文](#中文) · [English](#english) · [Deutsch](#deutsch)

## 中文

这个应用是为了帮助我的妻子规划乘车和换乘，尽量减少候车时间而制作的。

无框架、无后端的家庭 Dashboard，支持天气、Vaterstetten / Trudering S-Bahn 与公交发车、Vaterstetten 换乘提醒、主题切换和 PWA。点击车站名称可切换要显示的 S-Bahn 站点（Vaterstetten / Trudering）或公交站点（Rose-Breitenbach-Pl. / Vaterstetten (S)）。换乘卡按 Transitous API 的到站和发车时间，只计算 S-Bahn 到站后接开往 Vaterstetten ü. Karwendelplatz 的 451 路，以及从家出发、乘开往 Vaterstetten 方向的 451 路后接往市区 S-Bahn；并标明 10 分钟以内、较紧或超过 10 分钟。估算不包含站内步行时间，也不保证赶上。默认以德国当地时间显示，发车和换乘数据每 60 秒、天气每 10 分钟更新；右上角可手动刷新。

从家出发的换乘会通过班次 ID 匹配 Rose-Breitenbach-Pl. 的公交到站时间与同一班车在 Vaterstetten 的到站时间，并显示 S-Bahn 发车和换乘间隔。如果没有公交到站时间则标注发车时间；不能匹配的班次不会当作可从家出发的换乘。

语言和主题可在页面顶部手动选择，设置会保存在当前浏览器。语言默认跟随浏览器报告的系统语言：德语显示德文，中文显示中文，其他语言显示英文；选择“跟随系统”时语言改变会自动更新。主题可一键选择自动、浅色或深色。天气背景按当前天气显示日光、雨或雪，尊重系统的“减少动态效果”设置。

出门提醒以 Open-Meteo 数据为依据：今日预计降雨或阵雨量大于 0 mm 时提醒带伞；当前气温低于 0°C 时提醒保暖，高于 28°C 时提醒防晒和补水；今日最高紫外线指数达到 6 时提醒防晒。这些是预测信息，不代表精确到出门时刻的天气。离线时会标记缓存；若缓存不是当天的数据，不显示今日天气提醒。

### 目录

```text
index.html
styles.css
config.js
manifest.webmanifest
sw.js
icons/                 PWA 图标
js/
  app.js               初始化、刷新与主题
  i18n.js              系统语言与界面文案
  weather.js           天气接口与展示
  transit.js           交通接口与展示
  storage.js           本地缓存
```

### 本地运行与部署

在项目目录运行 `python -m http.server 8000`，然后访问 `http://localhost:8000`。不要直接双击 HTML：ES 模块和 Service Worker 需要 HTTP(S)。Vercel 导入项目时选择 **Other**，不设置构建命令，输出目录使用项目根目录，即可静态部署。HTTPS 或 localhost 是 PWA 安装和离线功能的必要条件。

首次联网访问后，Service Worker 缓存应用文件；天气和发车信息分别保存在浏览器本地。离线或请求失败时会标注缓存时间，已过时的发车不会被当成即将发车。字体和 Font Awesome 来自外部 CDN，不参与离线缓存，离线时使用系统字体和备用图标。浏览器清除站点数据后缓存也会消失。

### 数据与限制

- 天气由 [Open-Meteo](https://open-meteo.com/) 提供。
- 交通使用 [Transitous MOTIS API](https://transitous.org/api/)，默认站点 ID 在 `config.js` 中。接口聚合同站站台，显示未来最多 5 班；取消的班次不显示。换乘卡会筛选 451 路指定方向及 S-Bahn 方向，并根据 API 返回的到站时间与后续发车计算间隔。数据提供实时预测时会采用预测时间，否则使用时刻表；不能保证所有线路都有实时信息或换乘一定赶得上。线路及站点覆盖、服务可用性受第三方影响，请以车站公告为准。
- Transitous 是志愿者提供的服务，其[使用政策](https://transitous.org/api/)要求非商业、开源、公开源码和在网站上提供联系信息，并要求展示[数据来源](https://transitous.org/sources/)及 [OpenStreetMap 署名](https://www.openstreetmap.org/copyright)。本页已提供来源链接；正式使用或部署前，项目所有者须选择适当的开源许可证、公开源码，并在页面上添加自己的联系方式。浏览器请求使用 Referer 代替 User-Agent；请勿设置会禁用 Referer 的策略。
- 纯前端部署不提供访问控制。Vercel 免费静态站点默认公开；仅供家庭使用并不等于受到密码保护，请勿放置私人信息。

### 配置与扩展

在 `config.js` 修改坐标、时区、刷新间隔和 Transitous 站点 ID；页面标题也应与站点配置保持一致。新增模块可参考 `js/weather.js`，提供获取和渲染函数，并在 `js/app.js` 的模块列表注册、添加对应页面卡片。发布修改时，同步更新变更资源的引用版本、`sw.js` 中的资源清单及缓存版本，避免旧缓存与新代码混用。

## English

I made this app to help my wife plan her journeys and connections, so she can avoid waiting too long.

This framework-free, backend-free family dashboard shows weather, S-Bahn and bus departures for Vaterstetten / Trudering, transfer information for Vaterstetten, theme options and PWA support. Click a station name to switch the S-Bahn station (Vaterstetten / Trudering) or bus stop (Rose-Breitenbach-Pl. / Vaterstetten (S)). Using arrival and departure times from the Transitous API, the transfer card considers only connections from an arriving S-Bahn to bus 451 towards Vaterstetten via Karwendelplatz, and journeys from home on bus 451 towards Vaterstetten followed by an S-Bahn towards the city. It marks connections within 10 minutes, tight connections and waits over 10 minutes. Estimates exclude walking time and do not guarantee a connection. Times are shown in German local time by default. Departures and transfers update every 60 seconds, weather every 10 minutes; the button at the top right refreshes all data.

For journeys from home, the app matches the bus arrival time at Rose-Breitenbach-Pl. with the arrival time of the same trip at Vaterstetten using its trip ID, then shows the S-Bahn departure and transfer interval. If the bus arrival time is unavailable, the departure time is labelled instead; trips that cannot be matched are not treated as connections from home.

Language and theme can be selected at the top of the page and are saved in the current browser. The default language follows the browser: German for German, Chinese for Chinese, and English otherwise. When set to follow the system, the language updates automatically if it changes. The theme can be set to automatic, light or dark. Weather backgrounds reflect sun, rain or snow and respect the system's reduced-motion setting.

The departure advice is based on Open-Meteo data: take an umbrella when today's forecast rain or showers exceed 0 mm; dress warmly below 0°C; use sun protection and stay hydrated above 28°C; and use sun protection when today's maximum UV index reaches 6. These are forecasts, not precise conditions at departure time. Offline data is marked as cached; today's weather advice is not shown if the cache is from another day.

### Directory

```text
index.html
styles.css
config.js
manifest.webmanifest
sw.js
icons/                 PWA icons
js/
  app.js               Initialization, refresh and theme
  i18n.js              System language and interface text
  weather.js           Weather API and display
  transit.js           Transit API and display
  storage.js           Local cache
```

### Local development and deployment

Run `python -m http.server 8000` in the project directory, then visit `http://localhost:8000`. Do not open the HTML file directly: ES modules and the Service Worker require HTTP(S). When importing the project into Vercel, select **Other**, leave the build command empty and use the project root as the output directory. HTTPS or localhost is required for PWA installation and offline functionality.

After the first online visit, the Service Worker caches the application files; weather and departure data are stored separately in the browser. Cached data is labelled when offline or when a request fails, and past departures are not presented as upcoming. Fonts and Font Awesome come from an external CDN and are not cached for offline use; system fonts and fallback icons are used offline. Clearing the site's browser data also removes the cache.

### Data and limitations

- Weather is provided by [Open-Meteo](https://open-meteo.com/).
- Transit uses the [Transitous MOTIS API](https://transitous.org/api/); default stop IDs are in `config.js`. The API aggregates platforms at the same stop and displays up to five upcoming departures; cancelled trips are excluded. The transfer card filters the specified directions of bus 451 and the S-Bahn and calculates intervals using API arrival and subsequent departure times. Real-time predictions are used when available; otherwise scheduled times are used. Real-time information and successful connections cannot be guaranteed for every route. Coverage and service availability depend on third parties; please check station displays.
- The [Transitous usage policy](https://transitous.org/api/) requires non-commercial use, open-source code, publicly available source code and contact information on the website, as well as attribution for [data sources](https://transitous.org/sources/) and [OpenStreetMap](https://www.openstreetmap.org/copyright). This page includes attribution links; before formal use or deployment, the project owner must choose an appropriate open-source license, publish the source code and add their contact information to the page. Browser requests use Referer instead of User-Agent; do not set a policy that disables Referer.
- A frontend-only deployment provides no access control. A free Vercel static site is public by default; family use alone does not make it password-protected. Do not put private information on the site.

### Configuration and extension

Change coordinates, time zone, refresh intervals and Transitous stop IDs in `config.js`; keep the page title consistent with the station configuration. For new modules, use `js/weather.js` as a reference: provide fetch and render functions, register the module in the list in `js/app.js`, and add a corresponding card to the page. When publishing changes, update the reference versions of changed resources, the resource list in `sw.js` and the cache version together to prevent old cached files from being mixed with new code.

## Deutsch

Ich habe diese App entwickelt, um meiner Frau bei der Planung ihrer Fahrten und Umstiege zu helfen, damit sie möglichst nicht zu lange warten muss.

Dieses Familien-Dashboard kommt ohne Framework und Backend aus. Es zeigt Wetter, S-Bahn- und Busabfahrten für Vaterstetten / Trudering sowie Umsteigehinweise für Vaterstetten und unterstützt Themenwechsel und PWA-Funktionen. Ein Klick auf den Stationsnamen wechselt den angezeigten S-Bahn-Bahnhof (Vaterstetten / Trudering) bzw. die Bushaltestelle (Rose-Breitenbach-Pl. / Vaterstetten (S)). Die Umsteigekarte verwendet Ankunfts- und Abfahrtszeiten der Transitous-API und berücksichtigt nur Umstiege von einer ankommenden S-Bahn auf den Bus 451 Richtung Vaterstetten über Karwendelplatz sowie Fahrten von zu Hause mit dem Bus 451 Richtung Vaterstetten und anschließend mit der S-Bahn Richtung Stadt. Sie kennzeichnet Umstiege innerhalb von 10 Minuten, knappe Umstiege und Wartezeiten über 10 Minuten. Die Schätzung berücksichtigt keine Fußwege und garantiert keinen Anschluss. Standardmäßig wird die deutsche Ortszeit angezeigt. Abfahrten und Umstiege werden alle 60 Sekunden, das Wetter alle 10 Minuten aktualisiert; oben rechts lassen sich alle Daten manuell aktualisieren.

Für Fahrten von zu Hause gleicht die App anhand der Fahrt-ID die Ankunftszeit des Busses an der Rose-Breitenbach-Pl. mit der Ankunft derselben Fahrt in Vaterstetten ab. Anschließend zeigt sie die S-Bahn-Abfahrt und die Umsteigezeit. Fehlt die Ankunftszeit des Busses, wird stattdessen die Abfahrtszeit gekennzeichnet; nicht zuordenbare Fahrten werden nicht als Umstieg von zu Hause behandelt.

Sprache und Design lassen sich oben auf der Seite auswählen und werden im aktuellen Browser gespeichert. Standardmäßig folgt die Sprache dem Browser: Deutsch bei deutscher, Chinesisch bei chinesischer und ansonsten Englisch. Bei der Systemeinstellung wird die Sprache automatisch angepasst, wenn sie sich ändert. Das Design kann auf automatisch, hell oder dunkel gestellt werden. Der Wetterhintergrund zeigt Sonne, Regen oder Schnee und berücksichtigt die Systemeinstellung für reduzierte Bewegung.

Die Hinweise vor dem Aufbruch basieren auf Daten von Open-Meteo: Bei mehr als 0 mm vorhergesagtem Regen oder Schauern für heute wird ein Regenschirm empfohlen; unter 0°C warme Kleidung, über 28°C Sonnenschutz und ausreichend Flüssigkeit sowie bei einem heutigen maximalen UV-Index ab 6 Sonnenschutz. Dies sind Vorhersagen und keine genauen Bedingungen zum Zeitpunkt des Aufbruchs. Offline werden zwischengespeicherte Daten gekennzeichnet; stammen sie nicht vom heutigen Tag, werden keine heutigen Wetterhinweise angezeigt.

### Verzeichnis

```text
index.html
styles.css
config.js
manifest.webmanifest
sw.js
icons/                 PWA-Symbole
js/
  app.js               Initialisierung, Aktualisierung und Design
  i18n.js              Systemsprache und Oberflächentexte
  weather.js           Wetter-API und Darstellung
  transit.js           Verkehrs-API und Darstellung
  storage.js           Lokaler Cache
```

### Lokal ausführen und bereitstellen

Im Projektverzeichnis `python -m http.server 8000` ausführen und anschließend `http://localhost:8000` öffnen. Die HTML-Datei nicht direkt öffnen: ES-Module und Service Worker benötigen HTTP(S). Beim Import in Vercel **Other** auswählen, keinen Build-Befehl festlegen und das Projektverzeichnis als Ausgabeverzeichnis verwenden. HTTPS oder localhost ist für die PWA-Installation und Offline-Funktionen erforderlich.

Nach dem ersten Online-Besuch speichert der Service Worker die Anwendungsdateien im Cache; Wetter- und Abfahrtsdaten werden separat im Browser gespeichert. Offline oder bei fehlgeschlagenen Anfragen werden zwischengespeicherte Daten gekennzeichnet; vergangene Abfahrten werden nicht als bevorstehend angezeigt. Schriftarten und Font Awesome stammen von einem externen CDN und werden nicht für die Offline-Nutzung zwischengespeichert; offline kommen Systemschriften und Ersatzsymbole zum Einsatz. Beim Löschen der Website-Daten im Browser wird auch der Cache gelöscht.

### Daten und Einschränkungen

- Wetterdaten stammen von [Open-Meteo](https://open-meteo.com/).
- Für Verkehrsdaten wird die [Transitous-MOTIS-API](https://transitous.org/api/) verwendet; die Standard-Haltestellen-IDs stehen in `config.js`. Die API fasst Bahnsteige derselben Haltestelle zusammen und zeigt bis zu fünf bevorstehende Abfahrten; ausgefallene Fahrten werden nicht angezeigt. Die Umsteigekarte filtert die angegebenen Richtungen der Buslinie 451 und der S-Bahn und berechnet die Zeit zwischen API-Ankunft und anschließender Abfahrt. Wenn verfügbar, werden Echtzeitprognosen verwendet, andernfalls Fahrplanzeiten. Echtzeitdaten und erfolgreiche Anschlüsse können nicht für jede Linie garantiert werden. Abdeckung und Verfügbarkeit hängen von Drittanbietern ab; bitte die Anzeigen an der Station beachten.
- Die [Transitous-Nutzungsrichtlinie](https://transitous.org/api/) verlangt nichtkommerzielle Nutzung, Open-Source-Code, öffentlich zugänglichen Quellcode und Kontaktinformationen auf der Website sowie die Angabe der [Datenquellen](https://transitous.org/sources/) und von [OpenStreetMap](https://www.openstreetmap.org/copyright). Diese Seite enthält Quellenlinks; vor einer regulären Nutzung oder Bereitstellung muss der Projekteigentümer eine geeignete Open-Source-Lizenz wählen, den Quellcode veröffentlichen und seine Kontaktinformationen auf der Seite ergänzen. Browseranfragen verwenden Referer statt User-Agent; keine Richtlinie festlegen, die Referer deaktiviert.
- Eine reine Frontend-Bereitstellung bietet keine Zugriffskontrolle. Eine kostenlose statische Vercel-Website ist standardmäßig öffentlich; die Nutzung durch die Familie allein bedeutet keinen Passwortschutz. Keine privaten Informationen auf der Website ablegen.

### Konfiguration und Erweiterung

Koordinaten, Zeitzone, Aktualisierungsintervalle und Transitous-Haltestellen-IDs in `config.js` ändern; der Seitentitel sollte zur Stationskonfiguration passen. Für neue Module dient `js/weather.js` als Vorlage: Abruf- und Darstellungsfunktionen bereitstellen, das Modul in der Liste in `js/app.js` registrieren und eine passende Karte zur Seite hinzufügen. Bei Veröffentlichungen die Referenzversionen geänderter Ressourcen, die Ressourcenliste in `sw.js` und die Cache-Version gemeinsam aktualisieren, damit alte Cache-Dateien nicht mit neuem Code vermischt werden.
