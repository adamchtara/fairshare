/* Phone tabs: show one section at a time */
function pickTab(name) {
  $("#app").dataset.tab = name;
  document
    .querySelectorAll(".bottom button")
    .forEach((b) => b.setAttribute("aria-current", String(b.dataset.tab === name)));
  window.scrollTo(0, 0);
}
document
  .querySelectorAll(".bottom button")
  .forEach((b) => (b.onclick = () => pickTab(b.dataset.tab)));
pickTab("mine");
