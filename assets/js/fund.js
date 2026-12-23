(function () {
  var box = document.getElementById("fund-game");
  if (!box) return;
  var $ = function (id) { return document.getElementById(id); };
  var w = $("fw"), f = $("ff"), b = $("fb"), START = 10, DAYS = 5;
  var X = function (d) { return 62 + d * 114; }, Y = function (v) { return 225 - v * 3; };
  function draw() {
    var W = +w.value, B = +b.value, r = 1 - 0.8 * f.value / 100, total = 0, d;
    for (d = 0; d < DAYS; d++) total += Math.pow(r, d);
    var out = 0, broke = 0, bars = "", line = "", cash;
    for (d = 1; d <= DAYS; d++) {
      out += W * Math.pow(r, d - 1) / total;
      cash = START + (B - START) * d / DAYS;
      if (!broke && out > cash + 1e-9) broke = d;
      bars += '<rect class="' + (out > cash + 1e-9 ? "bad" : "out") + '" x="' + (X(d - 1) + 12) + '" y="' + Y(out) + '" width="90" height="' + out * 3 + '"/>' +
        '<text x="' + (X(d - 1) + 59) + '" y="246" text-anchor="middle">Day ' + d + "</text>";
      line += (d === 1 ? "M" : "V") + (d === 1 ? X(0) + " " + Y(cash) : Y(cash)) + "H" + X(d);
    }
    var axis = [0, 20, 40, 60].map(function (v) { return '<text x="54" y="' + (Y(v) + 4) + '" text-anchor="end">' + v + "%</text>"; }).join("");
    $("fund-chart").innerHTML = axis + bars + '<path class="axis" d="M62 225H632"/><path class="cash" d="' + line + '"/>';
    $("fw-v").textContent = W + "% of the fund";
    $("fb-v").textContent = B + "% of the fund";
    $("ff-v").textContent = f.value < 25 ? "an orderly queue" : f.value < 60 ? "fairly spread out" : f.value < 90 ? "most want out early" : "stampede";
    $("fund-says").textContent = broke
      ? "The fund runs out of cash on day " + broke + "." + (W <= B ? " It had enough to pay everyone, just not soon enough. Timing matters." : " They wanted more than the whole buffer.")
      : (B - W < 6 ? "It survives, just. Somebody needs a sit-down." : "It survives. Nobody writes a report about it.");
    box.classList.toggle("broke", !!broke);
  }
  [w, f, b].forEach(function (i) { i.addEventListener("input", draw); });
  box.querySelectorAll("[data-w]").forEach(function (p) {
    p.addEventListener("click", function () { w.value = p.dataset.w; f.value = p.dataset.f; b.value = p.dataset.b; draw(); });
  });
  draw();
})();
