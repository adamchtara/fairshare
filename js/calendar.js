function calendar(due) {
  const y = month.getFullYear(),
    m = month.getMonth();
  $("#month").textContent = month.toLocaleDateString(lang, { month: "long", year: "numeric" });
  const cells = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => el("small", d));
  for (let i = 0; i < new Date(y, m, 1).getDay(); i++) cells.push(el("span"));
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const date = iso(new Date(y, m, d));
    const day = el("button", d, { type: "button", className: "soft" });
    const events = eventsOn(date);
    if (events.length) {
      const marks = el("i", "", { className: "marks" });
      marks.append(
        ...events.slice(0, 3).map((x) => {
          const m = el("i");
          m.style.background = EVENTS[x.kind || "Meeting"];
          return m;
        }),
      );
      day.append(marks);
      day.title = events.map((x) => x.title).join(", ");
    }
    if (date === due) {
      day.classList.add("due");
      day.title = "Project due";
    }
    day.onclick = () => {
      picked = date;
      $("#meeting-form").elements.date.value = date;
      dayList();
      $("#day").showModal();
    };
    cells.push(day);
  }
  $("#days").replaceChildren(...cells);
  dayList();
}

const EVENTS = { Meeting: "#4f6d96", Reminder: "#b08a3e", Deadline: "#8d6c84", Study: "#56765f" };
let picked = iso(new Date());
const eventsOn = (date) =>
  of("meeting")
    .filter((x) => x.date === date)
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));
function dayList() {
  $("#day-title").textContent = new Date(picked + "T12:00").toLocaleDateString(lang, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  list(
    "#meetings",
    eventsOn(picked).map((x) => {
      const kind = x.kind || "Meeting";
      const tag = el("span", tr(kind), { className: "badge" });
      tag.style.background = EVENTS[kind];
      return row(who(x.by, "Added by", `${x.time || ""} ${x.title}`), tag, remover(x));
    }),
    "Nothing planned this day.",
  );
}
