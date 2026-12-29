// Runs before the page draws, so the chosen look never flashes. Saved per device.
(function () {
  var look = "magazine";
  try { if (localStorage.getItem("look") === "newspaper") look = "newspaper"; } catch (e) { /* private mode */ }
  document.documentElement.setAttribute("data-look", look);
})();
