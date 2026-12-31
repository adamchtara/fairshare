/* Hook the extras into the main app */
const baseRender = render;
render = () => {
  baseRender();
  tagTasks("#tasks", of("task"));
  tagTasks(
    "#mine",
    of("task").filter((t) => t.owner === user),
  );
  const days = [...document.querySelectorAll("#days button")];
  days.forEach((b, i) => {
    const date = iso(new Date(month.getFullYear(), month.getMonth(), i + 1));
    b.classList.toggle(
      "free",
      SLOTS.some((s) => everyone(date, s)),
    );
  });
  if ($("#finder").open) finder();
  if ($("#day").open) dayList();
  if (!$("#app").hidden) {
    alerts();
    write(seenKey(), Date.now());
  }
};
const baseOpen = open;
open = async (color) => {
  const since = read(seenKey()); // read before the first redraw overwrites it
  await baseOpen(color);
  if (since) write(seenKey(), since);
  whatsNew();
};
document
  .querySelectorAll("[data-close]")
  .forEach((b) => (b.onclick = () => b.closest("dialog").close()));
