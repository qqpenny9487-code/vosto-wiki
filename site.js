(function () {
  // ===== 新增角色，只要在這裡加一行 =====
  var GROUPS = [
    { name: "體制內", id: "pa", people: [
      ["白雪惜", "si"], ["安斯艾爾", "an"], ["巫希良", "wu"], ["洛雯・桑布瑞爾", "loww"],
      ["溫樂僮", "la"], ["澤凡", "fa"], ["孟玳卿", "mon"] ] },
    { name: "居民區", id: "pb", people: [
      ["沈六", "six"], ["凱內爾姆", "kan"], ["薛關瓷", "xue"], ["崔塵", "chu"],
      ["澺雙", "yi"], ["菲佐拉", "fezola"], ["維佐尼", "verzone"] ] },
    { name: "其他組", id: "pc", people: [
      ["僅楠", "drang"], ["蔚曲", "wa"], ["白琰程", "bai"], ["十二", "two"],
      ["白宸湊（本無名）", "none-name"]] }
  ];
  // ===== 以下不用動 =====

  var script = document.currentScript;
  var base = script.src.substring(0, script.src.lastIndexOf("/") + 1); // 網站根目錄

  var html = '<header><div id="cc"><img src="' + base + 'Character/imahes-c/trademark.png" alt="沃斯托">' +
    '<p>Vosto全域資料庫</p></div><nav><ul class="main-nav">' +
    '<li><a href="' + base + 'index.html">首頁</a></li>' +
    '<li class="m"><a href="' + base + 'index.html#a">角色</a><ul class="aa">';

  GROUPS.forEach(function (g) {
    html += '<li><a href="' + base + 'index.html#' + g.id + '">' + g.name + '</a><ul class="bb">';
    g.people.forEach(function (p) {
      html += '<li><a href="' + base + 'Character/' + p[1] + '.html">' + p[0] + '</a></li>';
    });
    html += '</ul></li>';
  });

  html += '</ul></li></ul></nav></header>';
  script.insertAdjacentHTML("beforebegin", html);
})();