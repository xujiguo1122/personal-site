// sysplus 气泵产品中心 —— 交互逻辑。产品数据全在 data.js。
(function () {
  "use strict";
  var D = window.PUMP_DATA;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  $("brand-name").textContent = D.brand;
  $("logo-text").textContent = D.logoText;
  $("sample-notice").textContent = D.sampleNotice;
  document.title = D.brand + " 气泵产品中心与交互式使用指南";

  /* ---------- 产品图标（内联 SVG 示意，无外部图片依赖） ---------- */
  function thumbSVG(cat) {
    var body = '<rect x="18" y="34" width="52" height="40" rx="9" fill="#dbe8f8" stroke="currentColor" stroke-width="3"/>';
    var extra = {
      auto: '<circle cx="76" cy="66" r="15" fill="none" stroke="#17202b" stroke-width="7"/><path d="M70 52 C 60 40, 52 40, 44 46" fill="none" stroke="#f26d21" stroke-width="4" stroke-linecap="round"/>',
      life: '<circle cx="74" cy="42" r="17" fill="#ffe3d1" stroke="#f26d21" stroke-width="3"/><path d="M70 58 l4 8 l4 -8" fill="#f26d21"/>',
      aqua: '<circle cx="68" cy="62" r="4" fill="#0e9384"/><circle cx="78" cy="50" r="5" fill="#0e9384" opacity=".65"/><circle cx="86" cy="36" r="6" fill="#0e9384" opacity=".4"/><path d="M44 46 C 56 40, 62 48, 66 58" fill="none" stroke="#0e9384" stroke-width="3.5"/>',
      micro: '<circle cx="44" cy="54" r="13" fill="none" stroke="currentColor" stroke-width="4"/><path d="M70 44 h16 M70 56 h16 M70 68 h10" stroke="#f26d21" stroke-width="4" stroke-linecap="round"/>',
    }[cat] || "";
    return '<svg viewBox="0 0 100 100" aria-hidden="true">' + body + extra + "</svg>";
  }

  function shopLinks(p) {
    var names = { amazon: "Amazon", taobao: "淘宝", jd: "京东" };
    return '<div class="shop-links">' + Object.keys(names).map(function (k) {
      return p.links[k]
        ? '<a href="' + esc(p.links[k]) + '" target="_blank" rel="noopener">查看' + names[k] + "详情</a>"
        : "<span>" + names[k] + "详情（待填链接）</span>";
    }).join("") + "</div>";
  }

  /* ---------- 筛选 / 搜索 / 卡片 ---------- */
  var state = { cat: "all", query: "", compare: [] };

  var pills = $("category-pills");
  D.categories.forEach(function (c) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pill" + (c.id === "all" ? " active" : "");
    b.textContent = c.label;
    b.setAttribute("role", "tab");
    b.addEventListener("click", function () {
      state.cat = c.id;
      pills.querySelectorAll(".pill").forEach(function (el) { el.classList.toggle("active", el === b); });
      renderCatalog();
    });
    pills.appendChild(b);
  });
  $("search").addEventListener("input", function (e) {
    state.query = e.target.value.trim().toLowerCase();
    renderCatalog();
  });

  function matches(p) {
    if (state.cat !== "all" && p.category !== state.cat) return false;
    if (!state.query) return true;
    var hay = [p.model, p.name, p.scene, p.selling, p.tags.join(" "),
      Object.values(p.specs).join(" ")].join(" ").toLowerCase();
    return state.query.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  }

  function renderCatalog() {
    var list = D.products.filter(matches);
    $("catalog-count").textContent = "共 " + list.length + " 款（示例矩阵）";
    $("catalog-empty").hidden = list.length > 0;
    $("product-grid").innerHTML = list.map(function (p) {
      var checked = state.compare.indexOf(p.id) !== -1;
      return '<article class="card">' +
        '<div class="card-top"><div class="thumb">' +
          (p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + ' 实拍图占位">' : thumbSVG(p.category)) +
        '</div><div><p class="model">' + esc(p.model) + "</p><h3>" + esc(p.name) + "</h3>" +
        '<p class="scene">' + esc(p.scene) + "</p></div></div>" +
        '<p class="selling">' + esc(p.selling) + "</p>" +
        '<div class="tags">' + p.tags.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" +
        '<div class="mini-specs">' +
          "<span>最大压力 <b>" + esc(p.specs.pressure) + "</b></span>" +
          "<span>流量 <b>" + esc(p.specs.flow) + "</b></span>" +
          "<span>供电 <b>" + esc(p.specs.power) + "</b></span>" +
          "<span>噪音 <b>" + esc(p.specs.noise) + "</b></span>" +
        "</div>" +
        '<div class="card-actions">' +
          '<button type="button" class="btn primary" data-detail="' + p.id + '">查看详情</button>' +
          '<label class="compare-check"><input type="checkbox" data-compare="' + p.id + '"' +
            (checked ? " checked" : "") + ">加入对比</label>" +
        "</div>" + shopLinks(p) +
      "</article>";
    }).join("");

    $("product-grid").querySelectorAll("[data-detail]").forEach(function (btn) {
      btn.addEventListener("click", function () { openDrawer(btn.dataset.detail); });
    });
    $("product-grid").querySelectorAll("[data-compare]").forEach(function (box) {
      box.addEventListener("change", function () { toggleCompare(box.dataset.compare, box); });
    });
  }

  /* ---------- 详情抽屉 ---------- */
  function openDrawer(id) {
    var p = D.products.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var rows = Object.keys(D.specLabels).map(function (k) {
      return "<tr><th>" + esc(D.specLabels[k]) + "</th><td>" + esc(p.specs[k]) + "</td></tr>";
    }).join("");
    $("drawer-body").innerHTML =
      '<p class="model">' + esc(p.model) + " · 示例数据</p>" +
      '<h3 id="drawer-title">' + esc(p.name) + "</h3>" +
      '<p class="scene">' + esc(p.scene) + "</p>" +
      '<p class="selling">' + esc(p.selling) + "</p>" +
      '<div class="tags" style="margin-top:10px">' +
        p.tags.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>" +
      "<h4>接口与参数</h4><table class='spec-table'>" + rows + "</table>" +
      "<h4>配件清单（示例，以详情页为准）</h4><ul>" +
        p.accessories.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "</ul>" +
      "<h4>注意事项</h4><ul>" +
        p.notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>" +
      "<h4>电商详情</h4>" + shopLinks(p) +
      '<p class="note">下单前请核对：气嘴规格是否与你的轮胎/设备匹配、供电方式是否与使用场景一致、连续工作时长是否满足一次充完。保修与认证以详情页明示为准。</p>';
    $("drawer").hidden = false;
    $("drawer-backdrop").hidden = false;
    document.body.style.overflow = "hidden";
    $("drawer-close").focus();
  }
  function closeDrawer() {
    $("drawer").hidden = true;
    $("drawer-backdrop").hidden = true;
    document.body.style.overflow = "";
  }
  $("drawer-close").addEventListener("click", closeDrawer);
  $("drawer-backdrop").addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });

  /* ---------- 参数对比 ---------- */
  function toggleCompare(id, box) {
    var i = state.compare.indexOf(id);
    if (box.checked && i === -1) {
      if (state.compare.length >= 4) {
        box.checked = false;
        $("compare-hint").textContent = "最多对比 4 款，先取消一款再选。";
        return;
      }
      state.compare.push(id);
    } else if (!box.checked && i !== -1) {
      state.compare.splice(i, 1);
    }
    renderCompare();
  }
  $("compare-clear").addEventListener("click", function () {
    state.compare = [];
    renderCatalog();
    renderCompare();
  });
  $("diff-only").addEventListener("change", renderCompare);

  function renderCompare() {
    var chosen = state.compare.map(function (id) {
      return D.products.filter(function (p) { return p.id === id; })[0];
    }).filter(Boolean);
    $("compare-hint").textContent = chosen.length < 2
      ? "已选 " + chosen.length + " 款（选 2–4 款开始对比）"
      : "正在对比 " + chosen.length + " 款";
    if (chosen.length < 2) {
      $("compare-wrap").innerHTML = '<p class="empty">还没有可对比的产品。回到上方卡片，勾选「加入对比」。</p>';
      return;
    }
    var diffOnly = $("diff-only").checked;
    var head = "<tr><th>参数</th>" + chosen.map(function (p) {
      return "<th><span class='model'>" + esc(p.model) + "</span>" + esc(p.name) + "</th>";
    }).join("") + "</tr>";
    var rows = Object.keys(D.specLabels).map(function (k) {
      var vals = chosen.map(function (p) { return p.specs[k]; });
      var same = vals.every(function (v) { return v === vals[0]; });
      if (diffOnly && same) return "";
      return '<tr class="' + (same ? "" : "diff") + '"><th>' + esc(D.specLabels[k]) + "</th>" +
        vals.map(function (v) { return "<td>" + esc(v) + "</td>"; }).join("") + "</tr>";
    }).join("");
    $("compare-wrap").innerHTML =
      '<table class="compare"><thead>' + head + "</thead><tbody>" +
      (rows || '<tr><td colspan="' + (chosen.length + 1) + '">所选型号参数全部相同。</td></tr>') +
      "</tbody></table>";
  }

  /* ---------- 动画指南 ---------- */
  // 每步的画面状态：needle 指针角度 / readout 读数 / flow 气流 / seal 密封圈压紧 /
  // lever 锁紧扳手 / tire 轮胎缩放 / power 电源灯 / heat 过热 / check 完成勾 / status 顶部状态字
  var GUIDES = [
    {
      id: "nozzle",
      tab: { zh: "① 气嘴 / 快接安装", en: "① Nozzle install" },
      steps: [
        { zh: ["对准气门嘴", "把快接气嘴对准轮胎气门嘴，保持同轴，不要斜着硬套——斜套最容易漏气和伤密封圈。"],
          en: ["Align the valve", "Line the quick-connect nozzle up with the tire valve, straight on. Forcing it at an angle causes leaks and damages the seal."],
          view: { needle: -110, readout: "0.0 bar", flow: 0, seal: 0, lever: 0, tire: .86, power: 0, heat: 0, check: 0, status: "对准" } },
        { zh: ["推到底，密封圈卡紧", "将气嘴用力推到底，内部密封圈会抱紧气门嘴。推不到底是充不进气、滋滋漏气的第一大原因。"],
          en: ["Push fully on", "Push the nozzle all the way down so the inner seal grips the valve. Not pushing far enough is the No.1 cause of leaks."],
          view: { needle: -110, readout: "0.0 bar", flow: 0, seal: 1, lever: 0, tire: .86, power: 0, heat: 0, check: 0, status: "密封圈卡紧" } },
        { zh: ["压下锁紧扳手", "把锁紧扳手压下锁死，轻轻拽一下气嘴确认不松动。法式气嘴记得先拧松顶部小螺母。"],
          en: ["Lock the lever", "Flip the locking lever down and tug gently to confirm it holds. For Presta valves, loosen the small top nut first."],
          view: { needle: -105, readout: "0.1 bar", flow: 0, seal: 1, lever: 1, tire: .87, power: 0, heat: 0, check: 0, status: "已锁紧" } },
        { zh: ["听一听，查漏气", "安静听 3 秒：没有滋滋声、压力表不掉，就是密封成功，可以通电充气了。"],
          en: ["Listen for leaks", "Listen for 3 seconds. No hissing and a steady gauge means a good seal — ready to power on."],
          view: { needle: -100, readout: "0.1 bar", flow: 0, seal: 1, lever: 1, tire: .87, power: 0, heat: 0, check: 1, status: "密封 ✓" } },
      ],
    },
    {
      id: "power",
      tab: { zh: "② 通电启动与气压设定", en: "② Power & pressure" },
      steps: [
        { zh: ["先接气嘴，再通电", "顺序别反：先把气嘴锁好，再接电源（点烟器/电池）。先通电空转伤泵，也读不到真实胎压。"],
          en: ["Connect first, then power", "Lock the nozzle on first, then connect power. Running unloaded hurts the pump and gives false readings."],
          view: { needle: -100, readout: "1.6 bar", flow: 0, seal: 1, lever: 1, tire: .88, power: 1, heat: 0, check: 0, status: "已通电" } },
        { zh: ["设定目标气压", "按车门框/油箱盖上的标准胎压设定目标值（家用轿车多为 2.2–2.5 bar），别凭感觉打。"],
          en: ["Set target pressure", "Set the target from the door-jamb label (most cars: 2.2–2.5 bar). Don't guess."],
          view: { needle: -60, readout: "2.5 bar", flow: 0, seal: 1, lever: 1, tire: .88, power: 1, heat: 0, check: 0, status: "目标 2.5 bar" } },
        { zh: ["启动充气，看气流与指针", "按下启动，气流沿软管进入轮胎，指针和数显同步上升。充气中不要拔气嘴、不要折弯软管。"],
          en: ["Start inflating", "Press start. Air flows through the hose and the gauge climbs. Don't pull the nozzle or kink the hose mid-fill."],
          view: { needle: 30, readout: "2.2 bar", flow: 1, seal: 1, lever: 1, tire: .97, power: 1, heat: 0, check: 0, status: "充气中…" } },
        { zh: ["到压自动停，静置复核", "到达目标值自动停机。等 10 秒让读数稳定再看一眼，偏差大就点动补气；最后先关电源再拔气嘴。"],
          en: ["Auto-stop & recheck", "It stops at the target. Wait 10 s for a stable reading, top up if needed, then power off before removing the nozzle."],
          view: { needle: 55, readout: "2.5 bar", flow: 0, seal: 1, lever: 1, tire: 1, power: 0, heat: 0, check: 1, status: "完成 ✓" } },
      ],
    },
    {
      id: "storage",
      tab: { zh: "③ 收纳与防过热保护", en: "③ Storage & overheat" },
      steps: [
        { zh: ["连续工作别超限", "小泵都是间歇工作制：连续打满 1–2 条胎就让它歇几分钟。机身烫手、声音变沉，就是该停了。"],
          en: ["Respect the duty cycle", "Small pumps are intermittent-duty: rest a few minutes after 1–2 tires. Hot body or a deeper sound means stop."],
          view: { needle: 55, readout: "2.5 bar", flow: 1, seal: 1, lever: 1, tire: 1, power: 1, heat: 1, check: 0, status: "机身升温" } },
        { zh: ["过热自动停机", "温度过高时温控开关自动断电保护，这不是故障。等机身冷却到不烫手，再重新启动。"],
          en: ["Thermal cut-out", "The thermal switch cuts power when too hot — that's protection, not a fault. Let it cool before restarting."],
          view: { needle: 40, readout: "— —", flow: 0, seal: 1, lever: 1, tire: 1, power: 0, heat: 1, check: 0, status: "过热停机" } },
        { zh: ["泄压、绕管、收气嘴", "关电源后按一下气嘴泄掉管内余压，软管顺势绕圈别硬折，气嘴和转接头收回收纳包防丢。"],
          en: ["Vent, coil, pack", "Power off, vent residual pressure, coil the hose without sharp bends, and pack adapters so they don't get lost."],
          view: { needle: -110, readout: "0.0 bar", flow: 0, seal: 0, lever: 0, tire: 1, power: 0, heat: 0, check: 0, status: "收纳中" } },
        { zh: ["干燥存放，电池定期补电", "放在干燥阴凉处；锂电池款每 2–3 个月补一次电，别亏电存放，下次应急才打得动。"],
          en: ["Store dry, top up battery", "Store cool and dry. Recharge lithium models every 2–3 months so they're ready when you need them."],
          view: { needle: -110, readout: "0.0 bar", flow: 0, seal: 0, lever: 0, tire: 1, power: 0, heat: 0, check: 1, status: "收纳完成 ✓" } },
      ],
    },
  ];

  var guide = { index: 0, step: 0, lang: "zh", playing: false, timer: null };

  var tabs = $("guide-tabs");
  GUIDES.forEach(function (g, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "guide-tab" + (i === 0 ? " active" : "");
    b.textContent = g.tab.zh;
    b.setAttribute("role", "tab");
    b.addEventListener("click", function () {
      stopPlay();
      guide.index = i; guide.step = 0;
      tabs.querySelectorAll(".guide-tab").forEach(function (el, j) {
        el.classList.toggle("active", j === i);
      });
      renderStep();
    });
    tabs.appendChild(b);
  });

  function renderStep() {
    var g = GUIDES[guide.index];
    var s = g.steps[guide.step];
    var text = s[guide.lang];
    $("step-count").textContent = "STEP " + (guide.step + 1) + " / " + g.steps.length;
    $("step-title").textContent = text[0];
    $("step-desc").textContent = text[1];
    $("step-dots").innerHTML = g.steps.map(function (_, i) {
      return '<span class="dot' + (i <= guide.step ? " on" : "") + '"></span>';
    }).join("");
    $("btn-prev").disabled = guide.step === 0;
    $("btn-next").disabled = guide.step === g.steps.length - 1;

    var v = s.view;
    $("svg-needle").style.transform = "rotate(" + v.needle + "deg)";
    $("svg-readout").textContent = v.readout;
    $("svg-flow").classList.toggle("on", !!v.flow);
    $("svg-seal").classList.toggle("tight", !!v.seal);
    $("svg-lever").classList.toggle("locked", !!v.lever);
    $("svg-tire").style.transform = "scale(" + v.tire + ")";
    $("svg-power").classList.toggle("on", !!v.power);
    $("svg-heat").setAttribute("opacity", v.heat ? "1" : "0");
    $("svg-check").setAttribute("opacity", v.check ? "1" : "0");
    $("svg-status").textContent = v.status;
  }
  function stopPlay() {
    guide.playing = false;
    clearInterval(guide.timer);
    $("btn-play").textContent = guide.lang === "zh" ? "▶ 播放" : "▶ Play";
  }
  $("btn-play").addEventListener("click", function () {
    if (guide.playing) { stopPlay(); return; }
    var g = GUIDES[guide.index];
    if (guide.step >= g.steps.length - 1) guide.step = 0;
    guide.playing = true;
    $("btn-play").textContent = guide.lang === "zh" ? "⏸ 暂停" : "⏸ Pause";
    renderStep();
    guide.timer = setInterval(function () {
      if (guide.step >= g.steps.length - 1) { stopPlay(); return; }
      guide.step += 1;
      renderStep();
      if (guide.step >= g.steps.length - 1) stopPlay();
    }, 2600);
  });
  $("btn-replay").addEventListener("click", function () {
    stopPlay(); guide.step = 0; renderStep();
  });
  $("btn-prev").addEventListener("click", function () {
    stopPlay(); if (guide.step > 0) guide.step -= 1; renderStep();
  });
  $("btn-next").addEventListener("click", function () {
    stopPlay();
    if (guide.step < GUIDES[guide.index].steps.length - 1) guide.step += 1;
    renderStep();
  });
  $("btn-lang").addEventListener("click", function () {
    guide.lang = guide.lang === "zh" ? "en" : "zh";
    $("btn-lang").textContent = guide.lang === "zh" ? "EN" : "中文";
    tabs.querySelectorAll(".guide-tab").forEach(function (el, i) {
      el.textContent = GUIDES[i].tab[guide.lang];
    });
    stopPlay();
    renderStep();
  });

  /* ---------- FAQ ---------- */
  var FAQ = [
    ["充不进气 / 一直漏气，怎么排查？",
     "<ol><li>气嘴有没有推到底、锁紧扳手有没有压下——这是最常见的原因。</li>" +
     "<li>法式气嘴先拧松顶部小螺母；英式气嘴确认转接头用对。</li>" +
     "<li>听漏气声定位：气嘴处漏多半是密封圈老化/有沙粒，擦净或更换密封圈。</li>" +
     "<li>软管接头处漏气，检查螺纹是否拧紧、垫圈是否丢失。</li>" +
     "<li>以上都正常仍充不进，可能是轮胎气门芯损坏，先换气门芯再判断泵的问题。</li></ol>"],
    ["数显胎压和实际差很多，是虚标吗？",
     "充气过程中数显读的是管路压力，会比轮胎真实压力偏高，停机静置 10 秒后的读数才接近真实值。" +
     "另外不同气压表之间有 ±0.1 bar 左右的正常偏差。判断标准：以车门框标注胎压为准，" +
     "用同一支表前后对比；若静置读数与靠谱的胎压计差超过 0.3 bar，再联系售后核对。"],
    ["气嘴不匹配怎么办？",
     "先分清你的气门嘴类型：汽车/电动车多为美式（Schrader，粗螺纹），公路车多为法式（Presta，细长带小螺母），" +
     "老式自行车有英式。选购时看产品页标注的兼容类型；已买错的，多数可加转接头解决，" +
     "但转接头会增加漏气点，高压骑行泵建议直接选对应快接头的型号。"],
    ["连续使用发热、自动停机，正常吗？",
     "正常。便携泵是间歇工作制，压缩空气必然产热，泵头和机身升温是物理规律。" +
     "触发过热停机后等机身冷却再继续，不要立刻反复重启。异常信号是：刚启动几十秒就停机、" +
     "有焦糊味、声音明显卡滞——出现这些请停用并联系售后。"],
    ["存放和电池保养要注意什么？",
     "<ul><li>干燥阴凉处存放，软管别硬折，气嘴防尘。</li>" +
     "<li>锂电池款每 2–3 个月补电一次，避免亏电存放；长期不用保持约半电。</li>" +
     "<li>车载款别长期暴晒在仪表台上，高温伤电池和密封圈。</li>" +
     "<li>水族增氧泵停用时先拔气管再断电，防止虹吸倒灌。</li></ul>"],
  ];
  $("faq-list").innerHTML = FAQ.map(function (item, i) {
    return '<div class="faq-item"><button type="button" class="faq-q" aria-expanded="false">' +
      "<span>" + esc(item[0]) + '</span><span class="chev">▾</span></button>' +
      '<div class="faq-a"><div>' + item[1] + "</div></div></div>";
  }).join("");
  $("faq-list").querySelectorAll(".faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.parentElement;
      var body = item.querySelector(".faq-a");
      var open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      body.style.maxHeight = open ? body.scrollHeight + "px" : "0";
    });
  });

  renderCatalog();
  renderCompare();
  renderStep();
})();
