# AGENTS.md

本文件为在本仓库中工作的 AI 代理 / 开发者提供项目说明与约定。

## 项目概览

帝国时代 IV 文明图鉴：一个纯静态、零依赖、可离线使用的资料查询站点。

- 数据提取自本机游戏文件（`Attrib.sga`、`LocaleSimplifiedChinese.sga`、`UIArt.sga`），游戏版本 `17.1.12465`。
- 内容：25 个文明、4,420 条数据（兵种 1,109 / 建筑 727 / 科技 1,923 / 单位升级 312 / 技能 349），全部为简体中文。
- 技术栈：原生 HTML + CSS + JavaScript（ES5 风格，无构建步骤、无第三方库、无后端）。
- 兼容方式：直接双击 `index.html`（`file://`）即可运行，因此**不能**使用 `fetch`、ES Module、`import` 或需要本地服务器的加载方式。

## 目录结构

```
.
├── index.html              # 唯一页面入口（顶栏、侧栏、主内容区、弹窗挂载点）
├── css/
│   └── app.css             # 全部样式（暗色 + 金色主题、响应式布局）
├── js/
│   └── app.js              # 全部交互逻辑（路由、渲染、筛选、搜索、详情弹窗）
├── data/                   # 生成产物，勿手改
│   ├── manifest.js         # 文明列表、DLC 分组、文明总览、统计数据
│   ├── search-index.js     # 全局搜索索引（4,420 行）
│   └── civs/<slug>.js      # 每个文明的完整条目数据（25 个文件）
└── assets/                 # 生成产物，勿手改
    ├── icons/<kind>/*.png  # 条目图标（units / buildings / technologies / upgrades / abilities）
    └── civs/*.png          # 文明旗帜（<slug>.png）与纹章背景（tile_<slug>.png）
```

## 运行与自测

- 直接打开：双击 `index.html`，或浏览器访问 `file:///E:/Work/AOE4_Web/index.html`。
- 本地服务器（可选）：
  ```powershell
  cd E:\Work\AOE4_Web
  python -m http.server 8765 --bind 127.0.0.1
  # http://127.0.0.1:8765/
  ```
- 常用手工验证路径：
  - 首页：`#/`
  - 文明总览：`#/civ/english`
  - 兵种 / 建筑 / 科技 / 技能：`#/civ/english/units`、`#/civ/english/buildings`、`#/civ/chinese/technologies`、`#/civ/english/abilities`
  - 直接打开条目：`#/civ/english/units/man-at-arms-2`
- 修改 `js/app.js` 后先做语法检查：`node --check js\app.js`。

## 数据格式约定

所有数据通过 `<script>` 写入全局变量，不使用 JSON 请求：

- `window.AOE4_MANIFEST`
  - `gameVersion`、`generatedFrom`、`expansions: [{ id, name }]`、`totals`
  - `civs: [{ slug, abbr, name, enName, id, expansion, expansionName, classes, description, overview, flag, tile, stats }]`
  - `overview` 为 `{ title, list?: string[], description?: string }[]`
  - `stats` 含 `units / buildings / technologies / upgrades / abilities / unique`
- `window.AOE4_SEARCH`
  - 数组，每行：`[civSlug, kind, id, name, enName, unique(0|1), age, firstDisplayClass]`
- `window.AOE4_CIVS[slug]`
  - `{ slug, items: { units, buildings, technologies, upgrades, abilities } }`
  - 条目公共字段：`id`、`baseId`、`name`（中文）、`enName`、`age`（1–4）、`unique`、`description`、`displayClasses`、`cats`（分类，用于筛选）、`costs`、`producedBy`、`icon`（相对路径 `assets/icons/...`）
  - 类型特有字段：
    - 兵种：`hitpoints`、`weapons`、`armor`、`sight`、`movement`、`resistance`、`garrison`、`productionVariations`、`unlockedBy`、`recruits`
    - 建筑：`hitpoints`、`weapons`、`armor`、`sight`、`garrison`、`influences`
    - 科技 / 技能：`effects`、`active`、`auraRange`、`cooldown`、`activatedOn`、`generatedBy`、`toggleGroup`
    - 升级：`unlocks`（当前均为空字符串）
  - 关联引用有三种写法：裸 `baseId`（多见于 `producedBy`）、`kind/name`（如 `technologies/feudal-trade-wing-bazaar`）、`units/<name>`。

