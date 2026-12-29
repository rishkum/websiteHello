// The work-laptop page. Unlocks the news in this browser only. Nothing is saved, so reloading locks it again.
(function () {
  "use strict";
  const $ = function (id) { return document.getElementById(id); };
  function el(tag, props) {
    const node = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) { if (k in node) node[k] = props[k]; else node.setAttribute(k, props[k]); });
    Array.prototype.slice.call(arguments, 2).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }
  const link = function (className, href, text) {
    return el("a", { className: className, href: /^https?:/.test(href) ? href : "#", target: "_blank", rel: "noopener noreferrer", textContent: text });
  };
  const text = function (tag, className, words) { return el(tag, { className: className, textContent: words }); };
  const bytes = function (b64) { return Uint8Array.from(atob(b64), function (c) { return c.charCodeAt(0); }); };

  function unlock(password) {
    const subtle = window.crypto && window.crypto.subtle;
    if (!subtle) return Promise.reject(new Error("Open this page with https."));
    return fetch("/news/news.json", { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("The news isn’t loading. Try again shortly.");
      return r.json();
    }).then(function (box) {
      return subtle.importKey("raw", new TextEncoder().encode(password.trim()), "PBKDF2", false, ["deriveKey"]).then(function (k) {
        return subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: bytes(box.salt), iterations: box.rounds }, k,
          { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
      }).then(function (k) {
        return subtle.decrypt({ name: "AES-GCM", iv: bytes(box.iv) }, k, bytes(box.data));
      }).then(function (data) { return JSON.parse(new TextDecoder().decode(data)); },
        function () { throw new Error("That password isn’t right."); });
    });
  }

  function short(words) { // whole sentences, up to about 300 letters
    let out = "";
    (words.match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g) || [words]).every(function (x) {
      if (out && out.length + x.length > 300) return false;
      out += x; return true;
    });
    return out;
  }
  function card(s, i) {
    const day = s.published.split("-").map(Number);
    const when = new Date(day[0], day[1] - 1, day[2]).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    return el("article", { className: "card c" + i % 4 },
      el("p", { className: "src" }, text("b", "", s.source), text("span", "", ", " + when)),
      text("p", "topic", s.topic),
      s.kind ? text("p", "src", s.kind) : null,
      s.big.kind === "number" ? text("p", "fig" + (s.big.text.length > 5 ? " long" : ""), s.big.text) : null,
      text("h2", "headline", s.title),
      s.summary ? text("p", "gist", short(s.summary)) : null,
      el("div", { className: "foot" }, link("read", s.url, s.paywalled ? "Read it with your " + s.source + " login" : "Read the original")));
  }

  function show(news) {
    const at = new Date(news.prepared_at);
    const old = Date.now() - at > 36 * 3600 * 1000;
    $("prepared").textContent = "Prepared " + at.toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", timeZone: "Europe/London" }) + "." +
      (old ? " This hasn’t updated lately." : "") + (news.failed.length ? " Not loaded: " + news.failed.join(", ") + "." : "");
    news.stories.forEach(function (s, i) { $("wall").appendChild(card(s, i)); });
    news.hacker_news.forEach(function (h) {
      $("hn").appendChild(el("li", { className: "hn-row" }, text("span", "fig", String(h.points)),
        el("div", {}, link("hn-title", h.url, h.title), link("talk", h.talk, h.comments + " comments" + (h.site ? ", " + h.site : "")))));
    });
    $("door").hidden = true; $("news").hidden = false; $("stories-h").focus();
  }

  $("open").addEventListener("submit", function (e) {
    e.preventDefault();
    $("problem").textContent = ""; $("go").disabled = true; $("go").textContent = "Opening…";
    unlock($("password").value).then(show).catch(function (x) { $("problem").textContent = x.message; $("password").select(); })
      .then(function () { $("go").disabled = false; $("go").textContent = "Open"; });
  });
})();
