/* Label tasks that came from a calendar event */
function tagTasks(selector, tasks) {
  const rows = $(selector).children;
  tasks.forEach((t, i) => {
    if (!t.from) return;
    const event = of("meeting").find((m) => m.id === t.from.id) || t.from; // follows later edits
    const kind = event.kind || "Meeting";
    const when = new Date(event.date + "T12:00").toLocaleDateString(lang, {
      month: "short",
      day: "numeric",
    });
    const tag = el("button", `📅 ${tr("From")} ${tr(kind)}: ${event.title}, ${when}`, {
      type: "button",
      className: "source",
    });
    tag.style.background = EVENTS[kind];
    tag.onclick = () => {
      picked = event.date;
      form().date.value = picked;
      month = new Date(picked + "T12:00");
      render();
      dayList();
      $("#day").showModal();
    };
    rows[i].append(tag);
  });
}