> `data/` 与 `assets/` 属于生成产物：如需更新游戏版本数据，应从游戏归档重新提取并整体替换，而不是手工编辑其中某个 JS 文件。替换后需保证：
> 1. `manifest.js` 中各文明 `stats` 与对应 `<slug>.js` 的实际条目数一致；
> 2. `search-index.js` 行数等于全部条目总数；
> 3. 每个条目的 `icon`、文明的 `flag` / `tile` 路径都存在；
> 4. 搜索跳转、详情弹窗、关联跳转仍可用。

## 代码结构（js/app.js）

单文件 IIFE，自上而下分为：

1. **基础配置**：`KIND_ORDER`、`KIND_META`、`TABS`、`AGE_INFO`、`RES_META` 以及中英映射表（`WEAPON_TYPE`、`ARMOR_TYPE`、`ACTIVE_TYPE`、`EFFECT_TYPE`、`PROP_NAMES`、`CLASS_MAP`、`CLASS_TOKEN`）。
2. **工具函数**：`esc()`、`fmtNum()`、`costChips()`、`iconHtml()`、`armorText()` 等。
3. **状态与数据加载**：`state`、`ensureCiv(slug)`（动态注入 `<script src="data/civs/<slug>.js">`）、`buildLookup()`、`resolveRef()`。
4. **路由**：`parseHash()`、`go()`、`openItemRoute()`；hash 形式 `#/civ/<slug>/<tab>/<itemId?>`，`tab ∈ overview|units|buildings|technologies|abilities`。
5. **视图渲染**：`renderHome()`、`renderCiv()`、`renderTab()`、`overviewHtml()`、`toolbarHtml()`、`filterEntries()`、`updateList()`、`itemCardHtml()`。
6. **详情弹窗**：`renderModal()`、`findItem()`、`hideModal()`、`closeModalRoute()`；关联链接通过 `data-kind` + `data-id` 跳转。
7. **全局搜索**：`doSearch()`、`renderSearchResults()`。
8. **全局事件与入口**：`render()`、`hashchange` 监听、键盘快捷键（`/` 聚焦搜索、`Esc` 关闭弹窗/搜索/侧栏）。

### 修改指引

- **新增条目类型或字段**：同步检查 `KIND_ORDER` / `KIND_META`、`tabConfig()`、`overviewHtml()`、`itemCardHtml()`、`renderModal()` 中的字段渲染；涉及搜索需同步 `search-index.js` 结构。
- **新增筛选分类**：修改 `tabConfig()` 的 `cats` 列表；分类值来自数据中的 `cats` 数组，工具栏只会展示当前文明实际存在的分类。
- **新增效果属性翻译**：在 `PROP_NAMES` 中补充；未命中的属性会原样显示英文 key。
- **调整主题/布局**：只改 `css/app.css` 顶部 `:root` 变量与对应组件样式；响应式断点目前为 `1080px`、`900px`、`620px`。

## 编码约定与约束

- 界面文案、提示、注释统一使用中文（数据中的 `enName` 等英文原名除外）。
- 所有动态文本拼接进 `innerHTML` 前必须经过 `esc()` 转义（包括属性值）。
- 保持零依赖、零构建：不要引入 npm 包、CDN 字体、外部图片或远程接口；图标必须使用本地相对路径。
- 保持 `file://` 直接打开可用：数据与脚本加载只用静态 `<script>` 标签；不要改为 `fetch` / `<script type="module">`。
- 事件绑定集中在容器上做事件委托（`data-*` 属性），避免给每张卡片单独绑定监听器。
- hash 路由与弹窗状态：打开/关闭弹窗只改 hash 末尾的 `<itemId>`，不要破坏当前筛选状态；切换文明或标签时才重置筛选并滚动到顶部。
- 不提交临时文件、日志、截图或本地工具缓存（见 `.gitignore`）。

## 数据来源说明

- 游戏归档：`Age of Empires IV/cardinal/archives/` 下的 `Attrib.sga`（RGD 数据）、`LocaleSimplifiedChinese.sga`（简体中文文本）、`UIArt.sga`（图标、文明旗帜与纹章背景）。
- 解析流程：解包 SGA → RGD 解码为 JSON → 结合简体中文语言包生成标准化数据与本地资源。
- 文本与数值以游戏当前版本为准；若游戏更新，需要重新提取并替换 `data/`、`assets/` 后回归验证。
