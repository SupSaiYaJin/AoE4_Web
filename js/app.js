(function () {
  "use strict";

  var M = window.AOE4_MANIFEST;
  var SEARCH = window.AOE4_SEARCH || [];
  var mainEl = document.getElementById("main");
  var modalRoot = document.getElementById("modalRoot");

  if (!M) {
    mainEl.innerHTML = '<div class="empty-state"><b>数据加载失败</b>未找到 manifest.js，请确认 data 目录完整。</div>';
    return;
  }

  /* ================= 基础配置 ================= */
  var KIND_ORDER = ["units", "buildings", "technologies", "upgrades", "abilities"];
  var KIND_META = {
    units: { label: "兵种", glyph: "兵" },
    buildings: { label: "建筑", glyph: "建" },
    technologies: { label: "科技", glyph: "科" },
    upgrades: { label: "单位升级", glyph: "升" },
    abilities: { label: "技能", glyph: "技" }
  };
  var TABS = [
    { id: "overview", label: "总览" },
    { id: "units", label: "兵种" },
    { id: "buildings", label: "建筑" },
    { id: "technologies", label: "科技" },
    { id: "abilities", label: "技能" }
  ];
  var AGE_INFO = {
    1: { roman: "Ⅰ", name: "黑暗时代", short: "黑暗" },
    2: { roman: "Ⅱ", name: "封建时代", short: "封建" },
    3: { roman: "Ⅲ", name: "城堡时代", short: "城堡" },
    4: { roman: "Ⅳ", name: "帝王时代", short: "帝王" }
  };
  var WEAPON_TYPE = { melee: "近战", ranged: "远程", siege: "攻城", fire: "火焰" };
  var ARMOR_TYPE = { melee: "近战护甲", ranged: "远程护甲", fire: "火焰护甲", siege: "攻城护甲" };
  var ARMOR_SHORT = { melee: "近战", ranged: "远程", fire: "火焰", siege: "攻城" };
  var RESIST_TYPE = { melee: "近战抗性", ranged: "远程抗性", fire: "火焰抗性", siege: "攻城抗性" };
  var ACTIVE_TYPE = { always: "常驻效果", manual: "主动技能", toggle: "切换技能" };
  var EFFECT_TYPE = { passive: "被动", influence: "影响力", bonus: "加成", ability: "技能" };
  var RES_META = {
    food: { label: "食物", cls: "food" },
    wood: { label: "木材", cls: "wood" },
    gold: { label: "黄金", cls: "gold" },
    stone: { label: "石料", cls: "stone" },
    oliveoil: { label: "橄榄油", cls: "oliveoil" },
    silver: { label: "银", cls: "silver" },
    vizier: { label: "维齐尔点数", cls: "vizier" },
    muster_charge: { label: "集结点数", cls: "muster_charge" },
    popcap: { label: "人口", cls: "popcap" },
    time: { label: "时间", cls: "time" }
  };
  var COST_ORDER = ["food", "wood", "gold", "stone", "oliveoil", "silver", "vizier", "muster_charge", "popcap", "time"];
  var TIME_LABEL = { units: "训练时间", buildings: "建造时间", technologies: "研究时间", upgrades: "研究时间", abilities: "施放时间" };

  var PROP_NAMES = {
    rangedAttack: "远程攻击", meleeAttack: "近战攻击", siegeAttack: "攻城攻击", fireAttack: "火焰攻击",
    hitpoints: "生命值", rangedArmor: "远程护甲", meleeArmor: "近战护甲", fireArmor: "火焰护甲",
    moveSpeed: "移动速度", attackSpeed: "攻击速度", maxRange: "最大射程", minRange: "最小射程", weaponRange: "武器射程",
    lineOfSight: "视野范围", areaOfEffect: "作用范围", burst: "连发数",
    foodGatherRate: "食物采集速度", woodGatherRate: "木材采集速度", goldGatherRate: "黄金采集速度", stoneGatherRate: "石料采集速度",
    berryGatherRate: "浆果采集速度", farmGatherRate: "农田采集速度", huntGatherRate: "狩猎采集速度",
    carryCapacity: "携带容量", huntCarryCapacity: "狩猎携带容量",
    buildTime: "建造时间", buildSpeed: "建造速度", healingRate: "治疗速度", productionSpeed: "生产速度",
    repairRate: "修理速度", rangedResistance: "远程抗性", foodCost: "食物成本", goldCost: "黄金成本", woodCost: "木材成本",
    goldGeneration: "黄金产出", unknown: "特殊效果"
  };

  var CLASS_MAP = {
    "naval unit": "海军单位", "cavalry": "骑兵", "infantry": "步兵", "building": "建筑", "siege": "攻城单位",
    "ranged": "远程单位", "war elephant": "战象", "archer ship": "步弓手船", "worker": "工人", "religious": "宗教",
    "camel": "骆驼", "worker elephant": "工作大象", "naval_military": "海军军事单位", "light melee infantry": "轻型近战步兵",
    "light gunpowder": "轻型火药单位", "ranged cavalry": "远程骑兵", "melee": "近战", "heavy": "重型", "melee infantry": "近战步兵",
    "springald ship": "扭力弩炮船", "warship": "战船", "gunpowder": "火药", "incendiary ship": "燃烧船", "wall": "城墙",
    "scout": "侦察兵", "naval fireship": "海军燃烧船", "landmark": "地标", "wonder": "世界奇观", "ship incendiary": "燃烧船",
    "ship springald": "扭力弩炮船", "massive": "巨型", "melee cavalry": "近战骑兵", "transport": "运输船",
    "cavalry melee": "近战骑兵", "cavalry ranged": "远程骑兵", "animal huntable": "可狩猎动物", "infantry light": "轻型步兵",
    "infantry melee": "近战步兵", "ship": "船只", "technology": "科技", "huntable": "可狩猎动物", "animal": "动物",
    "infantry ranged": "远程步兵", "monk": "僧侣", "villager": "村民", "light": "轻型", "naval": "海军", "unit": "单位",
    "elephant": "大象", "war": "战争", "archer": "步弓手", "springald": "扭力弩炮", "incendiary": "燃烧", "fireship": "燃烧船"
  };
  var CLASS_TOKEN = {
    light: "轻型", heavy: "重型", melee: "近战", ranged: "远程", infantry: "步兵", cavalry: "骑兵",
    siege: "攻城单位", gunpowder: "火药", worker: "工人", religious: "宗教", camel: "骆驼", naval: "海军",
    unit: "单位", building: "建筑", ship: "船只", warship: "战船", transport: "运输船", scout: "侦察兵",
    wall: "城墙", landmark: "地标", wonder: "奇观", technology: "科技", massive: "巨型", huntable: "可狩猎动物",
    animal: "动物", elephant: "大象", archer: "步弓手", springald: "扭力弩炮", incendiary: "燃烧", fireship: "燃烧船",
    monk: "僧侣", villager: "村民"
  };

  var CIV_BY_SLUG = {};
  M.civs.forEach(function (c) { CIV_BY_SLUG[c.slug] = c; });

  /* ================= 工具函数 ================= */
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function fmtNum(n) {
    if (n == null || n === "") return "—";
    if (typeof n !== "number") return String(n);
    var r = Math.round(n * 100) / 100;
    return String(r);
  }
  function newFilter() {
    return { q: "", age: "all", cat: "all", uniq: false, kind: "all" };
  }
  function tabForKind(kind) {
    if (kind === "units") return "units";
    if (kind === "buildings") return "buildings";
    if (kind === "technologies" || kind === "upgrades") return "technologies";
    return "abilities";
  }
  function splitClasses(str) {
    return String(str || "").split(/[、,，/]/).map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function translateClass(str) {
    str = String(str || "").trim();
    if (!str) return "";
    if (CLASS_MAP[str]) return CLASS_MAP[str];
    return str.split(/\s+/).map(function (t) { return CLASS_TOKEN[t] || CLASS_MAP[t] || t; }).join("");
  }
  function ageBadge(age, withName) {
    var a = AGE_INFO[age];
    if (!a) return age ? '<span class="badge">时代 ' + esc(age) + "</span>" : "";
    return '<span class="badge age age-' + age + '" title="' + a.name + '">' + (withName ? a.roman + " " + a.name : a.roman) + "</span>";
  }
  function ageMini(age) {
    var a = AGE_INFO[age];
    return a ? a.roman : esc(age || "");
  }
  function armorText(armor) {
    if (!armor || !armor.length) return "—";
    return armor.map(function (a) { return (ARMOR_SHORT[a.type] || a.type) + " " + fmtNum(a.value); }).join(" / ");
  }
  function costChips(costs) {
    if (!costs) return "";
    var out = "";
    COST_ORDER.forEach(function (k) {
      var v = costs[k];
      if (!v) return;
      var meta = RES_META[k] || { label: k, cls: "" };
      if (k === "time") {
        out += '<span class="cost time" title="时间（秒）"><i></i>' + fmtNum(v) + "s</span>";
      } else {
        out += '<span class="cost ' + meta.cls + '" title="' + esc(meta.label) + '"><i></i>' + fmtNum(v) + "</span>";
      }
    });
    return out;
  }
  function costList(costs, kind) {
    if (!costs) return "";
    var out = "";
    COST_ORDER.forEach(function (k) {
      var v = costs[k];
      if (!v) return;
      var meta = RES_META[k] || { label: k, cls: "" };
      var label = k === "time" ? (TIME_LABEL[kind] || "时间") : meta.label;
      var val = k === "time" ? fmtNum(v) + " 秒" : fmtNum(v);
      out += '<span class="cost ' + meta.cls + '" title="' + esc(label) + '"><i></i>' + esc(label) + " " + val + "</span>";
    });
    return out;
  }
  function iconHtml(item, kind, extraCls) {
    var glyph = KIND_META[kind] ? KIND_META[kind].glyph : "?";
    var img = item.icon
      ? '<img src="' + esc(item.icon) + '" alt="" loading="lazy" onerror="this.remove()">'
      : "";
    return '<span class="item-icon ' + (extraCls || "") + '"><span class="icon-fallback">' + glyph + "</span>" + img + "</span>";
  }
  function smallIconHtml(item, kind) {
    var glyph = KIND_META[kind] ? KIND_META[kind].glyph : "?";
    var img = item.icon ? '<img src="' + esc(item.icon) + '" alt="" loading="lazy" onerror="this.remove()">' : "";
    return '<span class="uc-icon"><span class="icon-fallback">' + glyph + "</span>" + img + "</span>";
  }

  /* ================= 状态 ================= */
  var state = {
    route: { view: "home" },
    homeExp: "all",
    filter: newFilter(),
    lastContentKey: null,
    renderToken: 0,
    currentCivData: null,
    lookup: null
  };

  var loadPromises = {};
  function ensureCiv(slug) {
    if (window.AOE4_CIVS && window.AOE4_CIVS[slug]) return Promise.resolve(window.AOE4_CIVS[slug]);
    if (loadPromises[slug]) return loadPromises[slug];
    loadPromises[slug] = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "data/civs/" + slug + ".js";
      s.onload = function () {
        if (window.AOE4_CIVS && window.AOE4_CIVS[slug]) resolve(window.AOE4_CIVS[slug]);
        else reject(new Error("civ data missing after load"));
      };
      s.onerror = function () { reject(new Error("failed to load " + slug)); };
      document.head.appendChild(s);
    });
    return loadPromises[slug];
  }

  function buildLookup(data) {
    var byBase = new Map();
    var byId = new Map();
    KIND_ORDER.forEach(function (kind) {
      (data.items[kind] || []).forEach(function (it) {
        if (!byBase.has(it.baseId)) byBase.set(it.baseId, { kind: kind, item: it });
        if (!byId.has(it.id)) byId.set(it.id, { kind: kind, item: it });
      });
    });
    return { byBase: byBase, byId: byId };
  }

  function resolveRef(ref, data, lookup, preferKind) {
    if (!ref) return null;
    ref = String(ref).trim();
    var kind = null;
    var name = ref;
    var m = ref.match(/^(units|buildings|technologies|upgrades|abilities)\/(.+)$/);
    if (m) { kind = m[1]; name = m[2]; }
    if (kind) {
      var arr = data.items[kind] || [];
      var hit = arr.find(function (x) { return x.baseId === name; }) || arr.find(function (x) { return x.id === name; });
      if (hit) return { kind: kind, item: hit };
    }
    if (preferKind && data.items[preferKind]) {
      var hit2 = (data.items[preferKind] || []).find(function (x) { return x.baseId === name; }) || (data.items[preferKind] || []).find(function (x) { return x.id === name; });
      if (hit2) return { kind: preferKind, item: hit2 };
    }
    var r = lookup.byBase.get(name) || lookup.byId.get(name);
    if (r) {
      if (!kind || r.kind === kind) return r;
      // 类型不匹配时，在指定类型兜底
      var arr2 = data.items[kind] || [];
      var hit3 = arr2.find(function (x) { return x.baseId === name || x.id === name; });
      return hit3 ? { kind: kind, item: hit3 } : r;
    }
    return null;
  }

  /* ================= 路由 ================= */
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, "");
    var parts = h.split("/").filter(Boolean).map(function (p) { try { return decodeURIComponent(p); } catch (e) { return p; } });
    if (parts[0] === "civ" && parts[1] && CIV_BY_SLUG[parts[1]]) {
      var tab = parts[2] && TABS.some(function (t) { return t.id === parts[2]; }) ? parts[2] : "overview";
      return { view: "civ", slug: parts[1], tab: tab, itemId: parts[3] || null };
    }
    return { view: "home" };
  }
  function go(hash) {
    if (location.hash === hash) { render(); } else { location.hash = hash; }
  }
  function openItemRoute(slug, tabId, id) {
    location.hash = "#/civ/" + slug + "/" + tabId + "/" + encodeURIComponent(id);
  }

  /* ================= 侧栏 ================= */
  function buildSidebar() {
    var nav = document.getElementById("civNav");
    var html = "";
    M.expansions.forEach(function (exp) {
      var list = M.civs.filter(function (c) { return c.expansion === exp.id; });
      if (!list.length) return;
      html += '<div class="nav-group"><div class="nav-group-title">' + esc(exp.name) + "<span>" + list.length + "</span></div>";
      list.forEach(function (c) {
        var flag = c.flag
          ? '<img class="nav-flag" src="' + esc(c.flag) + '" alt="" loading="lazy">'
          : '<span class="nav-flag placeholder">' + esc(String(c.name).slice(0, 1)) + "</span>";
        html += '<button class="nav-item" data-slug="' + esc(c.slug) + '" title="' + esc(c.enName) + '">' + flag + '<span class="nav-name">' + esc(c.name) + "</span></button>";
      });
      html += "</div>";
    });
    nav.innerHTML = html;
    document.getElementById("civCountLabel").textContent = M.civs.length + " 个文明";
    nav.addEventListener("click", function (e) {
      var btn = e.target.closest(".nav-item");
      if (!btn) return;
      closeSidebar();
      go("#/civ/" + btn.dataset.slug);
    });
  }
  function updateSidebarActive(slug) {
    document.querySelectorAll(".nav-item").forEach(function (b) {
      b.classList.toggle("active", b.dataset.slug === slug);
    });
  }
  function closeSidebar() { document.body.classList.remove("sidebar-open"); }

  /* ================= 首页 ================= */
  function renderHome() {
    state.route = { view: "home" };
    updateSidebarActive(null);
    hideModal();

    var exps = M.expansions.filter(function (e) { return M.civs.some(function (c) { return c.expansion === e.id; }); });
    if (state.homeExp !== "all" && !exps.some(function (e) { return e.id === state.homeExp; })) state.homeExp = "all";
    var t = M.totals;

    var html = "" +
      '<section class="home-hero"><div class="home-hero-inner">' +
      '<div class="home-kicker">AGE OF EMPIRES IV · CODEX</div>' +
      "<h1>帝国时代 IV 文明图鉴</h1>" +
      '<p class="lead">从本机游戏文件中提取的全部文明资料：' + M.civs.length + ' 个文明，涵盖兵种、建筑、科技、单位升级与技能。' +
      "支持按时代、分类筛选，查看完整属性、武器数据、成本与关联关系。</p>" +
      '<div class="hero-stats">' +
      '<div class="hero-stat"><b>' + t.civs + "</b><span>文明</span></div>" +
      '<div class="hero-stat"><b>' + t.units + "</b><span>兵种条目</span></div>" +
      '<div class="hero-stat"><b>' + t.buildings + "</b><span>建筑条目</span></div>" +
      '<div class="hero-stat"><b>' + (t.technologies + t.upgrades) + "</b><span>科技与升级</span></div>" +
      '<div class="hero-stat"><b>' + t.abilities + "</b><span>技能条目</span></div>" +
      "</div></div></section>" +
      '<section class="home-section">' +
      '<div class="home-section-head"><h2>选择文明</h2><div class="exp-chips" id="homeExpChips">' +
      '<button class="chip ' + (state.homeExp === "all" ? "active" : "") + '" data-exp="all">全部<span class="cnt">' + M.civs.length + "</span></button>" +
      exps.map(function (e) {
        var cnt = M.civs.filter(function (c) { return c.expansion === e.id; }).length;
        return '<button class="chip ' + (state.homeExp === e.id ? "active" : "") + '" data-exp="' + esc(e.id) + '">' + esc(e.name) + '<span class="cnt">' + cnt + "</span></button>";
      }).join("") +
      "</div></div>" +
      '<div class="civ-grid" id="civGrid">' +
      M.civs.filter(function (c) { return state.homeExp === "all" || c.expansion === state.homeExp; }).map(civCardHtml).join("") +
      "</div></section>";

    mainEl.innerHTML = html;
  }

  function civCardHtml(c) {
    var classes = splitClasses(c.classes).map(function (x) { return '<span class="civ-class-tag">' + esc(x) + "</span>"; }).join("");
    var tile = c.tile ? " style=\"--tile:url('" + esc(c.tile) + "')\"" : "";
    var flag = c.flag ? '<img class="civ-card-flag" src="' + esc(c.flag) + '" alt="' + esc(c.name) + '" loading="lazy">' : "";
    return '<button class="civ-card" data-slug="' + esc(c.slug) + '"' + tile + ">" +
      '<div class="civ-card-top">' + flag +
      '<div class="civ-card-name"><h3>' + esc(c.name) + "</h3><small>" + esc(c.enName) + "</small></div>" +
      '<span class="civ-card-exp">' + esc(c.expansionName) + "</span></div>" +
      '<div class="civ-card-classes">' + classes + "</div>" +
      '<p class="civ-card-desc">' + esc(c.description) + "</p>" +
      '<div class="civ-card-stats"><span>兵种<b>' + c.stats.units + "</b></span><span>建筑<b>" + c.stats.buildings +
      "</b></span><span>科技<b>" + (c.stats.technologies + c.stats.upgrades) + '</b></span><span class="uniq">独特<b>' + c.stats.unique + "</b></span></div>" +
      "</button>";
  }

  /* ================= 文明页面 ================= */
  function renderCiv(route, civ, data) {
    state.route = route;
    state.currentCivData = data;
    state.lookup = buildLookup(data);
    updateSidebarActive(route.slug);

    var tileStyle = civ.tile ? " style=\"--tile:url('" + esc(civ.tile) + "')\"" : "";
    var flag = civ.flag ? '<img class="civ-flag" src="' + esc(civ.flag) + '" alt="' + esc(civ.name) + '">' : "";
    var classes = splitClasses(civ.classes).map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("");
    var tabCounts = {
      units: civ.stats.units,
      buildings: civ.stats.buildings,
      technologies: civ.stats.technologies + civ.stats.upgrades,
      abilities: civ.stats.abilities
    };

    var html = "" +
      '<section class="civ-header">' +
      '<div class="civ-header-bg"' + tileStyle + "></div>" +
      '<div class="civ-header-inner">' + flag +
      '<div class="civ-head-text">' +
      '<div class="civ-eyebrow"><span class="exp-badge">' + esc(civ.expansionName) + '</span><span class="civ-en">' + esc(civ.enName) + "</span></div>" +
      "<h1>" + esc(civ.name) + "</h1>" +
      '<div class="civ-classes">' + classes + "</div>" +
      '<p class="civ-desc">' + esc(civ.description) + "</p>" +
      "</div></div>" +
      '<div class="civ-quickstats">' +
      '<span class="qs">兵种 <b>' + civ.stats.units + "</b></span>" +
      '<span class="qs">建筑 <b>' + civ.stats.buildings + "</b></span>" +
      '<span class="qs">科技 <b>' + civ.stats.technologies + "</b></span>" +
      '<span class="qs">单位升级 <b>' + civ.stats.upgrades + "</b></span>" +
      '<span class="qs">技能 <b>' + civ.stats.abilities + "</b></span>" +
      '<span class="qs gold">独特内容 <b>' + civ.stats.unique + "</b></span>" +
      "</div></section>" +
      '<nav class="tabs">' +
      TABS.map(function (t) {
        var cnt = tabCounts[t.id];
        return '<button class="tab-btn ' + (route.tab === t.id ? "active" : "") + '" data-tab="' + t.id + '">' +
          esc(t.label) + (cnt != null ? '<span class="tab-count">' + cnt + "</span>" : "") + "</button>";
      }).join("") +
      "</nav>" +
      '<div class="tab-content" id="tabContent"></div>';

    mainEl.innerHTML = html;
    renderTab(civ, data, route.tab);
  }

  function renderTab(civ, data, tabId) {
    var el = document.getElementById("tabContent");
    if (!el) return;
    if (tabId === "overview") {
      el.innerHTML = overviewHtml(civ, data);
      el.onclick = function (e) {
        var chip = e.target.closest(".unique-chip");
        if (chip) openItemRoute(civ.slug, tabForKind(chip.dataset.kind), chip.dataset.id);
      };
      el.oninput = null;
      return;
    }
    el.innerHTML = toolbarHtml(civ, data, tabId) +
      '<div class="result-summary" id="resultSummary"></div>' +
      '<div class="item-grid" id="itemGrid"></div>';
    bindToolbar(el, civ, data, tabId);
    updateList(civ, data, tabId);
  }

  function overviewHtml(civ, data) {
    var html = '<div class="overview-wrap">';

    if (civ.overview && civ.overview.length) {
      html += '<section><h2 class="section-title">文明特色<small>' + civ.overview.length + " 项</small></h2><div class=\"ov-grid\">";
      civ.overview.forEach(function (o) {
        html += '<div class="ov-card"><h3>' + esc(o.title) + "</h3>";
        if (o.list && o.list.length) {
          html += "<ul>" + o.list.map(function (li) { return "<li>" + esc(li) + "</li>"; }).join("") + "</ul>";
        } else if (o.description) {
          html += "<p>" + esc(o.description) + "</p>";
        }
        html += "</div>";
      });
      html += "</div></section>";
    }

    var uniqueHtml = "";
    KIND_ORDER.forEach(function (kind) {
      var arr = (data.items[kind] || []).filter(function (it) { return it.unique; });
      if (!arr.length) return;
      uniqueHtml += '<div class="unique-group"><div class="unique-group-head"><h4>' + KIND_META[kind].label + "</h4><span>" + arr.length + " 项独特内容</span></div><div class=\"unique-list\">";
      arr.forEach(function (it) {
        uniqueHtml += '<button class="unique-chip" data-kind="' + kind + '" data-id="' + esc(it.id) + '" title="' + esc(it.name) + '">' +
          smallIconHtml(it, kind) + '<span class="uc-name">' + esc(it.name) + "</span>" +
          (it.age ? '<span class="age-mini">' + ageMini(it.age) + "</span>" : "") + "</button>";
      });
      uniqueHtml += "</div></div>";
    });
    if (uniqueHtml) {
      html += '<section><h2 class="section-title">独特内容<small>仅该文明独有的单位、建筑、科技与技能</small></h2>' + uniqueHtml + "</section>";
    }

    // 数据统计表
    var rows = KIND_ORDER.map(function (kind) {
      var arr = data.items[kind] || [];
      var byAge = { 1: 0, 2: 0, 3: 0, 4: 0, other: 0 };
      var uniq = 0;
      arr.forEach(function (it) {
        if (it.unique) uniq++;
        if (byAge[it.age] != null) byAge[it.age]++; else byAge.other++;
      });
      return "<tr><td><b>" + KIND_META[kind].label + "</b></td><td>" + byAge[1] + "</td><td>" + byAge[2] + "</td><td>" + byAge[3] +
        "</td><td>" + byAge[4] + "</td><td>" + (byAge.other || "—") + "</td><td><b>" + arr.length + "</b></td><td>" + uniq + "</td></tr>";
    }).join("");
    html += '<section><h2 class="section-title">数据统计<small>按时代与类型汇总</small></h2><div class="table-wrap"><table class="data-table">' +
      '<thead><tr><th>类型</th><th>Ⅰ 黑暗</th><th>Ⅱ 封建</th><th>Ⅲ 城堡</th><th>Ⅳ 帝王</th><th>其他</th><th>合计</th><th>独特</th></tr></thead><tbody>' +
      rows + "</tbody></table></div></section>";

    html += "</div>";
    return html;
  }

  /* ================= 筛选与列表 ================= */
  function tabConfig(tabId) {
    if (tabId === "units") {
      return { kinds: ["units"], cats: ["步兵", "骑兵", "攻城", "海军", "工人", "宗教", "其他"] };
    }
    if (tabId === "buildings") {
      return { kinds: ["buildings"], cats: ["地标/奇观", "军事", "防御", "经济", "科技", "宗教", "其他"] };
    }
    if (tabId === "technologies") {
      return { kinds: ["technologies", "upgrades"], cats: ["军事", "经济", "防御", "攻城", "海军", "宗教", "其他"] };
    }
    return { kinds: ["abilities"], cats: [] };
  }

  function allTabItems(data, cfg) {
    var arr = [];
    cfg.kinds.forEach(function (k) {
      (data.items[k] || []).forEach(function (it) { arr.push({ kind: k, it: it }); });
    });
    return arr;
  }

  function toolbarHtml(civ, data, tabId) {
    var cfg = tabConfig(tabId);
    var f = state.filter;
    var entries = allTabItems(data, cfg);
    var hasUnique = entries.some(function (x) { return x.it.unique; });
    var html = '<div class="toolbar">';

    if (tabId === "technologies") {
      html += '<div class="toolbar-row"><span class="toolbar-label">类型</span>' +
        [["all", "全部"], ["technologies", "科技"], ["upgrades", "单位升级"]].map(function (p) {
          return '<button class="chip ' + (f.kind === p[0] ? "active" : "") + '" data-filter="kind" data-value="' + p[0] + '">' + p[1] + "</button>";
        }).join("") + "</div>";
    }

    var searchPlaceholder = tabId === "units" ? "搜索兵种名称、描述、ID…"
      : tabId === "buildings" ? "搜索建筑名称、描述、ID…"
      : tabId === "technologies" ? "搜索科技 / 单位升级名称、描述…"
      : "搜索技能名称、描述、ID…";
    html += '<div class="toolbar-row"><input id="localSearch" class="tb-search" type="search" placeholder="' + searchPlaceholder + '" value="' + esc(f.q) + '" autocomplete="off">' +
      (hasUnique ? '<button class="toggle-btn ' + (f.uniq ? "active" : "") + '" data-filter="uniq"><span class="star">★</span>仅独特</button>' : "") +
      "</div>";

    if (tabId !== "abilities") {
      html += '<div class="toolbar-row"><span class="toolbar-label">时代</span>' +
        '<button class="chip ' + (f.age === "all" ? "active" : "") + '" data-filter="age" data-value="all">全部</button>' +
        [1, 2, 3, 4].map(function (n) {
          return '<button class="chip ' + (f.age === String(n) ? "active" : "") + '" data-filter="age" data-value="' + n + '" title="' + AGE_INFO[n].name + '">' +
            AGE_INFO[n].roman + " " + AGE_INFO[n].short + "</button>";
        }).join("") + "</div>";
    }

    if (tabId === "abilities") {
      var actives = {};
      entries.forEach(function (x) { actives[x.it.active || "none"] = (actives[x.it.active || "none"] || 0) + 1; });
      var opts = [["all", "全部"]];
      [["manual", "主动技能"], ["toggle", "切换技能"], ["always", "常驻效果"], ["none", "未标注"]].forEach(function (p) {
        if (p[0] === "all" || actives[p[0]]) opts.push(p);
      });
      html += '<div class="toolbar-row"><span class="toolbar-label">类型</span>' +
        opts.map(function (p) {
          return '<button class="chip ' + (f.cat === p[0] ? "active" : "") + '" data-filter="cat" data-value="' + p[0] + '">' + p[1] + "</button>";
        }).join("") + "</div>";
    } else {
      var present = cfg.cats.filter(function (c) {
        return entries.some(function (x) { return (x.it.cats || []).indexOf(c) !== -1; });
      });
      html += '<div class="toolbar-row"><span class="toolbar-label">分类</span>' +
        '<button class="chip ' + (f.cat === "all" ? "active" : "") + '" data-filter="cat" data-value="all">全部</button>' +
        present.map(function (c) {
          return '<button class="chip ' + (f.cat === c ? "active" : "") + '" data-filter="cat" data-value="' + esc(c) + '">' + esc(c) + "</button>";
        }).join("") + "</div>";
    }

    html += "</div>";
    return html;
  }

  function filterEntries(data, tabId) {
    var cfg = tabConfig(tabId);
    var f = state.filter;
    var entries = allTabItems(data, cfg);
    if (tabId === "technologies" && f.kind !== "all") {
      entries = entries.filter(function (x) { return x.kind === f.kind; });
    }
    if (f.age !== "all") {
      entries = entries.filter(function (x) { return String(x.it.age) === f.age; });
    }
    if (tabId === "abilities") {
      if (f.cat !== "all") entries = entries.filter(function (x) { return (x.it.active || "none") === f.cat; });
    } else if (f.cat !== "all") {
      entries = entries.filter(function (x) { return (x.it.cats || []).indexOf(f.cat) !== -1; });
    }
    if (f.uniq) entries = entries.filter(function (x) { return !!x.it.unique; });
    if (f.q && f.q.trim()) {
      var tokens = f.q.trim().toLowerCase().split(/\s+/);
      entries = entries.filter(function (x) {
        var it = x.it;
        var hay = [it.name, it.enName || "", it.id, it.baseId || "", (it.displayClasses || []).join(" "), it.description || ""].join(" ").toLowerCase();
        return tokens.every(function (t) { return hay.indexOf(t) !== -1; });
      });
    }
    return entries;
  }

  function updateList(civ, data, tabId) {
    var entries = filterEntries(data, tabId);
    var grid = document.getElementById("itemGrid");
    var summary = document.getElementById("resultSummary");
    if (!grid) return;
    if (summary) {
      var cfg = tabConfig(tabId);
      var total = allTabItems(data, cfg).length;
      summary.innerHTML = "<span>显示 <b>" + entries.length + "</b> / " + total + " 个条目</span><span>点击卡片查看完整数据</span>";
    }
    if (!entries.length) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><b>没有找到匹配的条目</b>试试调整筛选条件，或更换搜索关键词</div>';
      return;
    }
    grid.innerHTML = entries.map(function (x) { return itemCardHtml(x.kind, x.it); }).join("");
  }

  function itemCardHtml(kind, it) {
    var dcls = (it.displayClasses || []).join(" · ");
    var badges = ageBadge(it.age) + (it.unique ? '<span class="badge unique">独特</span>' : "") +
      (kind === "upgrades" ? '<span class="badge kind">单位升级</span>' : "");
    var costs = costChips(it.costs);
    var stats = "";
    var parts = [];
    if (kind === "units") {
      if (it.hitpoints != null) parts.push("生命值 <b>" + fmtNum(it.hitpoints) + "</b>");
      if (it.armor && it.armor.length) parts.push("护甲 <b>" + esc(armorText(it.armor)) + "</b>");
      if (it.movement && it.movement.speed != null) parts.push("移速 <b>" + fmtNum(it.movement.speed) + "</b>");
      if (it.sight && it.sight.base != null) parts.push("视野 <b>" + fmtNum(it.sight.base) + "</b>");
    } else if (kind === "buildings") {
      if (it.hitpoints != null) parts.push("生命值 <b>" + fmtNum(it.hitpoints) + "</b>");
      if (it.armor && it.armor.length) parts.push("护甲 <b>" + esc(armorText(it.armor)) + "</b>");
      if (it.sight && it.sight.base != null) parts.push("视野 <b>" + fmtNum(it.sight.base) + "</b>");
    } else if (kind === "abilities") {
      if (it.active) parts.push("<b>" + (ACTIVE_TYPE[it.active] || esc(it.active)) + "</b>");
      if (it.cooldown) parts.push("冷却 <b>" + fmtNum(it.cooldown) + "s</b>");
      if (it.auraRange) parts.push("范围 <b>" + fmtNum(it.auraRange) + "</b>");
    }
    if (parts.length) stats = '<div class="card-stats">' + parts.map(function (p) { return "<span>" + p + "</span>"; }).join("") + "</div>";

    var desc = it.description ? '<p class="card-desc">' + esc(it.description) + "</p>" : '<p class="card-desc">暂无描述</p>';
    return '<button class="item-card ' + (it.unique ? "is-unique" : "") + '" data-kind="' + kind + '" data-id="' + esc(it.id) + '">' +
      '<div class="card-top">' + iconHtml(it, kind) +
      '<div class="card-title"><span class="item-name">' + esc(it.name) + '</span><span class="item-en">' + esc(it.enName || "") + "</span>" +
      '<div class="badges">' + badges + "</div></div></div>" +
      (costs ? '<div class="cost-row">' + costs + "</div>" : "") +
      stats + desc +
      '<div class="card-foot"><span class="dcls">' + esc(dcls || KIND_META[kind].label) + '</span><span class="arrow">查看详情 →</span></div>' +
      "</button>";
  }

  function bindToolbar(el, civ, data, tabId) {
    el.onclick = function (e) {
      var chip = e.target.closest("[data-filter]");
      if (chip) {
        var key = chip.dataset.filter;
        var val = chip.dataset.value;
        if (key === "uniq") {
          state.filter.uniq = !state.filter.uniq;
          chip.classList.toggle("active", state.filter.uniq);
        } else {
          state.filter[key] = val;
          var row = chip.parentElement;
          row.querySelectorAll('[data-filter="' + key + '"]').forEach(function (c) {
            c.classList.toggle("active", c === chip);
          });
        }
        updateList(civ, data, tabId);
        return;
      }
      var card = e.target.closest(".item-card");
      if (card) openItemRoute(civ.slug, tabId, card.dataset.id);
    };
    el.oninput = function (e) {
      if (e.target && e.target.id === "localSearch") {
        state.filter.q = e.target.value;
        updateList(civ, data, tabId);
      }
    };
  }

  /* ================= 详情弹窗 ================= */
  function findItem(data, id, preferTab) {
    if (!data) return null;
    var order = KIND_ORDER.slice();
    if (preferTab === "technologies") order = ["technologies", "upgrades", "units", "buildings", "abilities"];
    if (preferTab === "units") order = ["units", "buildings", "technologies", "upgrades", "abilities"];
    if (preferTab === "buildings") order = ["buildings", "units", "technologies", "upgrades", "abilities"];
    if (preferTab === "abilities") order = ["abilities", "units", "buildings", "technologies", "upgrades"];
    for (var i = 0; i < order.length; i++) {
      var k = order[i];
      var arr = data.items[k] || [];
      for (var j = 0; j < arr.length; j++) {
        if (arr[j].id === id) return { kind: k, item: arr[j] };
        if (arr[j].baseId === id && (k === "units" || k === "buildings")) {
          // 仅当没有精确 id 匹配时再做 baseId 兜底（在下面统一处理）
        }
      }
    }
    // baseId 兜底
    for (var m = 0; m < order.length; m++) {
      var kk = order[m];
      var arr2 = data.items[kk] || [];
      for (var n = 0; n < arr2.length; n++) {
        if (arr2[n].baseId === id) return { kind: kk, item: arr2[n] };
      }
    }
    return null;
  }

  function hideModal() {
    modalRoot.classList.add("hidden");
    modalRoot.setAttribute("aria-hidden", "true");
    modalRoot.innerHTML = "";
    document.body.classList.remove("modal-open");
  }

  function closeModalRoute() {
    var r = parseHash();
    if (r.view === "civ" && r.itemId) {
      go("#/civ/" + r.slug + "/" + r.tab);
    } else {
      hideModal();
    }
  }

  function openModalForRoute(route, civ, data) {
    var found = findItem(data, route.itemId, route.tab);
    if (!found) { hideModal(); return; }
    state.lookup = buildLookup(data);
    renderModal(found.kind, found.item, civ, data);
  }

  function describeSelect(sel, lookup) {
    if (!sel) return "";
    var parts = [];
    if (sel.class && sel.class.length) {
      var cls = sel.class.map(function (group) {
        if (Array.isArray(group)) return group.map(translateClass).join("");
        return translateClass(group);
      }).filter(Boolean);
      if (cls.length) parts.push(cls.join(" / "));
    }
    if (sel.id && sel.id.length) {
      var ids = sel.id.map(function (id) {
        var r = lookup.byBase.get(id) || lookup.byId.get(id);
        return r ? r.item.name : String(id).replace(/-/g, " ");
      });
      parts.push(ids.join("、"));
    }
    return parts.join("；");
  }

  function effectValueText(effect, value) {
    if (effect === "multiply") return "×" + fmtNum(value);
    if (effect === "change") return (value > 0 ? "+" : "") + fmtNum(value);
    return fmtNum(value);
  }

  function creaturesList(it, kind, civ, data, lookup) {
    var blocks = [];
    var lk = lookup;

    function chipsFromRefs(refs, preferKind) {
      var out = "";
      (refs || []).forEach(function (ref) {
        var res = resolveRef(ref, data, lk, preferKind);
        if (res) {
          var img = res.item.icon ? '<img src="' + esc(res.item.icon) + '" alt="" loading="lazy" onerror="this.remove()">' : "";
          out += '<button class="rel-chip" data-kind="' + res.kind + '" data-id="' + esc(res.item.id) + '">' + img + "<span>" + esc(res.item.name) + "</span></button>";
        } else {
          out += '<span class="rel-chip plain">' + esc(String(ref).replace(/^[a-z]+\//, "").replace(/-/g, " ")) + "</span>";
        }
      });
      return out;
    }
    function block(label, chipsHtml) {
      if (!chipsHtml) return;
      blocks.push('<div class="relation-block"><div class="relation-label">' + label + '</div><div class="rel-chips">' + chipsHtml + "</div></div>");
    }

    if (it.producedBy && it.producedBy.length) {
      var prodLabel = kind === "units" ? "生产建筑" : kind === "buildings" ? "建造者" : (kind === "technologies" || kind === "upgrades") ? "研究建筑" : "关联来源";
      var prodChips = "";
      it.producedBy.forEach(function (ref) {
        var res = resolveRef(ref, data, lk, kind === "buildings" ? "units" : "buildings");
        if (res && res.item.baseId === ref) {
          // 优先 exact baseId 命中
        }
        if (!res) res = resolveRef(ref, data, lk);
        if (res) {
          var img = res.item.icon ? '<img src="' + esc(res.item.icon) + '" alt="" loading="lazy" onerror="this.remove()">' : "";
          prodChips += '<button class="rel-chip" data-kind="' + res.kind + '" data-id="' + esc(res.item.id) + '">' + img + "<span>" + esc(res.item.name) + "</span></button>";
        } else {
          prodChips += '<span class="rel-chip plain">' + esc(String(ref).replace(/-/g, " ")) + "</span>";
        }
      });
      block(prodLabel, prodChips);
    }
    if (it.unlockedBy && it.unlockedBy.length) block("解锁条件", chipsFromRefs(it.unlockedBy));
    if (it.activatedOn && it.activatedOn.length) block("激活于", chipsFromRefs(it.activatedOn));
    if (it.generatedBy && it.generatedBy.length) block("提供者", chipsFromRefs(it.generatedBy));
    if (it.recruits && it.recruits.length) {
      var rc = "";
      it.recruits.forEach(function (rec) {
        var res = resolveRef(rec.item, data, lk, "units");
        if (res) {
          var img = res.item.icon ? '<img src="' + esc(res.item.icon) + '" alt="" loading="lazy" onerror="this.remove()">' : "";
          rc += '<button class="rel-chip" data-kind="' + res.kind + '" data-id="' + esc(res.item.id) + '">' + img + "<span>" + esc(res.item.name) + '</span><span class="rel-x">×' + esc(rec.count) + "</span></button>";
        } else {
          rc += '<span class="rel-chip plain">' + esc(String(rec.item || "").replace(/^units\//, "")) + " ×" + esc(rec.count) + "</span>";
        }
      });
      block("可招募 / 包含单位", rc);
    }
    if (it.productionVariations && it.productionVariations.length) {
      var pvHtml = "";
      it.productionVariations.forEach(function (pv) {
        var res = resolveRef(pv.venue, data, lk, "buildings");
        var nameHtml = res
          ? '<button class="rel-chip" data-kind="' + res.kind + '" data-id="' + esc(res.item.id) + '"><span>' + esc(res.item.name) + "</span></button>"
          : '<span class="rel-chip plain">' + esc(String(pv.venue || "").replace(/-/g, " ")) + "</span>";
        pvHtml += nameHtml + (pv.costs ? '<span class="cost-row" style="display:inline-flex">' + costChips(pv.costs) + "</span>" : "");
      });
      block("特殊生产变体（场所与调整后成本）", pvHtml);
    }
    if (it.unlocks && (Array.isArray(it.unlocks) ? it.unlocks.length : String(it.unlocks).trim())) {
      if (Array.isArray(it.unlocks)) block("解锁内容", chipsFromRefs(it.unlocks));
      else blocks.push('<div class="relation-block"><div class="relation-label">解锁内容</div><div class="rel-chips"><span class="rel-chip plain">' + esc(it.unlocks) + "</span></div></div>");
    }
    return blocks.join("");
  }

  function renderModal(kind, it, civ, data) {
    var lookup = state.lookup || buildLookup(data);
    var scroll = document.querySelector(".modal-scroll");

    var headBadges = ageBadge(it.age, true) +
      (it.unique ? '<span class="badge unique">独特</span>' : "") +
      '<span class="badge kind">' + KIND_META[kind].label + "</span>" +
      (it.displayClasses || []).map(function (d) { return '<span class="badge">' + esc(d) + "</span>"; }).join("");

    var body = "";
    body += '<div class="modal-head">' + iconHtml(it, kind, "big") +
      '<div class="modal-head-info"><div class="badges">' + headBadges + "</div>" +
      "<h2>" + esc(it.name) + "</h2>" +
      '<div class="modal-en">' + esc(it.enName || "") + (it.baseId ? " · 基础 ID：" + esc(it.baseId) : "") + "</div></div></div>";

    if (it.description) body += '<p class="modal-desc">' + esc(it.description) + "</p>";

    var costsHtml = costList(it.costs, kind);
    if (costsHtml) {
      body += '<div class="modal-section"><h3 class="modal-section-title">' + (kind === "units" ? "训练成本" : kind === "buildings" ? "建造成本" : (kind === "technologies" || kind === "upgrades") ? "研究成本" : "成本") + '</h3><div class="cost-list">' + costsHtml + "</div></div>";
    }

    // 属性
    var stats = [];
    if (kind === "units" || kind === "buildings") {
      if (it.hitpoints != null) stats.push(["生命值", fmtNum(it.hitpoints), true]);
      stats.push([kind === "units" ? "护甲" : "护甲", it.armor && it.armor.length ? armorText(it.armor) : "无护甲", false]);
      if (kind === "units" && it.movement) {
        Object.keys(it.movement).forEach(function (mk) {
          var label = mk === "speed" ? "移动速度" : mk;
          stats.push([label, fmtNum(it.movement[mk]), mk === "speed"]);
        });
      }
      if (it.sight && it.sight.base != null) stats.push(["视野", fmtNum(it.sight.base), false]);
      if (it.resistance && it.resistance.length) {
        stats.push(["抗性", it.resistance.map(function (r) { return (RESIST_TYPE[r.type] || r.type) + " " + fmtNum(r.value); }).join(" / "), false]);
      }
      if (it.garrison && it.garrison.capacity != null) {
        var gc = (it.garrison.classes || []).map(translateClass).join("、");
        stats.push(["驻扎容量", fmtNum(it.garrison.capacity) + (gc ? "（" + gc + "）" : ""), false]);
      }
    }
    if (kind === "abilities") {
      if (it.active) stats.push(["类型", ACTIVE_TYPE[it.active] || it.active, true]);
      if (it.cooldown != null) stats.push(["冷却时间", fmtNum(it.cooldown) + " 秒", false]);
      if (it.auraRange != null) stats.push(["光环范围", fmtNum(it.auraRange), false]);
      if (it.toggleGroup) stats.push(["切换组", String(it.toggleGroup).replace(/_/g, " "), false]);
    }
    if (kind === "technologies" || kind === "upgrades") {
      if (it.age) stats.push(["所属时代", AGE_INFO[it.age] ? AGE_INFO[it.age].roman + " " + AGE_INFO[it.age].name : String(it.age), false]);
      if (it.active) stats.push(["类型", ACTIVE_TYPE[it.active] || it.active, false]);
      if (it.auraRange != null) stats.push(["光环范围", fmtNum(it.auraRange), false]);
    }
    if (stats.length) {
      body += '<div class="modal-section"><h3 class="modal-section-title">基础属性</h3><div class="stat-grid">' +
        stats.map(function (s) {
          return '<div class="stat-box' + (s[2] ? " gold" : "") + '"><span class="k">' + esc(s[0]) + '</span><span class="v">' + esc(s[1]) + "</span></div>";
        }).join("") + "</div></div>";
    }

    // 武器
    if (it.weapons && it.weapons.length) {
      body += '<div class="modal-section"><h3 class="modal-section-title">武器数据</h3><div class="table-wrap"><table class="data-table"><thead><tr>' +
        "<th>武器</th><th>类型</th><th>伤害</th><th>攻击间隔</th><th>射程</th><th>修正</th></tr></thead><tbody>" +
        it.weapons.map(function (w) {
          var mods = (w.modifiers || []).map(function (mod) {
            var prop = PROP_NAMES[mod.property] || mod.property;
            var val = effectValueText(mod.effect, mod.value);
            var tgt = describeSelect(mod.target, lookup);
            return '<span class="mod-line"><b>' + esc(prop) + "</b> " + esc(val) + (tgt ? ' <span class="dim">→ ' + esc(tgt) + "</span>" : "") + "</span>";
          }).join("");
          var spd = w.speed != null && w.speed > 0 ? fmtNum(w.speed) + " 秒/次<br><span class=\"dim\">" + (1 / w.speed).toFixed(2) + " 次/秒</span>" : "—";
          var rng = "—";
          if (w.range && w.range.max != null) {
            rng = w.range.min && w.range.min > 0 ? fmtNum(w.range.min) + " – " + fmtNum(w.range.max) : fmtNum(w.range.max);
          }
          return "<tr><td><b>" + esc(w.name) + '</b><br><span class="dim">' + esc(w.enName || "") + "</span></td><td>" + esc(WEAPON_TYPE[w.type] || w.type || "—") +
            "</td><td><b>" + fmtNum(w.damage) + "</b></td><td>" + spd + "</td><td>" + rng + "</td><td>" + (mods || '<span class="dim">—</span>') + "</td></tr>";
        }).join("") + "</tbody></table></div></div>";
    }

    // 效果
    if (it.effects && it.effects.length) {
      body += '<div class="modal-section"><h3 class="modal-section-title">效果与修正<small class="dim" style="font-family:var(--font-sans);letter-spacing:0;font-weight:400;margin-left:6px">' + it.effects.length + " 项</small></h3><div class=\"table-wrap\"><table class=\"data-table\"><thead><tr>" +
        "<th>属性</th><th>变化</th><th>作用对象</th><th>方式</th></tr></thead><tbody>" +
        it.effects.map(function (e) {
          if (!e) return "";
          var prop = PROP_NAMES[e.property] || e.property;
          var tgt = describeSelect(e.select, lookup);
          var typeLabel = e.type ? (EFFECT_TYPE[e.type] || e.type) : "";
          return "<tr><td><b>" + esc(prop) + "</b></td><td>" + esc(effectValueText(e.effect, e.value)) + "</td><td>" + esc(tgt || "通用") + "</td><td>" + esc(typeLabel || "—") + "</td></tr>";
        }).filter(Boolean).join("") + "</tbody></table></div></div>";
    }

    // 影响力
    if (it.influences && it.influences.length) {
      body += '<div class="modal-section"><h3 class="modal-section-title">影响力效果</h3><div class="influence-list">' +
        it.influences.map(function (t) { return '<div class="influence-item">' + esc(t) + "</div>"; }).join("") + "</div></div>";
    }

    // 关联
    var rel = creaturesList(it, kind, civ, data, lookup);
    if (rel) {
      body += '<div class="modal-section"><h3 class="modal-section-title">关联信息</h3>' + rel + "</div>";
    }

    // 技术数据
    body += '<details class="raw-box"><summary>技术数据 / 原始 JSON</summary>' +
      '<div class="raw-meta">' +
      "<span>内部 ID：<code>" + esc(it.id) + "</code></span>" +
      "<span>基础 ID：<code>" + esc(it.baseId || "—") + "</code></span>" +
      "<span>pbgid：<code>" + esc(it.pbgid != null ? it.pbgid : "—") + "</code></span>" +
      "<span>attribName：<code>" + esc(it.attribName || "—") + "</code></span>" +
      "</div><pre class=\"raw-json\">" + esc(JSON.stringify(it, null, 1)) + "</pre></details>";

    modalRoot.innerHTML = '<div class="modal-backdrop" data-close="1"></div>' +
      '<div class="modal-panel" role="dialog" aria-modal="true" aria-label="' + esc(it.name) + '">' +
      '<button class="modal-close" data-close="1" aria-label="关闭">×</button>' +
      '<div class="modal-scroll">' + body + "</div></div>";
    modalRoot.classList.remove("hidden");
    modalRoot.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    modalRoot.onclick = function (e) {
      if (e.target.closest("[data-close]")) { closeModalRoute(); return; }
      var chip = e.target.closest(".rel-chip[data-kind]");
      if (chip) {
        openItemRoute(civ.slug, tabForKind(chip.dataset.kind), chip.dataset.id);
      }
    };
  }

  /* ================= 全局搜索 ================= */
  var searchInput = document.getElementById("globalSearch");
  var searchResults = document.getElementById("searchResults");
  var searchTimer = null;

  function doSearch(q) {
    q = String(q || "").trim().toLowerCase();
    if (!q) return { civs: [], items: [] };
    var tokens = q.split(/\s+/);
    var civs = M.civs.filter(function (c) {
      var hay = (c.name + " " + c.enName + " " + c.classes + " " + c.expansionName).toLowerCase();
      return tokens.every(function (t) { return hay.indexOf(t) !== -1; });
    }).slice(0, 6);
    var scored = [];
    for (var i = 0; i < SEARCH.length; i++) {
      var row = SEARCH[i];
      var civ = CIV_BY_SLUG[row[0]];
      var name = String(row[3] || "").toLowerCase();
      var en = String(row[4] || "").toLowerCase();
      var hay2 = name + " " + en + " " + row[2] + " " + (row[7] || "") + " " + (civ ? civ.name.toLowerCase() : "");
      var ok = true;
      for (var t = 0; t < tokens.length; t++) { if (hay2.indexOf(tokens[t]) === -1) { ok = false; break; } }
      if (!ok) continue;
      var score = 5;
      if (name === q) score = 100;
      else if (name.indexOf(q) === 0) score = 60;
      else if (en.indexOf(q) === 0) score = 50;
      else if (name.indexOf(q) !== -1) score = 25;
      else if (en.indexOf(q) !== -1) score = 20;
      if (row[5]) score += 2;
      scored.push([score, row]);
    }
    scored.sort(function (a, b) { return b[0] - a[0] || String(a[1][3]).localeCompare(String(b[1][3]), "zh"); });
    return { civs: civs, items: scored.slice(0, 36).map(function (x) { return x[1]; }) };
  }

  function renderSearchResults() {
    var q = searchInput.value;
    if (!q.trim()) { searchResults.classList.add("hidden"); searchResults.innerHTML = ""; return; }
    var res = doSearch(q);
    var html = "";
    res.civs.forEach(function (c) {
      html += '<button class="search-result" data-civ="' + esc(c.slug) + '">' +
        (c.flag ? '<span class="sr-icon"><img src="' + esc(c.flag) + '" alt=""></span>' : '<span class="sr-icon">' + esc(String(c.name).slice(0, 1)) + "</span>") +
        '<span class="sr-main"><span class="sr-name">' + esc(c.name) + '</span><span class="sr-sub">' + esc(c.enName) + " · " + esc(c.expansionName) + '</span></span><span class="sr-tag">文明</span></button>';
    });
    res.items.forEach(function (row) {
      var civ = CIV_BY_SLUG[row[0]];
      var kind = row[1];
      html += '<button class="search-result" data-slug="' + esc(row[0]) + '" data-kind="' + esc(kind) + '" data-id="' + esc(row[2]) + '">' +
        '<span class="sr-icon" style="color:var(--gold);font-family:var(--font-serif);font-size:16px">' + (KIND_META[kind] ? KIND_META[kind].glyph : "?") + "</span>" +
        '<span class="sr-main"><span class="sr-name">' + esc(row[3]) + (row[5] ? ' <span style="color:var(--gold);font-size:11px">★ 独特</span>' : "") +
        '</span><span class="sr-sub">' + esc(civ ? civ.name : row[0]) + " · " + esc(row[7] || KIND_META[kind].label) + " · " + (AGE_INFO[row[6]] ? AGE_INFO[row[6]].roman + " " + AGE_INFO[row[6]].name : "特殊") + "</span></span>" +
        '<span class="sr-tag">' + KIND_META[kind].label + "</span></button>";
    });
    if (!html) html = '<div class="search-empty">没有找到与“' + esc(q) + '”匹配的内容</div>';
    searchResults.innerHTML = html;
    searchResults.classList.remove("hidden");
  }

  searchInput.addEventListener("input", function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(renderSearchResults, 110);
  });
  searchInput.addEventListener("focus", function () { if (searchInput.value.trim()) renderSearchResults(); });
  searchResults.addEventListener("click", function (e) {
    var btn = e.target.closest(".search-result");
    if (!btn) return;
    searchResults.classList.add("hidden");
    if (btn.dataset.civ) {
      searchInput.value = "";
      go("#/civ/" + btn.dataset.civ);
    } else {
      searchInput.value = "";
      openItemRoute(btn.dataset.slug, tabForKind(btn.dataset.kind), btn.dataset.id);
    }
    searchInput.blur();
  });
  document.addEventListener("click", function (e) {
    if (!document.getElementById("globalSearchWrap").contains(e.target)) {
      searchResults.classList.add("hidden");
    }
  });

  /* ================= 全局事件 ================= */
  mainEl.addEventListener("click", function (e) {
    var card = e.target.closest(".civ-card");
    if (card) { go("#/civ/" + card.dataset.slug); return; }
    var expChip = e.target.closest("[data-exp]");
    if (expChip) { state.homeExp = expChip.dataset.exp; renderHome(); return; }
    var tabBtn = e.target.closest(".tab-btn");
    if (tabBtn) {
      var r = parseHash();
      if (r.view === "civ") go("#/civ/" + r.slug + "/" + tabBtn.dataset.tab);
    }
  });

  document.getElementById("menuBtn").addEventListener("click", function () {
    document.body.classList.toggle("sidebar-open");
  });
  document.getElementById("sidebarMask").addEventListener("click", closeSidebar);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (!modalRoot.classList.contains("hidden")) { closeModalRoute(); return; }
      if (!searchResults.classList.contains("hidden")) { searchResults.classList.add("hidden"); return; }
      if (document.body.classList.contains("sidebar-open")) { closeSidebar(); return; }
    }
    if (e.key === "/" && document.activeElement !== searchInput && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
      e.preventDefault();
      searchInput.focus();
    }
  });

  /* ================= 渲染入口 ================= */
  async function render() {
    var route = parseHash();
    var slug = route.view === "civ" ? route.slug : null;
    updateSidebarActive(slug);
    if (route.view === "home") closeSidebar();

    var contentKey = route.view === "home" ? "home" : route.slug + ":" + route.tab;
    if (contentKey !== state.lastContentKey) {
      state.lastContentKey = contentKey;
      state.filter = newFilter();
      window.scrollTo(0, 0);
    }

    var token = ++state.renderToken;
    if (route.view === "home") { renderHome(); return; }

    var civ = CIV_BY_SLUG[route.slug];
    if (!civ) { go("#/"); return; }

    if (!(window.AOE4_CIVS && window.AOE4_CIVS[route.slug])) {
      mainEl.innerHTML = '<div class="loading-box"><div class="spinner"></div><p>正在载入 ' + esc(civ.name) + " 的数据…</p></div>";
      hideModal();
      try {
        await ensureCiv(route.slug);
      } catch (err) {
        if (token !== state.renderToken) return;
        mainEl.innerHTML = '<div class="empty-state" style="margin:40px"><b>数据加载失败</b>无法读取 data/civs/' + esc(route.slug) + ".js</div>";
        return;
      }
      if (token !== state.renderToken) return;
    }

    var data = window.AOE4_CIVS[route.slug];
    renderCiv(route, civ, data);
    if (route.itemId) openModalForRoute(route, civ, data);
    else hideModal();
  }

  /* ================= 启动 ================= */
  document.getElementById("verLabel").textContent = "v" + M.gameVersion;
  document.getElementById("verLabel2").textContent = M.gameVersion;
  buildSidebar();
  window.addEventListener("hashchange", render);
  render();
})();
