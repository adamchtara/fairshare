/* Meeting time finder */
const nextDays = () =>
  [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return iso(d);
  });
const freeAt = (date, slot) =>
  new Set(
    of("free")
      .filter((f) => f.date === date && f.slot === slot)
      .map((f) => f.by),
  );
const everyone = (date, slot) =>
  of("member").length > 1 && of("member").every((m) => freeAt(date, slot).has(m.name));
function finder() {
  const cells = [el("span")].concat(SLOTS.map((s) => el("small", tr(s))));
  for (const date of nextDays()) {
    cells.push(
      el(
        "small",
        new Date(date + "T12:00").toLocaleDateString(lang, { weekday: "short", day: "numeric" }),
      ),
    );
    for (const slot of SLOTS) {
      const names = freeAt(date, slot);
      const b = button(`${names.size}/${of("member").length}`, async () => {
        const mine = of("free").find((f) => f.date === date && f.slot === slot && f.by === user);
        if (mine) await rpc("delete_task", { p_code: code, p_id: mine.id });
        else await put({ id: uuid(), type: "free", date, slot, by: user });
        await refresh(true);
      });
      b.title = [...names].join(", ");
      b.ariaPressed = String(names.has(user));
      if (everyone(date, slot)) b.classList.add("all");
      cells.push(b);
    }
  }
  $("#slots").replaceChildren(...cells);
}
$("#find-time").onclick = () => {
  finder();
  $("#finder").showModal();
};
