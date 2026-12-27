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
  - 可选字段 `go`（游戏内顺序，用于组内排序）：
    - 兵种：来自主生产建筑原始 `spawn_items` 的 `ui_position`（`row * 1000 + col`）；同一 `baseId` 的多个时代版本共用其最小 `go`。
    - 科技 / 单位升级：来自主研究建筑原始 `upgrade_ext.standard_upgrades` 的列表序号（从 0 开始）。
    - 建筑：来自村民 `squad_engineer_ext.construction_groups` 建造菜单的顺序（`时代 * 10000 + row * 100 + col`）。
    - 少量无有效建筑来源或原始数据缺失的条目没有 `go`，排序时排在最后并保持原有顺序。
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
5. **视图渲染**：`renderHome()`、`renderCiv()`、`renderTab()`、`overviewHtml()`、`toolbarHtml()`、`filterGroups()`、`updateList()`、`unitGroupCardHtml()`、`itemCardHtml()`。
   - 组内条目按 `go`（游戏内顺序）升序排列，缺失 `go` 的排在后面并保持原顺序（`filterGroups()` 末尾统一排序）。
   - 列表按分组展示（`cat-group`）：**兵种与科技（含单位升级）按来源建筑分组**（`primaryProducedBuildingForGroup()`：兵种取生产建筑、科技取研究建筑，如 兵营/靶场/马厩/码头/攻城武器厂/铁匠铺/大学/地标等；一个条目有多个来源建筑时按 `productionBuildingScore()` 优先普通生产建筑，其次经济/宗教/科技建筑，再次防御建筑，最后地标，同分取出现次数多者；`producedBy` 为空或无法匹配当前文明建筑时归入“其他来源”）。分组顺序由 `buildingGroupRank()` 决定：城镇中心 → 经济建筑（磨坊/伐木场/采矿场/其他经济/市场）→ 军事建筑（兵营/靶场/马厩/攻城武器厂/其他军事，含军事地标）→ 科技建筑（铁匠铺/大学/其他科技）→ 码头 → 宗教建筑 → 防御建筑（哨站/城堡）→ 其他地标 → 其他来源；兵种页的“市场”排在宗教建筑之后；同档按非地标优先、建筑时代、名称排序。分组标题显示建筑图标。建筑按 地标/奇观/军事/防御/经济/科技/宗教/其他 分组，技能按 主动/切换/常驻/未标注 分组。
   - 兵种按 `baseId` 聚合为一张卡片（`buildGroups()`），卡片展示派生基础名、全部可用时代徽标、代表版本（默认最低时代，筛选时代时取匹配版本）的成本/属性/描述；`deriveBaseName()` / `deriveBaseEnName()` 去掉“精锐/老练/…”与 “Elite/Veteran/…” 前缀得到基础名。
   - 总览“独特内容”中的兵种同样按 `baseId` 聚合。
6. **详情弹窗**：`renderModal()`、`findItem()`、`getUnitVariants()`、`hideModal()`、`closeModalRoute()`；关联链接通过 `data-kind` + `data-id` 跳转。兵种弹窗顶部渲染“时代版本”切换条（`variant-tabs`），切换时用 `history.replaceState` 更新 hash 末尾的 `<itemId>` 并原地重绘弹窗（失败时回退为修改 `location.hash`）。
7. **全局搜索**：`doSearch()`、`renderSearchResults()`。
8. **全局事件与入口**：`render()`、`hashchange` 监听、键盘快捷键（`/` 聚焦搜索、`Esc` 关闭弹窗/搜索/侧栏）。

### 修改指引

- **新增条目类型或字段**：同步检查 `KIND_ORDER` / `KIND_META`、`tabConfig()`、`overviewHtml()`、`updateList()` / `unitGroupCardHtml()` / `itemCardHtml()`、`renderModal()` 中的字段渲染；涉及搜索需同步 `search-index.js` 结构。
- **新增筛选分类**：修改 `tabConfig()` 的 `cats`（筛选按钮）与 `groupCats`（建筑/技能分组顺序）；分类值来自数据中的 `cats` 数组，工具栏只会展示当前文明实际存在的分类；兵种与科技的分组由 `producedBy` 解析建筑决定，若要调整主来源建筑优先级，修改 `productionBuildingScore()`；兵种与科技的 `cats` 仍用于工具栏“分类”筛选。
- **新增效果属性翻译**：在 `PROP_NAMES` 中补充；未命中的属性会原样显示英文 key。
- **调整主题/布局**：只改 `css/app.css` 顶部 `:root` 变量与对应组件样式；响应式断点目前为 `1080px`、`900px`、`620px`。

## 编码约定与约束

- 界面文案、提示、注释统一使用中文（数据中的 `enName` 等英文原名除外）。
- 所有动态文本拼接进 `innerHTML` 前必须经过 `esc()` 转义（包括属性值）。
- 保持零依赖、零构建：不要引入 npm 包、CDN 字体、外部图片或远程接口；图标必须使用本地相对路径。
- 保持 `file://` 直接打开可用：数据与脚本加载只用静态 `<script>` 标签；不要改为 `fetch` / `<script type="module">`；`history.replaceState` 需保留 `try/catch` 回退。
- 事件绑定集中在容器上做事件委托（`data-*` 属性），避免给每张卡片单独绑定监听器。
- hash 路由与弹窗状态：打开/关闭弹窗只改 hash 末尾的 `<itemId>`，不要破坏当前筛选状态；切换文明或标签时才重置筛选并滚动到顶部。
- 列表筛选与分组：筛选在分组内部按“变体”判定（兵种需至少有一个时代版本满足所有筛选条件）；兵种/科技始终按来源建筑分节，分类筛选只减少各建筑节内的卡片；建筑与技能在无分类筛选时按主分类/激活类型分节，有分类筛选时只展示该分类一节。
- 不提交临时文件、日志、截图或本地工具缓存（见 `.gitignore`）。

## 数据来源说明

- 游戏归档：`Age of Empires IV/cardinal/archives/` 下的 `Attrib.sga`（RGD 数据）、`LocaleSimplifiedChinese.sga`（简体中文文本）、`UIArt.sga`（图标、文明旗帜与纹章背景）。
- 解析流程：解包 SGA → RGD 解码为 JSON → 结合简体中文语言包生成标准化数据与本地资源。
- 文本与数值以游戏当前版本为准；若游戏更新，需要重新提取并替换 `data/`、`assets/` 后回归验证。
