# Sunshine Continent Dashboard

无框架、无后端的家庭 Dashboard，支持天气、Vaterstetten / Trudering S-Bahn 与公交发车、Vaterstetten 换乘提醒、主题切换和 PWA。点击车站名称可切换要显示的 S-Bahn 站点（Vaterstetten / Trudering）或公交站点（Rose-Breitenbach-Pl. / Vaterstetten (S)）。换乘卡按 Transitous API 的到站和发车时间，只计算 S-Bahn 到站后接开往 Vaterstetten ü. Karwendelplatz 的 451 路，以及从家出发、乘开往 Vaterstetten 方向的 451 路后接往市区 S-Bahn；并标明 10 分钟以内、较紧或超过 10 分钟。估算不包含站内步行时间，也不保证赶上。默认以德国当地时间显示，发车和换乘数据每 60 秒、天气每 10 分钟更新；右上角可手动刷新。

从家出发的换乘会通过班次 ID 匹配 Rose-Breitenbach-Pl. 的公交到站时间与同一班车在 Vaterstetten 的到站时间，并显示 S-Bahn 发车和换乘间隔。如果没有公交到站时间则标注发车时间；不能匹配的班次不会当作可从家出发的换乘。

语言和主题可在页面顶部手动选择，设置会保存在当前浏览器。语言默认跟随浏览器报告的系统语言：德语显示德文，中文显示中文，其他语言显示英文；选择“跟随系统”时语言改变会自动更新。主题可一键选择自动、浅色或深色。天气背景按当前天气显示日光、雨或雪，尊重系统的“减少动态效果”设置。

出门提醒以 Open-Meteo 数据为依据：今日预计降雨或阵雨量大于 0 mm 时提醒带伞；当前气温低于 0°C 时提醒保暖，高于 28°C 时提醒防晒和补水；今日最高紫外线指数达到 6 时提醒防晒。这些是预测信息，不代表精确到出门时刻的天气。离线时会标记缓存；若缓存不是当天的数据，不显示今日天气提醒。

## 目录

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

## 本地运行与部署

在项目目录运行 `python -m http.server 8000`，然后访问 `http://localhost:8000`。不要直接双击 HTML：ES 模块和 Service Worker 需要 HTTP(S)。Vercel 导入项目时选择 **Other**，不设置构建命令，输出目录使用项目根目录，即可静态部署。HTTPS 或 localhost 是 PWA 安装和离线功能的必要条件。

首次联网访问后，Service Worker 缓存应用文件；天气和发车信息分别保存在浏览器本地。离线或请求失败时会标注缓存时间，已过时的发车不会被当成即将发车。字体和 Font Awesome 来自外部 CDN，不参与离线缓存，离线时使用系统字体和备用图标。浏览器清除站点数据后缓存也会消失。

## 数据与限制

- 天气由 [Open-Meteo](https://open-meteo.com/) 提供。
- 交通使用 [Transitous MOTIS API](https://transitous.org/api/)，默认站点 ID 在 `config.js` 中。接口聚合同站站台，显示未来最多 5 班；取消的班次不显示。换乘卡会筛选 451 路指定方向及 S-Bahn 方向，并根据 API 返回的到站时间与后续发车计算间隔。数据提供实时预测时会采用预测时间，否则使用时刻表；不能保证所有线路都有实时信息或换乘一定赶得上。线路及站点覆盖、服务可用性受第三方影响，请以车站公告为准。
- Transitous 是志愿者提供的服务，其[使用政策](https://transitous.org/api/)要求非商业、开源、公开源码和在网站上提供联系信息，并要求展示[数据来源](https://transitous.org/sources/)及 [OpenStreetMap 署名](https://www.openstreetmap.org/copyright)。本页已提供来源链接；正式使用或部署前，项目所有者须选择适当的开源许可证、公开源码，并在页面上添加自己的联系方式。浏览器请求使用 Referer 代替 User-Agent；请勿设置会禁用 Referer 的策略。
- 纯前端部署不提供访问控制。Vercel 免费静态站点默认公开；仅供家庭使用并不等于受到密码保护，请勿放置私人信息。

## 配置与扩展

在 `config.js` 修改坐标、时区、刷新间隔和 Transitous 站点 ID；页面标题也应与站点配置保持一致。新增模块可参考 `js/weather.js`，提供获取和渲染函数，并在 `js/app.js` 的模块列表注册、添加对应页面卡片。发布修改时，同步更新变更资源的引用版本、`sw.js` 中的资源清单及缓存版本，避免旧缓存与新代码混用。
