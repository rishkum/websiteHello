(function () {
  var root = document.documentElement, btn = document.getElementById("edition");
  function label() { btn.textContent = root.dataset.theme === "paper" ? "Terminal edition" : "Paper edition"; }
  btn.addEventListener("click", function () {
    root.dataset.theme = root.dataset.theme === "paper" ? "terminal" : "paper";
    try { localStorage.setItem("edition", root.dataset.theme); } catch (e) {}
    label();
  });
  label();

  // Fit the name to the page width, whichever serif this computer has
  var name = document.querySelector(".name");
  function fit() {
    name.style.fontSize = "";
    var size = parseFloat(getComputedStyle(name).fontSize), room = document.querySelector(".hero").clientWidth;
    name.style.fontSize = Math.floor(size * room / name.offsetWidth * 0.985) + "px";
  }
  if (name) { fit(); window.addEventListener("resize", fit); }

  var ai = document.getElementById("ai"), ask = document.getElementById("ask");
  if (!ai) return;
  var $ = function (id) { return document.getElementById(id); }, SLOPE = 0.8;
  // Quantity and price both run 0 to 100
  var X = function (q) { return 40 + q * 3.74; }, Y = function (p) { return 260 - p * 2.45; };
  function set(el, o) { for (var k in o) el.setAttribute(k, o[k]); }
  // Draw p = a + b*q, clipped to the 0-100 box; returns its right-hand end
  function line(el, a, b) {
    var at = function (p) { return (p - a) / b; };
    var q0 = Math.max(0, Math.min(at(0), at(100))), q1 = Math.min(100, Math.max(at(0), at(100)));
    set(el, { x1: X(q0), y1: Y(a + b * q0), x2: X(q1), y2: Y(a + b * q1) });
    return { x: X(q1), y: Y(a + b * q1) };
  }
  function quip(s, d) {
    if (s > 75 && d > 75) return "Everyone has a dashboard. Nobody has checked one.";
    if (s > 75) return "Analysis just got cheaper. Checking it did not.";
    if (d > 75) return "Everything is urgent. Analysts name their price.";
    if (s < 25 && d < 25) return "A quiet market. Someone may finally write documentation.";
    if (s < 25) return "Back to writing it by hand, like it's 2019.";
    if (d < 25) return "No meetings booked. Enjoy the slack in the economy.";
    return "An unremarkable equilibrium. Economists everywhere relax.";
  }
  function draw(moved) {
    var s = +ai.value, d = +ask.value, D = 70 + 0.4 * d, S = 40 - 0.4 * s;
    var q = (D - S) / (2 * SLOPE), p = D - SLOPE * q;
    var de = line($("demand"), D, -SLOPE), se = line($("supply"), S, SLOPE);
    ["x1", "y1", "x2", "y2"].forEach(function (k) {
      $("dgrab").setAttribute(k, $("demand").getAttribute(k)); $("sgrab").setAttribute(k, $("supply").getAttribute(k));
    });
    set($("dlab"), { x: de.x - 6, y: de.y - 14 });
    set($("slab"), { x: se.x - 18, y: se.y + 26 });
    set($("haloc"), { cx: X(q), cy: Y(p) });
    set($("spectrum"), { gradientTransform: "translate(" + (d - s) * 2 + " " + (s + d - 100) * 1.5 + ")" });
    set($("eq"), { cx: X(q), cy: Y(p) });
    set($("guide"), { d: "M40 " + Y(p) + "H" + X(q) + "V260" });
    if (moved) $("readout").textContent = "P* = " + p.toFixed(0) + ", Q* = " + q.toFixed(0) + ". " + quip(s, d);
  }
  [ai, ask].forEach(function (i) { i.addEventListener("input", function () { draw(true); }); });
  draw(false);

  // Drag a curve directly. Sliders stay as the keyboard and screen-reader route.
  var svg = document.querySelector(".market svg");
  function at(e) {
    var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    pt = pt.matrixTransform(svg.getScreenCTM().inverse());
    return { q: (pt.x - 40) / 3.74, p: (260 - pt.y) / 2.45 };
  }
  function drag(grab, input, value) {
    var offset = null;
    grab.addEventListener("pointerdown", function (e) {
      e.preventDefault(); grab.setPointerCapture(e.pointerId); offset = input.value - value(at(e));
    });
    grab.addEventListener("pointermove", function (e) {
      if (offset === null) return;
      input.value = value(at(e)) + offset; draw(true);
    });
    ["pointerup", "pointercancel"].forEach(function (n) { grab.addEventListener(n, function () { offset = null; }); });
  }
  drag($("dgrab"), ask, function (m) { return (m.p + SLOPE * m.q - 70) / 0.4; });
  drag($("sgrab"), ai, function (m) { return (40 - m.p + SLOPE * m.q) / 0.4; });
})();
