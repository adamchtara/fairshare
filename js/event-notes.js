/* Edit events and meeting notes */
const form = () => $("#meeting-form").elements;
const baseDayList = dayList;
dayList = () => {
  baseDayList();
  eventsOn(picked).forEach((x, i) =>
    $("#meetings").children[i].append(
      button("Edit", () => {
        for (const k of ["id", "title", "time"]) form()[k].value = x[k] || "";
        form().kind.value = x.kind || "Meeting";
        form().title.focus();
      }),
      button("Notes", () => openNotes(x)),
    ),
  );
};
function openNotes(x) {
  const f = $("#notes-form").elements;
  f.id.value = x.id;
  f.notes.value = x.notes || "";
  f.owner.replaceChildren(...of("member").map((m) => el("option", m.name)));
  f.owner.value = user;
  $("#notes-title").textContent = x.title;
  $("#day").close();
  $("#notes").showModal();
}
onSubmit("#notes-form", async (d) => {
  const meeting = of("meeting").find((m) => m.id === d.id);
  if (meeting) await save({ ...meeting, notes: d.notes });
  $("#notes").close();
});
$("#make-task").onclick = async () => {
  const f = $("#notes-form").elements,
    title = f.action.value.trim();
  if (!title) return;
  await save({
    id: uuid(),
    type: "task",
    status: "To do",
    title,
    owner: f.owner.value,
    by: user,
    from: of("meeting")
      .filter((m) => m.id === f.id.value)
      .map((m) => ({ id: m.id, title: m.title, date: m.date, kind: m.kind || "Meeting" }))[0],
  });
  f.action.value = "";
};
