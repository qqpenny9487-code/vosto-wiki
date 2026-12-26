/* =====================================================================
   app.js － 人物關係圖
   ---------------------------------------------------------------------
   【怎麼放到角色頁】
   在角色頁（例如 an.html）想出現關係圖的地方，放這兩行：

       <div class="rm" data-center="an"></div>
       <script src="app.js"></script>

   data-center 寫誰的 id，誰就是這一頁的「中心主角」。
   這一頁會自動畫出：中心主角 ＋ 所有跟他有寫關係線的人。
   每個角色頁共用同一個 app.js，資料只要在這裡寫一次。

   【點了會發生什麼】
   ・點「其他人」的頭像     → 顯示他對中心主角的心聲（他 → 中心 那一行的 voice）
   ・點「中心主角」的頭像   → 顯示他自己的話（quote），下面出現名字按鈕，
                              選一個人就顯示中心主角對那個人的心聲（中心 → 那人 的 voice）
   ・點線上的彩色標籤       → 顯示這兩人的關係介紹（那一行的 text）
   ・點空白處或按 Esc       → 取消
   ===================================================================== */
(function () {

  /* ===================================================================
     資料區：想改內容、新增人物，只要改這裡
     =================================================================== */

  // 頭像資料夾，位置是「相對於角色頁」。
  // ※ 原本寫的是 "imahes-c/"，如果你的資料夾其實叫 images-c，記得改成一樣的名字。
  var IMG_DIR = "imahes-c/";

  var HINT = "點人物的頭像聽他的心聲，點線上的標籤看兩人的關係。點空白處取消。";

  /* 編輯模式
     true  = 寫資料時用：沒寫的地方會顯示「還沒寫：要在哪一行填什麼」，資料打錯會出現 ⚠
     false = 給訪客看：沒寫的地方不會出現提示，會自動用別的內容補上（順序如下）

     點頭像、聽 A 對 B 的心聲時，程式會依序找：
       1. A → B 的 voice（心聲）
       2. A → B 的 text（關係介紹）
       3. B → A 的 text（從對方那邊寫的關係介紹）
       4. 都沒有 → 顯示下面的 SILENT（沉默）
     所以沒什麼話想說的關係，只寫 label 和 text 就好，voice 可以整個不寫。 */
  var EDIT_MODE = false;

  // 什麼都沒寫時顯示的「沉默」
  var SILENT = "「……」";

  // 可以用的顏色名字（也可以直接寫 "#ff8800" 這種色碼）
  var COLORS = {
    blue: "#1E88E5", green: "#3A8F1E", pink: "#E8506B", orange: "#E8730C",
    purple: "#8E5CD9", gray: "#8A929C", yellow: "#E0B000"
  };

  /* ① 人物
     id    ：代號（不能重複，建議跟角色頁檔名一樣，例如 an）
     name  ：顯示在名牌上的名字
     img   ：頭像圖片的檔名（放在 IMG_DIR 資料夾）。沒寫或找不到圖，就改顯示名字的第一個字
     ch    ：想用別的字代替「名字第一個字」時才寫（可不填）
     warm  ：true = 米黃色頭像底色（可不填）
     quote ：這個人「自己的話」。在他自己的頁面點他本人時顯示（可不填） */
  var PEOPLE = [
    /* 體制內 */
    { id: "si",   name: "白雪惜",   img: "si.png" },
    { id: "an",   name: "安斯艾爾", img: "an.png", quote: "「糟糕透頂的腐爛。」" },
    { id: "wu",   name: "巫希良",   img: "M.jpg" },
    { id: "loww", name: "洛雯",     img: "M.jpg" },
    { id: "la",   name: "溫樂僮",   img: "M.jpg" },
    { id: "fa",   name: "澤凡",     img: "fa.png", quote:"保護民眾是我的職責。" },
    { id: "mon",  name: "孟玳卿",   img: "mon.png" },
    /* 居民區（米黃色頭像） */
    { id: "six",     name: "沈六",     img: "six.png", warm: true },
    { id: "kan",     name: "凱內爾姆", img: "ken.png", warm: true },
    { id: "xue",     name: "薛關瓷",   img: "xue.png", warm: true },
    { id: "chu",     name: "崔塵",     img: "cui.png", warm: true },
    { id: "yi",      name: "澺雙",     img: "yi.png",  warm: true },
    { id: "fezola",  name: "菲佐拉",   img: "M.jpg",   warm: true },
    { id: "verzone", name: "維佐尼",   img: "M.jpg",   warm: true },
    /* 其他組 */
    { id: "drang",     name: "僅楠",   img: "jin.png" },
    { id: "wa",        name: "蔚曲",   img: "M.jpg" },
    { id: "bai",       name: "白琰程", img: "bai.png" },
    { id: "two",       name: "十二",   img: "M.jpg" },
    { id: "none-name", name: "白宸湊", img: "M.jpg" },
    { id: "taon", name: "衷先生", img: "M.jpg" },
    { id: "dan", name: "徐丹宴", img: "M.jpg" },
    { id: "cian", name: "向阡豫", img: "M.jpg" },
  ];

  /* ② 關係線：一行 = 一個「方向」，方向是 from → to
     from  ：誰（說話的人）
     to    ：對誰
     label ：線上的短標籤
     color ：blue / green / pink / orange / purple / gray / yellow（或 "#ff8800"）
     voice ：from 對 to 的心聲（from 心裡怎麼看 to）。點頭像時顯示。可不填
     text  ：這段關係的介紹。點線上的標籤時顯示。可不填
     bend  ：彎曲程度（可不填）。不填 = 程式自動找一條「不穿過頭像、不壓到別條線和標籤」的彎法。
             只有自動的結果你不滿意時才填，例如 bend: 120（數字越大越彎，正負決定往哪一邊彎）

     兩個人互相有感覺，就寫兩行（A → B 一行、B → A 一行），
     兩條線會自動往不同邊彎，不會疊在一起。

     -------------------------------------------------------------------
     【教學】幫一個還沒寫過的人（例如巫希良 wu）加上關係
     -------------------------------------------------------------------
     第 1 步：確認他在上面的 PEOPLE 裡（wu 已經有了）。

     第 2 步：想清楚「方向」，一個方向寫一行。
       假設巫希良跟安斯艾爾是上司與部下：
         巫希良 → 安斯艾爾：巫希良怎麼看安斯艾爾
         安斯艾爾 → 巫希良：安斯艾爾怎麼看巫希良
       就在下面 LINKS 裡加兩行：

       { from: "wu", to: "an", label: "上司", color: "gray",
         voice: "巫希良心裡對安斯艾爾說的話",
         text:  "從巫希良這邊看，這段關係是怎麼回事" },
       { from: "an", to: "wu", label: "部下", color: "gray",
         voice: "安斯艾爾心裡對巫希良說的話",
         text:  "從安斯艾爾這邊看，這段關係是怎麼回事" },

       ※ 每一行最後都要有逗號「,」，最後一行有沒有都可以。
       ※ 文字要放在 " " 裡面。文字裡想換行，就寫 \n。
       ※ voice 不用自己加「」，程式會自動加上。

     第 3 步：寫好之後，這兩個人的頁面都會自動更新：
       ・an 的頁面會多出巫希良
       ・wu 的頁面（data-center="wu"）會出現安斯艾爾
       因為每一頁都是去 LINKS 裡找「from 或 to 是自己」的行。

     第 4 步：做巫希良自己的角色頁：
       複製 an.html，改名 wu.html，把 data-center="an" 改成 data-center="wu"。

     第 5 步：打開頁面點點看。
       哪裡沒寫，框框裡會直接告訴你「要在哪一行填什麼」。
       代號打錯（例如 to: "wuu"），框框會出現 ⚠ 提醒你是第幾條。
     =================================================================== */
  var LINKS = [
    /* ===== 安斯艾爾 ===== */
    { from: "an", to: "si",  label: "下屬",       color: "blue",
      voice: "可以使用的棋子",
      text: "白雪惜是他的下屬。起初十分厭惡，後來漸漸接納，喜歡逗弄他。" },
    { from: "an", to: "kan", label: "客戶・情報", color: "green",
      voice: "",
      text: "在凱內爾姆（萬事通）身上吃了一些癟。現在替他提供各方面素質良好的軍人當客戶，對方則回報情報。" },
    { from: "an", to: "fa",  label: "竹馬",       color: "pink",
      voice: "",
      text: "從小到大的竹馬朋友，默默地愛慕著他，卻遭聯邦強迫抹殺對方。" },
    { from: "an", to: "mon", label: "好友之子",   color: "orange",
      voice: "",
      text: "好朋友的養子。目前被對方憎恨著，不知道該用什麼表情去面對。" },

    /* ===== 澤凡 ===== */
    { from: "fa", to: "mon", label: "養子",     color: "orange",
      text: "孟玳卿是他的養子，給予高度的支持。" },
    { from: "fa", to: "an", label: "竹馬",     color: "",
      text: "從小到大的玩伴，最重要的朋友。" },
    
    /* ===== 崔塵 ===== */
    { from: "chu", to: "an", label: "朋友", color: "purple", voice: "冒險過的夥伴" },
    { from: "an", to: "chu", label: "朋友", color: "purple", voice: "冒險過但自戀的山羊" },
    { from: "chu", to: "wa", label: "初遇", color: "gray",   voice: "第一次遇到龍" },
    
    /* ===== 孟玳卿 ===== */
    { from: "mon", to: "fa", label: "養父",     color: "orange",
      text: "尊敬、崇拜，並且選擇了相同的職業「警察」。" },
    
    /* ===== 沈六 ===== */
    { from: "six", to: "kan", label: "伴侶", color: "#fcafa2",
         voice: "好喜歡你",
         text:  "相識於大學期間，全心全意的喜歡著伴侶" },
    { from: "kan", to: "six", label: "伴侶", color: "#fcafa2",
         voice: "喜歡小爺？",
         text:  "已經是社會人士的凱，看著伴侶對自己這麼上心與喜愛，內心感到興奮。" },
    { from: "six", to: "taon", label: "一面之緣", color: "gray",
         text:  "分手前，這個人安慰了我。" },
    
    /* ===== 白雪惜 ===== */
    { from: "si", to: "cian", label: "表弟", color: "gray", text:"手足之間較長打鬧與玩樂的人" },
    { from: "si", to: "dan", label: "堂姊", color: "green", text:"久沒見面的姐姐，但彼此關系也很好" },
    
    /* ===== 薛關瓷 ===== */
    { from: "xue", to: "drang", label: "朋友・兄弟", color: "gray" },
    { from: "drang", to: "xue", label: "執著在意的人", color: "green", text:"每一世都干涉對方的生活" },
    
    /* ===== 巫希良 ===== */
    { from: "wu", to: "bai", label: "同事", color: "yellow" , text:"有點煩人、熱情的同事，有才華、佩服他、特別的素材"},
    { from: "bai", to: "wu", label: "同事", color: "yellow", text:"有才華、利索的同事，很安靜，想看他其他反應" },
    
    /* ===== 澺雙 ===== */
    { from: "an", to: "yi", label: "朋友", color: "purple", voice: "溫柔的人類" },
    { from: "yi", to: "bai", label: "朋友", color: "purple", voice: "有點可怕，但很厲害", text:"無" },
    { from: "bai", to: "yi", label: "朋友", color: "purple",   voice: "同病相憐" , text:"竟然有辦法保持率真的模樣，神奇的人類，多加照看吧" },
    
    /* ===== 溫樂僮 ===== */
    { from: "la", to: "loww", label: "夥伴", color: "purple", text:"95%的適配度使他們合作無間"},
    { from: "loww", to: "la", label: "夥伴", color: "purple", text:"95%的適配度使他們合作無間" },
    
    /* ===== 非佐拉 ===== */
    { from: "fezola", to: "verzone", label: "哥哥", color: "purple", text:"過度的依賴" },
    { from: "verzone", to: "fezola", label: "弟弟", color: "purple", text:"作為他的經紀人將一切打理的井井有條" },

  ];

  /* ===================================================================
     以下是程式，可以先不用動
     =================================================================== */
  var NS = "http://www.w3.org/2000/svg";
  var W = 1000, H = 700;               // 舞台的固定座標，會自動縮放到頁面寬度
  var byId = {}, PROBLEMS = [];

  PEOPLE.forEach(function (p) {
    if (byId[p.id]) PROBLEMS.push("PEOPLE 裡有兩個人的 id 都是 \"" + p.id + "\"");
    byId[p.id] = p;
  });
  LINKS.forEach(function (L, n) {
    var where = "LINKS 第 " + (n + 1) + " 條（" + L.from + " → " + L.to + "）";
    if (!byId[L.from]) PROBLEMS.push(where + "：from \"" + L.from + "\" 在 PEOPLE 裡找不到");
    if (!byId[L.to])   PROBLEMS.push(where + "：to \"" + L.to + "\" 在 PEOPLE 裡找不到");
    if (L.color && !COLORS[L.color] && L.color.charAt(0) !== "#") PROBLEMS.push(where + "：沒有 \"" + L.color + "\" 這個顏色");
  });

  PROBLEMS.forEach(function (m) { if (window.console) console.warn("[人物關係圖] " + m); });

  function has(s) { return typeof s === "string" && s.trim() !== ""; }
  function colorOf(c) { return COLORS[c] || c || COLORS.gray; }
  function quoteIt(s) { return /^[「『“"]/.test(s) ? s : "「" + s + "」"; }
  function avColor(p) { return p.warm ? "#C7922E" : "#3E9AAE"; }
  function findLink(f, t) { for (var i = 0; i < LINKS.length; i++) if (LINKS[i].from === f && LINKS[i].to === t) return LINKS[i]; return null; }
  function missing(f, t, field) {   // 沒寫的時候，告訴你要去哪裡寫
    if (!findLink(f, t)) return "（還沒寫：LINKS 裡還沒有 from: \"" + f + "\", to: \"" + t + "\" 這一行）";
    return "（還沒寫：在 LINKS 裡 from: \"" + f + "\", to: \"" + t + "\" 那一行填上 " + field + "）";
  }
  /* A 對 B 想說的話：照順序找第一個有寫的（順序寫在上面 EDIT_MODE 的說明裡） */
  function saying(f, t) {
    var L = findLink(f, t), R = findLink(t, f), lab = (L && L.label) || "";
    var tail = lab ? "・" + lab : "";
    if (L && has(L.voice)) return { kind: "對 " + byId[t].name + " 的心聲" + tail, text: quoteIt(L.voice) };
    if (EDIT_MODE) return { kind: "對 " + byId[t].name + " 的心聲" + tail, text: missing(f, t, "voice"), hint: true };
    if (L && has(L.text)) return { kind: "與 " + byId[t].name + " 的關係" + tail, text: L.text };
    if (R && has(R.text)) return { kind: "與 " + byId[t].name + " 的關係" + tail, text: R.text };
    return { kind: "對 " + byId[t].name + " 的心聲" + tail, text: SILENT };
  }
  function svgEl(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  /* 弧線：A → B。方向相反時法線也相反，所以同樣的 bend 會自動彎到另一邊。
     線的起點和終點會落在頭像圓框上「朝著彎的方向」的位置，彎很大時也會從頭像邊緣出發 */
  function arc(A, B, bend) {
    var dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var cx = (A.x + B.x) / 2 + nx * bend, cy = (A.y + B.y) / 2 + ny * bend;
    function edge(P, r) { var ex = cx - P.x, ey = cy - P.y, el = Math.hypot(ex, ey) || 1; return [P.x + ex / el * r, P.y + ey / el * r]; }
    var s = edge(A, A.size / 2 + 4), e = edge(B, B.size / 2 + 12);
    var pts = [];
    for (var i = 1; i < 24; i++) {          // 沿著線取點，用來檢查有沒有撞到東西
      var t = i / 24, u = 1 - t;
      pts.push([u * u * s[0] + 2 * u * t * cx + t * t * e[0], u * u * s[1] + 2 * u * t * cy + t * t * e[1]]);
    }
    return { d: "M" + s[0] + " " + s[1] + " Q" + cx + " " + cy + " " + e[0] + " " + e[1],
             mx: (s[0] + 2 * cx + e[0]) / 4, my: (s[1] + 2 * cy + e[1]) / 4, pts: pts, s: s, e: e };
  }

  /* 文字寬度（估算）：中文字算 1 格，英數字算半格 */
  function textW(s, px) { var w = 0; for (var i = 0; i < s.length; i++) w += s.charCodeAt(i) > 255 ? px : px * 0.6; return w; }

  /* 自動避開：試很多種彎法，幫每一種打分數（撞到越多分數越高），挑分數最低的
     ・穿過別人的頭像或名牌   → 扣很多分
     ・標籤壓到頭像或別的標籤 → 扣很多分
     ・跟已經畫好的線疊在一起 → 扣分
     ・跑出畫面               → 扣分
     ・彎得越誇張             → 扣一點點分（所以沒撞到時，會選最自然的那條） */
  var BENDS = [0, 40, 70, 100, 140, 180, 230, 280, 340];
  function bestArc(L, pos, placed, tags, prefer) {
    var A = pos[L.from], B = pos[L.to], tagW = textW(L.label || "？", 13) + 32, best = null;
    var obstacles = [];
    Object.keys(pos).forEach(function (id) {
      var q = pos[id], self = id === L.from || id === L.to;
      obstacles.push({ x: q.x, y: q.y, r: q.size / 2 + 12, self: self });     // 頭像
      obstacles.push({ x: q.x, y: q.y + q.size / 2 + 6, r: 42, self: self });  // 名牌
    });
    var tries = [prefer];
    BENDS.forEach(function (b) { if (b) tries.push(b, -b); });
    tries.forEach(function (bend) {
      var k = arc(A, B, bend), score = Math.abs(bend - prefer) * 0.4;
      k.pts.forEach(function (p) {
        obstacles.forEach(function (o) {
          if (o.self) return;
          var d = Math.hypot(p[0] - o.x, p[1] - o.y);
          if (d < o.r) score += 300 + (o.r - d) * 20;
        });
        if (p[0] < 20 || p[0] > W - 20 || p[1] < 20 || p[1] > H - 20) score += 200;
        placed.forEach(function (other) {
          other.forEach(function (q) { if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 16) score += 25; });
        });
      });
      [[A, k.s], [B, k.e]].forEach(function (pe) {   // 線的頭尾不要戳在名牌上
        var P = pe[0], p = pe[1];
        if (Math.abs(p[0] - P.x) < 50 && p[1] > P.y + P.size / 2 - 22) score += 250;
      });
      var tb = { x1: k.mx - tagW / 2 - 4, x2: k.mx + tagW / 2 + 4, y1: k.my - 18, y2: k.my + 18 };
      obstacles.forEach(function (o) {   // 標籤不要壓到任何頭像（包含線兩端的人）
        var nx = Math.max(tb.x1, Math.min(o.x, tb.x2)), ny = Math.max(tb.y1, Math.min(o.y, tb.y2));
        if (Math.hypot(nx - o.x, ny - o.y) < o.r - 4) score += 400;
      });
      tags.forEach(function (t) {
        if (tb.x1 < t.x2 && tb.x2 > t.x1 && tb.y1 < t.y2 && tb.y2 > t.y1) score += 400;
      });
      if (!best || score < best.score) { best = k; best.score = score; best.box = tb; }
    });
    return best;
  }

  function build(root, bi) {
    var center = root.getAttribute("data-center");
    root.innerHTML =
      '<div class="rm-wrap"><div class="rm-stage"><svg class="rm-lines" aria-hidden="true"><defs></defs></svg></div></div>' +
      '<div class="rm-box" aria-live="polite"><div class="rm-plate"></div><div class="rm-kind"></div>' +
      '<div class="rm-text"></div><div class="rm-options"></div></div>';
    var wrap = root.querySelector(".rm-wrap"), stage = root.querySelector(".rm-stage");
    var svg = root.querySelector(".rm-lines"), defs = svg.querySelector("defs");
    var dlg = root.querySelector(".rm-box"), elPlate = root.querySelector(".rm-plate"), elKind = root.querySelector(".rm-kind");
    var elText = root.querySelector(".rm-text"), elOpts = root.querySelector(".rm-options");

    function show(o) {
      elPlate.textContent = o.plate || "";
      elKind.textContent = o.kind || "";
      elText.textContent = o.text;
      elText.className = "rm-text" + (o.hint ? " rm-hint" : "");
      elOpts.replaceChildren.apply(elOpts, o.options || []);
      if (o.c) dlg.style.setProperty("--c", o.c); else dlg.style.removeProperty("--c");
    }
    function hintText() { return PROBLEMS.length && EDIT_MODE ?"⚠ 資料有問題：\n・" + PROBLEMS.join("\n・") + "\n\n" + HINT : HINT; }

    if (!byId[center]) {
      wrap.style.display = "none";
      show({ text: "找不到角色「" + center + "」：請確認 data-center 寫的代號有在 PEOPLE 裡。", hint: true });
      return;
    }

    /* 這一頁要出現誰：中心主角 + 跟他有關係線的人 */
    var ids = [center];
    LINKS.forEach(function (L) {
      var o = L.from === center ? L.to : (L.to === center ? L.from : null);
      if (o && byId[o] && ids.indexOf(o) < 0) ids.push(o);
    });
    if (ids.length === 1) {
      wrap.style.display = "none";
      show({ text: byId[center].name + " 目前還沒有關係線。到 app.js 的 LINKS 加一行 from 或 to 是 \"" + center + "\" 的就會出現。", hint: true });
      return;
    }
    var links = LINKS.filter(function (L) { return L.from !== L.to && ids.indexOf(L.from) >= 0 && ids.indexOf(L.to) >= 0; });

    /* 排位置：中心在中間，其他人繞一圈 */
    var others = ids.slice(1), N = others.length, size = N > 8 ? 88 : (N > 6 ? 100 : 110), pos = {};
    pos[center] = { x: 500, y: 330, size: 140 };
    others.forEach(function (id, i) {
      var a = (-90 + (i + 0.5) * 360 / N) * Math.PI / 180;
      pos[id] = { x: 500 + 380 * Math.cos(a), y: 330 + 250 * Math.sin(a), size: size };
    });

    /* 畫人物 */
    var nodes = {};
    ids.forEach(function (id) {
      var p = byId[id], q = pos[id], ch = p.ch || p.name.charAt(0);
      var el = document.createElement("div");
      el.className = "rm-person" + (id === center ? " rm-center" : "") + (p.warm ? " rm-warm" : "");
      el.style.cssText = "left:" + q.x + "px; top:" + (q.y - q.size / 2) + "px; --size:" + q.size + "px";
      el.tabIndex = 0; el.setAttribute("role", "button"); el.setAttribute("aria-label", p.name);
      var av = document.createElement("div"); av.className = "rm-avatar";
      if (p.img) {
        var img = new Image(); img.alt = "";
        img.onerror = function () { img.remove(); av.textContent = ch; };   // 找不到圖 → 改顯示字
        img.src = IMG_DIR + p.img;
        av.appendChild(img);
      } else av.textContent = ch;
      var nm = document.createElement("span"); nm.className = "rm-name"; nm.textContent = p.name;
      el.appendChild(av); el.appendChild(nm);
      el.addEventListener("click", function (e) { e.stopPropagation(); focusPerson(id); });
      el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); focusPerson(id); } });
      stage.appendChild(el);
      nodes[id] = el;
    });

    /* 畫關係線與標籤 */
    var items = [], placed = [], tagBoxes = [];
    links.forEach(function (L, i) {
      var twoWay = links.some(function (M) { return M.from === L.to && M.to === L.from; });
      var k;
      if (typeof L.bend === "number") k = arc(pos[L.from], pos[L.to], L.bend);          // 有手動填 bend → 照你的
      else k = bestArc(L, pos, placed, tagBoxes, twoWay ? 42 : 28);                     // 沒填 → 自動避開
      placed.push(k.pts);
      var tw2 = textW(L.label || "？", 13) + 32;
      tagBoxes.push({ x1: k.mx - tw2 / 2 - 4, x2: k.mx + tw2 / 2 + 4, y1: k.my - 18, y2: k.my + 18 });
      var col = colorOf(L.color), mid = "rm-m" + bi + "-" + i;
      var m = svgEl("marker", { id: mid, viewBox: "0 0 10 10", refX: 6, refY: 5, markerWidth: 4, markerHeight: 4, orient: "auto" }, defs);
      svgEl("path", { d: "M0 0L10 5L0 10z", fill: col }, m);
      var line = svgEl("path", { "class": "rm-line", d: k.d, stroke: col, style: "color:" + col, "marker-end": "url(#" + mid + ")" }, svg);
      var hit = svgEl("path", { "class": "rm-hit", d: k.d }, svg);
      var tag = document.createElement("button");
      tag.type = "button";
      tag.className = "rm-tag" + (L.color === "yellow" ? " rm-dark" : "");
      tag.textContent = L.label || "？";
      tag.style.cssText = "left:" + k.mx + "px; top:" + k.my + "px; --c:" + col;
      tag.setAttribute("aria-label", byId[L.from].name + " 到 " + byId[L.to].name + "：" + (L.label || ""));
      stage.appendChild(tag);
      var it = { L: L, line: line, tag: tag, col: col };
      items.push(it);
      [hit, tag].forEach(function (n) { n.addEventListener("click", function (e) { e.stopPropagation(); focusLink(it); }); });
    });

    /* 高亮 */
    function highlight(personIds, its, selId, selColor) {
      root.classList.add("rm-focus");
      if (selColor) root.style.setProperty("--sel", selColor);
      ids.forEach(function (id) {
        nodes[id].classList.toggle("rm-hi", personIds.indexOf(id) >= 0);
        nodes[id].classList.toggle("rm-sel", id === selId);
      });
      items.forEach(function (it) {
        var on = its.indexOf(it) >= 0;
        it.line.classList.toggle("rm-hi", on); it.tag.classList.toggle("rm-hi", on);
      });
    }

    /* 點一般人物：他對中心主角的心聲 */
    function focusPerson(id) {
      if (id === center) return focusCenter();
      var p = byId[id], C = byId[center];
      var mine = items.filter(function (it) { return it.L.from === id || it.L.to === id; });
      var ppl = [id];
      mine.forEach(function (it) { [it.L.from, it.L.to].forEach(function (x) { if (ppl.indexOf(x) < 0) ppl.push(x); }); });
      highlight(ppl, mine, id, avColor(p));
      var s = saying(id, center);
      show({ plate: p.name, kind: s.kind, text: s.text, hint: s.hint, c: avColor(p) });
    }

    /* 點中心主角：自己的話，下面選一個人聽他對那個人的心聲 */
    function focusCenter(target) {
      var C = byId[center];
      var opts = others.map(function (id) {
        var p = byId[id], b = document.createElement("button");
        b.type = "button";
        b.className = (id === target ? "rm-on" : "") + (p.warm ? " rm-warm" : "");
        var dot = document.createElement("span"); dot.className = "rm-dot"; dot.textContent = p.ch || p.name.charAt(0);
        b.appendChild(dot); b.appendChild(document.createTextNode(p.name));
        b.addEventListener("click", function (e) { e.stopPropagation(); focusCenter(id); });
        return b;
      });
      if (!target) {
        var all = items.filter(function (it) { return it.L.from === center || it.L.to === center; });
        highlight(ids, all, center, avColor(C));
        var q = has(C.quote);
        show({ plate: C.name, kind: "中心主角・點下面的名字，聽他對那個人的心聲",
               text: q ? quoteIt(C.quote)
                       : (EDIT_MODE ? "（" + C.name + " 自己的話還沒寫：在 PEOPLE 裡他那一行加上 quote）"
                                    : "點下面的名字，聽" + C.name + "對那個人的心聲。"),
               hint: !q, c: avColor(C), options: opts });
      } else {
        var pair = items.filter(function (it) {
          return (it.L.from === center && it.L.to === target) || (it.L.from === target && it.L.to === center);
        });
        highlight([center, target], pair, center, avColor(C));
        var s = saying(center, target);
        show({ plate: C.name, kind: s.kind, text: s.text, hint: s.hint, c: avColor(C), options: opts });
      }
    }

    /* 點標籤：只亮這一條線，顯示關係介紹 */
    function focusLink(it) {
      var L = it.L, A = byId[L.from], B = byId[L.to], opts = [];
      highlight([L.from, L.to], [it], null, null);
      items.forEach(function (x) {
        if (x.L.from === L.to && x.L.to === L.from) {
          var b = document.createElement("button");
          b.type = "button";
          b.textContent = "看反方向：" + B.name + " → " + A.name;
          b.addEventListener("click", function (e) { e.stopPropagation(); focusLink(x); });
          opts.push(b);
        }
      });
      // 關係介紹沒寫時：編輯模式 → 提示；訪客模式 → 改顯示心聲，再沒有就只留標籤
      var text, hint = false;
      if (has(L.text)) text = L.text;
      else if (EDIT_MODE) { text = missing(L.from, L.to, "text"); hint = true; }
      else if (has(L.voice)) text = quoteIt(L.voice);
      else { text = A.name + " 與 " + B.name + "：" + (L.label || "（沒有更多說明）"); hint = true; }
      show({ plate: A.name + " → " + B.name, kind: "關係：" + (L.label || ""), text: text, hint: hint, c: it.col, options: opts });
    }

    function clearAll() {
      root.classList.remove("rm-focus");
      ids.forEach(function (id) { nodes[id].classList.remove("rm-hi", "rm-sel"); });
      items.forEach(function (it) { it.line.classList.remove("rm-hi"); it.tag.classList.remove("rm-hi"); });
      show({ text: hintText(), hint: true });
    }

    /* 縮放：舞台固定 1000×700，跟著頁面寬度縮放 */
    function fit() {
      var s = wrap.clientWidth / W;
      stage.style.transform = "scale(" + s + ")";
      wrap.style.height = (H * s) + "px";
    }
    if (window.ResizeObserver) new ResizeObserver(fit).observe(wrap); else window.addEventListener("resize", fit);
    fit();

    dlg.addEventListener("click", function (e) { e.stopPropagation(); });
    document.addEventListener("click", clearAll);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") clearAll(); });
    clearAll();
  }

  /* 樣式（自動加進頁面，不用另外寫 CSS） */
  function addStyle() {
    if (document.getElementById("rm-style")) return;
    var font = document.createElement("link");
    font.rel = "stylesheet";
    font.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&family=Noto+Serif+TC:wght@400;700&display=swap";
    document.head.appendChild(font);
    var st = document.createElement("style");
    st.id = "rm-style";
    st.textContent = [
      ".rm{max-width:1000px;margin:0 auto 20px;color:#2E3440;font-family:'Noto Sans TC',sans-serif;}",
      ".rm-wrap{position:relative;overflow:hidden;border-radius:16px;background:linear-gradient(#E3E7EC 1px,transparent 1px) 0 0/40px 40px,linear-gradient(90deg,#E3E7EC 1px,transparent 1px) 0 0/40px 40px,#fff;}",
      ".rm-stage{position:absolute;left:0;top:0;width:1000px;height:700px;transform-origin:0 0;}",
      ".rm-lines{position:absolute;left:0;top:0;width:1000px;height:700px;overflow:visible;pointer-events:none;}",
      ".rm-line{fill:none;stroke-width:4;stroke-linecap:round;transition:opacity .2s,stroke-width .2s;}",
      ".rm-hit{fill:none;stroke:transparent;stroke-width:20;pointer-events:stroke;cursor:pointer;}",
      ".rm-person{position:absolute;transform:translateX(-50%);text-align:center;cursor:pointer;transition:opacity .2s;outline:none;}",
      ".rm-avatar{width:var(--size);height:var(--size);margin:0 auto;border-radius:50%;overflow:hidden;background:#BFE0E6;border:6px solid #fff;box-sizing:border-box;box-shadow:0 4px 14px rgba(40,50,70,.12);display:flex;align-items:center;justify-content:center;font-size:calc(var(--size) * .36);font-weight:700;color:#5E6B75;transition:box-shadow .2s,transform .2s;}",
      ".rm-warm .rm-avatar{background:#F3DDB0;}",
      ".rm-avatar img{width:100%;height:100%;object-fit:cover;object-position:50% 0;display:block;}",
      ".rm-person:hover .rm-avatar,.rm-person:focus-visible .rm-avatar{transform:scale(1.05);}",
      ".rm-name{display:inline-block;position:relative;margin-top:-8px;padding:4px 14px;background:#fff;border-radius:10px;font-size:14px;font-weight:700;white-space:nowrap;box-shadow:0 2px 8px rgba(40,50,70,.12);}",
      ".rm-center .rm-name{font-size:16px;}",
      ".rm-tag{position:absolute;z-index:1;transform:translate(-50%,-50%);padding:4px 14px;border:none;border-radius:99px;background:var(--c);color:#fff;font:700 13px 'Noto Sans TC',sans-serif;white-space:nowrap;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.12);transition:opacity .2s,box-shadow .2s;}",
      ".rm-tag.rm-dark{color:#3A3000;}",
      ".rm-tag:hover,.rm-tag:focus-visible{outline:none;box-shadow:0 0 0 3px #fff,0 0 10px var(--c);}",
      ".rm-focus .rm-line:not(.rm-hi){opacity:.08;}",
      ".rm-focus .rm-tag:not(.rm-hi){opacity:.12;}",
      ".rm-focus .rm-person:not(.rm-hi){opacity:.25;}",
      ".rm-line.rm-hi{stroke-width:7;filter:drop-shadow(0 0 6px currentColor);}",
      ".rm-tag.rm-hi{z-index:2;box-shadow:0 0 0 3px #fff,0 0 14px var(--c);}",
      ".rm-person.rm-sel .rm-avatar{box-shadow:0 0 0 6px var(--sel),0 6px 20px rgba(40,50,70,.25);}",
      ".rm-box{position:relative;margin-top:32px;min-height:150px;box-sizing:border-box;background:#fff;border:2px solid var(--c,#3E9AAE);border-radius:16px;padding:28px 34px 20px;box-shadow:0 10px 30px rgba(40,50,70,.15);}",
      ".rm-plate{position:absolute;top:-20px;left:26px;padding:5px 22px;border-radius:10px;background:var(--c,#3E9AAE);color:#fff;font-weight:900;font-size:17px;letter-spacing:1px;box-shadow:0 3px 10px rgba(0,0,0,.15);}",
      ".rm-plate:empty,.rm-kind:empty,.rm-options:empty{display:none;}",
      ".rm-kind{font-size:13px;color:#6B7380;margin-bottom:4px;}",
      ".rm-text{font-family:'Noto Serif TC',serif;font-size:20px;line-height:1.8;white-space:pre-line;}",
      ".rm-text.rm-hint{font-family:'Noto Sans TC',sans-serif;font-size:16px;color:#6B7380;}",
      ".rm-options{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;}",
      ".rm-options button{min-height:44px;padding:0 18px;border-radius:22px;border:2px solid #CFE6EB;background:#fff;cursor:pointer;font:700 15px 'Noto Sans TC',sans-serif;color:#2E3440;display:flex;align-items:center;gap:8px;}",
      ".rm-options button:hover{border-color:#3E9AAE;}",
      ".rm-options button.rm-on{background:#3E9AAE;border-color:#3E9AAE;color:#fff;}",
      ".rm-dot{width:26px;height:26px;border-radius:50%;background:#BFE0E6;display:flex;align-items:center;justify-content:center;font-size:13px;color:#5E6B75;}",
      ".rm-warm .rm-dot{background:#F3DDB0;}",
      "@media (max-width:600px){.rm-box{padding:26px 18px 16px;}.rm-text{font-size:17px;}}"
    ].join("\n");
    document.head.appendChild(st);
  }

  function start() { addStyle(); document.querySelectorAll(".rm").forEach(build); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
