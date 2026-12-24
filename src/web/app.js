const DB = JSON.parse(document.getElementById("metrics").textContent);
const $ = (id) => document.getElementById(id),
  fmt = (n, k = 0) =>
    n.toLocaleString("en-US", {
      minimumFractionDigits: k,
      maximumFractionDigits: k,
    }),
  signed = (n, k = 0) => (n > 0 ? "+" : "") + fmt(n, k),
  pct = (n) => fmt(n * 100, 2) + "%",
  delta = (n) =>
    '<b class="' + (n >= 0 ? "up" : "down") + '">' + signed(n) + "</b>",
  esc = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
let m = 1111,
  page = 0,
  d,
  layer = "全部",
  query = "",
  limit = 20,
  key = "repeat",
  offset = 0,
  notes = {};
try {
  notes = JSON.parse(localStorage.getItem("tmallMerchantOps:notes:v1") || "{}");
} catch {}
const titles = ["大促复盘", "商家分层", "选商回测", "口径与来源"],
  icons = [
    "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    "M3 10l2-6h14l2 6-3 3-3-3-3 3-3-3-3 3z M5 13v8h14v-8 M10 21v-5h4v5",
    "M4 4v16h17 M7 16l5-6 3 2 6-8",
    "M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5",
  ];
function paint(i) {
  $("nav").innerHTML = titles
    .map(
      (t, j) =>
        '<button class="' +
        (j === i ? "on" : "") +
        '" onclick="go(' +
        j +
        ')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><path d="' +
        icons[j] +
        '"/></svg>' +
        t +
        "</button>",
    )
    .join("");
  $("content").innerHTML = [overview, shops, simulation, about][i]();
  if (i === 1) shopTable();
  window.scrollTo(0, 0);
}
function stat(label, value, hint) {
  return (
    '<div class="card"><small>' +
    label +
    "</small><strong>" +
    value +
    "</strong><small>" +
    hint +
    "</small></div>"
  );
}
function table(h, rows) {
  return (
    '<div class="scroll"><table><thead><tr>' +
    h.map((v) => "<th>" + v + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows.join("") +
    "</tbody></table></div>"
  );
}
function row(vals, extra = "") {
  return (
    "<tr " +
    extra +
    ">" +
    vals.map((v) => "<td>" + v + "</td>").join("") +
    "</tr>"
  );
}
function bar(v, max, color = "#158f7b") {
  return (
    '<div class="bar"><i style="width:' +
    (100 * Math.abs(v)) / (max || 1) +
    "%;background:" +
    color +
    '"></i></div>'
  );
}
function saveNote(id) {
  notes[m + "-" + id] = { state: $("state").value, memo: $("memo").value };
  try {
    localStorage.setItem("tmallMerchantOps:notes:v1", JSON.stringify(notes));
  } catch {
    alert("浏览器限制存储，本次记录仅在当前会话有效，请及时导出。");
  }
  $("modal").close();
  if (page === 1) shopTable();
}
function csv(name, rows) {
  const cell = (v) => {
    let s = String(v);
    if (typeof v === "string" && /^[\s]*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  let url = URL.createObjectURL(
      new Blob(
        ["\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n")],
        { type: "text/csv;charset=utf-8" },
      ),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = "天猫" + m + "-" + name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
}
const day = (v) => Math.floor(v / 100) + "月" + (v % 100) + "日",
  weeks = [1028, 1104, 1111],
  rate = (x, y) => (y ? pct(x / y) : "—"),
  period = () => day(d.dates[0]) + " – " + day(d.dates[6]);
$("month").innerHTML = weeks
  .map((k) => `<option value="${k}">验证日 · ${day(k)}</option>`)
  .join("");
function changeMonth(v) {
  m = +v;
  offset = 0;
  query = "";
  go(page);
}
const routes = ["overview", "merchants", "backtest", "method"];
function openSection() {
  const route = location.hash.slice(1);
  if (route === "backtest-30") {
    limit = 30;
    key = "repeat";
    go(2);
    return;
  }
  go(Math.max(0, routes.indexOf(route)));
}
function go(i) {
  const hash =
    "#" +
    (i === 2 && limit === 30 && key === "repeat" ? "backtest-30" : routes[i]);
  if (location.protocol !== "file:" && hash !== location.hash)
    history.replaceState(null, "", hash);
  page = i;
  d = DB.periods[m];
  $("month").hidden = i === 3;
  $("month").value = m;
  $("title").textContent = titles[i];
  $("crumb").textContent =
    i === 3 ? "EcomInsight / 中国电商案例" : "天猫　/　预热观察期 " + period();
  paint(i);
}
function overview() {
  let t = d.total,
    ds = d.drivers,
    u = d.groups,
    labels = [
      "单日 · 仅点击",
      "多日 · 仅点击",
      "单日 · 收藏或加购",
      "多日 · 收藏或加购",
    ],
    best = u.reduce((a, v, i) => (v[1] / v[0] > u[a][1] / u[a][0] ? i : a), 0);
  let max = Math.max(...d.daily),
    min = Math.min(...d.daily),
    top = Math.ceil(max / 50000) * 50000;
  return `<div class="stats">${stat("预热用户 · 人", fmt(d.users), "跨店去重")}${stat("用户与店铺配对", fmt(t.leads), fmt(d.shops.length) + " 家有互动商家")}${stat("验证日同店购买", fmt(t.buyers), "按用户与商家配对计数")}${stat("同店购买率", pct(t.conversion), "已购买配对 ÷ 预热配对")}</div>
<div class="banner"><b>人群洞察</b><span>「${labels[best]}」组同店购买率最高，达到 ${rate(u[best][1], u[best][0])}。优先核查这类人群关注的商品是否有货、活动权益是否清晰。</span></div>
<div class="grid"><article><div class="flex"><h2>预热期互动趋势</h2><small>每日去重 · 用户与店铺配对</small></div>
<svg viewBox="0 0 560 238" style="margin:18px 0"><g fill="#68818b" font-size="13">${[0, 1, 2, 3, 4].map((j) => `<path stroke="#e2eaed" d="M56 ${202 - j * 44}H550"/><text x="1" y="${206 - j * 44}">${fmt((top * j) / 40000, 1)}万</text>`).join("")}${d.daily.map((v, j) => `<rect x="${72 + j * 70}" y="${202 - (176 * v) / top}" width="38" height="${(176 * v) / top}" rx="4" fill="${v === max ? "#097968" : "#8bcab9"}"><title>${day(d.dates[j])}　${fmt(v)} 对</title></rect><text x="${91 + j * 70}" y="227" text-anchor="middle">${Math.floor(d.dates[j] / 100)}/${d.dates[j] % 100}</text><text x="${91 + j * 70}" y="${194 - (176 * v) / top}" text-anchor="middle">${fmt(v / 10000, 1)}万</text>`).join("")}</g></svg><small>点击、收藏或加购任一行为计为互动。跨日重复出现，日值不可直接相加。</small></article>
<article><h2>哪些人更容易在同店购买？</h2>${u.map(([n, b], i) => `<div class="chartrow"><div class="flex"><span>${labels[i]}</span><b>${rate(b, n)}</b></div><small>${fmt(b)} / ${fmt(n)} 对</small>${bar(b / n, u[best][1] / u[best][0], i === best ? "#087968" : "#8bcab9")}</div>`).join("")}</article></div>
<section><article><div class="flex"><h2>同店购买量拆解</h2><button class="primary" onclick="go(2)">比较选商策略 →</button></div>
${
  ds
    ? `<p>与 ${day(weeks[weeks.indexOf(m) - 1])} 相比，验证日同店购买配对数变化 <b>${signed(ds[0].contribution + ds[1].contribution)}</b> 对。</p>${table(
        ["影响因素", "上一期", "本期", "变化贡献 / 对"],
        ds.map((r, j) =>
          row([
            j ? "同店购买率" : "预热配对数",
            j ? pct(r.baseline) : fmt(r.baseline),
            j ? pct(r.current) : fmt(r.current),
            delta(r.contribution),
          ]),
        ),
      )}`
    : "<p>这是最早一期，可切换到 11 月 4 日或双十一查看相邻两期的变化拆解。</p>"
}
<p class="muted">竞赛样本围绕双十一抽取，活动日与平日有选择偏差。数据仅描述样本内行为，不能用于估算全平台增量。</p></article></section>`;
}
const layers = ["全部", "重点诊断", "标杆复盘", "常规观察", "小样本"];
function segment(r) {
  return r.n < 100
    ? layers[4]
    : r.n >= 500 && r.buy / r.n < d.total.conversion
      ? layers[1]
      : r.n >= 500
        ? layers[2]
        : layers[3];
}
function task(r) {
  return segment(r) === layers[1]
    ? "核查主推款与优惠门槛"
    : segment(r) === layers[2]
      ? "复盘主推款及权益表达"
      : r.n < 100
        ? "延长观察期"
        : "对比同类商家";
}
function note(r) {
  return notes[m + "-" + r.id] || {};
}
function status(r) {
  return note(r).state || "待核实";
}
function shops() {
  return `<div class="banner"><b>活动后复盘</b><span>互动用户达到 500 人的商家，按购买率是否低于样本整体 ${pct(d.total.conversion)} 分组。小于 100 人单独观察。分层含活动日结果，不用于事前选商。</span></div>
<section><article><div class="flex"><h2>商家跟进池</h2><button class="primary" onclick="downloadList()">导出筛选结果 ↓</button></div><p class="muted">按预热互动人数降序。店铺内按用户去重，点击编号可查看主推商品和沟通建议。</p>
<div class="tabs">${layers.map((v) => `<button class="${layer === v ? "on" : ""}" onclick="layer='${v}';offset=0;go(1)">${v} · ${v === "全部" ? d.shops.length : d.shops.filter((r) => segment(r) === v).length}</button>`).join("")}</div>
<div class="flex rule"><input placeholder="商家 ID 或类目 ID" value="${esc(query)}" oninput="query=this.value;offset=0;shopTable()"><small>模拟跟进仅保存在本机</small></div><div id="shoprows"></div></article></section>`;
}
function filtered() {
  return d.shops
    .filter(
      (r) =>
        (layer === "全部" || segment(r) === layer) &&
        (!query.trim() || [r.id, r.cat].map(String).includes(query.trim())),
    )
    .sort((a, b) => b.n - a.n || a.id - b.id);
}
function shopTable() {
  let l = filtered();
  $("shoprows").innerHTML =
    table(
      [
        "商家 ID",
        "主要类目",
        "分层",
        "互动人数",
        "收藏或加购",
        "同店购买",
        "购买率",
        "状态",
      ],
      l
        .slice(offset, offset + 10)
        .map((r) =>
          row(
            [
              `<button class="link">${r.id} ↗</button>`,
              r.cat,
              segment(r),
              fmt(r.n),
              fmt(r.intent),
              fmt(r.buy),
              rate(r.buy, r.n),
              `<span class="tag">${status(r)}</span>`,
            ],
            `data-id="1" onclick="showShop(${r.id})"`,
          ),
        ),
    ) +
    `<div class="flex rule"><small>共 ${l.length} 家　${l.length ? offset + 1 : 0} – ${Math.min(offset + 10, l.length)}</small><div><button onclick="offset-=10;shopTable()" ${offset ? "" : "disabled"}>上一页</button> <button onclick="offset+=10;shopTable()" ${offset + 10 >= l.length ? "disabled" : ""}>下一页</button></div></div>`;
}
function showShop(id) {
  let r = d.shops.find((x) => x.id === id),
    n = note(r),
    peers = d.shops.filter((x) => x.cat === r.cat && x.id !== id && x.n >= 100),
    tot = peers.reduce((a, v) => [a[0] + v.buy, a[1] + v.n], [0, 0]);
  $("modal").innerHTML =
    `<div class="flex"><h2>商家 ${id} · ${segment(r)}</h2><button onclick="$('modal').close()">关闭 ×</button></div>
<p>主要类目 ${r.cat}　 /　${day(m)} 购买率 ${rate(r.buy, r.n)}</p>
${table(["对象", "互动人数", "同店或同款购买", "购买率"], [row(["全店", fmt(r.n), fmt(r.buy), rate(r.buy, r.n)]), row(["商品 " + r.sku, fmt(r.skuUV), fmt(r.skuBuy), rate(r.skuBuy, r.skuUV)]), row(["同类店铺合计", fmt(tot[1]), fmt(tot[0]), rate(...tot)])])}
<small>商品为预热互动人数最多的单品。对照组含 ${peers.length} 家同主类目、互动满 100 人的其他店铺，按店铺分别计数。</small>
<div class="banner">${task(r)}。先确认商品 ${r.sku} 的可售规格、活动价展示和优惠叠加规则，再约定复查时间。</div>
<p><b>沟通草稿</b>　您好，活动前 7 天有 ${fmt(r.intent)} 人在店内收藏或加购。想和您核对一下商品 ${r.sku} 的库存及优惠门槛，方便提供当日缺货记录和活动页面吗？</p>
<div class="flex rule"><b>模拟跟进</b><select id="state">${["待核实", "已记录", "待复查", "已结案"].map((v) => `<option ${v === status(r) ? "selected" : ""}>${v}</option>`).join("")}</select></div><textarea maxlength="500" placeholder="模拟记录，仅保存在本机，请勿填写个人信息" id="memo">${esc(n.memo || "")}</textarea><button class="primary" onclick="saveNote(${r.id})">保存记录</button>`;
  $("modal").showModal();
}
function downloadList() {
  csv(layer + "商家复盘", [
    [
      "店铺",
      "主要类目",
      "分层",
      "互动人数",
      "收藏或加购",
      "多日回访",
      "验证日购买人数",
      "购买率",
      "主推商品",
      "建议",
      "状态",
      "备注",
    ],
    ...filtered().map((r) => [
      r.id,
      r.cat,
      segment(r),
      r.n,
      r.intent,
      r.repeat,
      r.buy,
      rate(r.buy, r.n),
      r.sku,
      task(r),
      status(r),
      note(r).memo || "",
    ]),
  ]);
}
const strategies = {
  n: "互动人数",
  intent: "收藏或加购人数",
  repeat: "多日回访人数",
};
function topList(k, v = d) {
  return v.shops
    .filter((r) => r.n >= 100)
    .sort((a, b) => b[k] - a[k] || b.n - a.n || a.id - b.id)
    .slice(0, limit);
}
function hits(k, v = d) {
  return topList(k, v).reduce((n, r) => n + r.buy, 0);
}
function exportSim() {
  csv("预热选商-" + strategies[key], [
    [
      "店铺",
      "主要类目",
      "互动人数",
      "收藏或加购人数",
      "多日回访人数",
      "主推商品",
      "商品互动人数",
    ],
    ...topList(key).map((r) => [
      r.id,
      r.cat,
      r.n,
      r.intent,
      r.repeat,
      r.sku,
      r.skuUV,
    ]),
  ]);
}
function insight() {
  let keys = Object.keys(strategies),
    best = Math.max(...keys.map((k) => hits(k))),
    winners = keys.filter((k) => hits(k) === best);
  let common = topList("n").filter((r) =>
    topList("repeat").some((a) => a.id === r.id),
  ).length;
  return (
    "选 " +
    limit +
    " 家时，按" +
    winners.map((k) => strategies[k]).join("、") +
    "排序" +
    (winners.length > 1 ? "并列第一" : "覆盖最多") +
    "，覆盖 " +
    fmt(best) +
    " 对。按互动和回访筛选的名单有 " +
    common +
    " 家重合。"
  );
}
function simulation() {
  let l = topList(key),
    h = hits(key),
    diff = h - hits("n"),
    ks = Object.keys(strategies),
    tot = d.total.buyers,
    n = l.reduce((a, r) => a + r.n, 0);
  return `<div class="banner"><b>活动前选商</b><span>仅用 ${period()} 的互动记录选商家，用 ${day(m)} 在同店购买的用户与店铺配对数检验覆盖。名单固定后才查看购买结果。</span></div>
<section><article><div class="flex"><h2>如果运营名额有限，先支持哪些商家？</h2><div class="flex">支持名额<select aria-label="跟进名额" onchange="limit=+this.value;go(2)">${[10, 20, 30, 50, 100].map((v) => `<option value="${v}" ${v === limit ? "selected" : ""}>${v} 家</option>`).join("")}</select></div></div><p class="muted">候选池为预热互动至少 100 人的 ${fmt(d.shops.filter((r) => r.n >= 100).length)} 家店铺。点击策略切换名单。</p><div class="tabs">${ks.map((k) => `<button class="${key === k ? "on" : ""}" onclick="key='${k}';go(2)">按${strategies[k]}排序</button>`).join("")}</div><p><b>本期结论　</b>${insight()}</p></article></section>
<div class="stats">${stat("覆盖购买配对", fmt(h) + " 对", "全部 " + fmt(tot) + " 对")}${stat("购买配对覆盖率", pct(h / tot), "名单购买配对 ÷ 全部购买配对")}${stat("对比按互动人数选商", signed(diff) + " 对", "均选择 " + limit + " 家")}${stat("名单内购买率", pct(h / n), "共 " + fmt(n) + " 对预热互动")}</div>
<div class="grid"><article><h2>购买配对覆盖量</h2>${ks.map((k) => `<div class="chartrow"><div class="flex"><span>${strategies[k]}</span><b>${fmt(hits(k))} 对　${pct(hits(k) / tot)}</b></div>${bar(hits(k), Math.max(...ks.map((a) => hits(a))), key === k ? "#087968" : "#afc6c5")}</div>`).join("")}<small>这里衡量的是自然购买覆盖量。无法推断运营支持能新增多少购买。</small></article>
<article><h2>跨期比较 <small> / 每期选 ${limit} 家</small></h2><p></p>${table(
    ["验证日", "互动", "收藏或加购", "回访"],
    Object.entries(DB.periods).map(([k, v]) =>
      row(
        [day(k), ...ks.map((j) => fmt(hits(j, v)))],
        k == m ? 'style="background:#e2f2ee"' : "",
      ),
    ),
  )}<p class="muted">每期仅使用此前七天的行为重选商家。观察同一期内策略的差异，避免把双十一样本当作日常水平。</p></article></div>
<section><article><div class="flex"><h2>选商清单 · 按${strategies[key]}</h2><button class="primary" onclick="exportSim()">导出活动前名单 ↓</button></div><p class="muted">导出不含购买结果。先核实主推款库存、优惠配置及客服排班，再决定支持方式。</p>
${table(
  [
    "商家 ID",
    "互动人数",
    "收藏或加购",
    "多日回访",
    "主推商品",
    "验证日购买",
    "购买率",
  ],
  l.map((r) =>
    row([
      r.id,
      fmt(r.n),
      fmt(r.intent),
      fmt(r.repeat),
      r.sku,
      fmt(r.buy),
      rate(r.buy, r.n),
    ]),
  ),
)}
<p><b>增量验证方案</b>　按类目、互动量匹配相近店铺，在组内随机分配常规服务和额外运营支持，比较两组预热用户同店购买率，按店铺评估差异。同时跟踪资源投入、缺货和售后投诉，本次未开展实际试验。</p></article></section>`;
}
function about() {
  return `<section><article><h2>中国电商 · 天猫双十一行为日志</h2><p>使用 <a href="https://www.kaggle.com/datasets/ripeng/tmalldata">Kaggle / ripeng · tmalldata</a> 中的 tmall_user_log_.csv，共 ${fmt(DB.rows)} 条行为，截取 10 月 21 日至 11 月 11 日的 ${fmt(DB.window)} 条用于本案例。字段参照 <a href="https://tianchi.aliyun.com/competition/entrance/231674/information">阿里天池天猫复购赛</a>。来源为公开镜像，未核验与原赛包逐行一致。样本围绕双十一抽取，不能外推天猫全站。</p>
<h3 class="rule">统计对象</h3><p>用户和商家组成一对。观察期内点击、加购、收藏任一行为计入预热，同一用户在同一店铺计一次。多日指至少两个不同日期。仅点击表示未加购或收藏，预热期是否购买不参与分组。验证日同一对出现购买行为记一次，可跨商品。购买配对不是订单数。原始日志只有月日，未使用年份推断趋势。</p>
<h3 class="rule">指标与分层</h3><p>同店购买配对数 = 预热配对数 × 同店购买率。EcomInsight 用两期平均购买率乘配对变化量、两期平均配对数乘购买率变化量，拆分两项贡献。趋势按天去重。商家主要类目和主推商品各自取预热互动人数最高的类目和单品，并列取较小编号。商品购买率只统计预热互动后购买同一商品的用户。</p>
<p>100 和 500 人为试行样本门槛，标杆组、诊断组仅供初筛，需结合品类和售价进一步判断。活动前排名同分时按互动人数降序、商家 ID 升序。多日回访与收藏或加购人群可能重叠。数据未提供价格、金额、库存、物流或实际曝光，因此不估算销售额、投资回报或运营增量。</p>
<h3 class="rule">项目与许可</h3><p>基于 <a href="https://github.com/jiachenming77-art/EcomInsight">EcomInsight</a>（cf68e49）非商业二次开发。复用指标注册表与驱动树，新增天猫行为处理、分层诊断、选商策略回测和交互界面。AI 辅助开发，无在线模型调用，未实际联系商家。公开镜像未明确数据再分发许可，演示只展示商家级及人群汇总。</p>
<p>Required Notice: Copyright 小马学数分 (xiaomaxueshufen, https://github.com/xiaomaxueshufen)</p>
<details><summary>来源压缩包 SHA-256 与代码许可</summary><pre>${DB.sha256}
__LICENSE__</pre></details></article></section>`;
}

window.addEventListener("hashchange", openSection);
openSection();
