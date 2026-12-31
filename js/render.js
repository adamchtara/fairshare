function render() {
  const { name, due } = info();
  $("#name").textContent = name || tr("Group project");
  $("#meta").textContent = course + (db ? "" : " · " + tr("Practice mode: not shared"));
  $("#due").textContent = due ? tr("Due") + " " + due : tr("No due date");

  const names = [...new Set(of("member").map((m) => m.name))];
  const open = of("task").filter((t) => t.status !== "Done");
  list(
    "#members",
    names.map((n) => {
      const id = el("b", "", { className: "who" });
      id.append(dot(n, ""), n);
      const li = row(
        id,
        el("span", `${open.filter((t) => t.owner === n).length} ${tr("open tasks")}`),
      );
      li.className = "member";
      li.style.setProperty("--c", findMember(n).color || "#55555c");
      return li;
    }),
    "No members yet.",
  );
  const owner = $("#task-form").elements.owner,
    chosen = owner.value || user;
  owner.replaceChildren(...names.map((n) => el("option", n)));
  owner.value = chosen;

  const mine = of("task").filter((t) => t.owner === user);
  list(
    "#mine",
    mine.map((t) => {
      const from = !t.by ? "" : t.by === user ? tr("added by you") : tr("from") + " " + t.by;
      const li = row(
        who(
          t.by || t.owner,
          "Assigned by",
          `${t.title}${t.due ? ", " + tr("due") + " " + t.due : ""}`,
        ),
        el("small", from),
        statusPicker(t),
      );
      li.className = deadline(t);
      return li;
    }),
    "Nothing assigned to you yet.",
  );

  list(
    "#tasks",
    of("task").map((t) => {
      const li = row(
        who(t.owner, "Belongs to", `${t.title} (${t.owner}${t.due ? ", " + t.due : ""})`),
        statusPicker(t),
        editButton(t),
        remover(t),
      );
      li.className = deadline(t);
      if (li.className)
        li.firstChild.append(
          el("b", " " + tr(li.className === "overdue" ? "Overdue" : "Due soon"), {
            className: "flag",
          }),
        );
      if (t.by) li.title = "Added by " + t.by;
      if (t.status === "Stuck") {
        const why = el("input", "", {
          value: t.reason || "",
          placeholder: tr("What’s blocking it?"),
        });
        why.onchange = () => save({ ...t, reason: why.value });
        li.append(why);
      }
      li.append(
        panel(t, "step", "Checklist", "Add a step"),
        panel(t, "comment", "Comments", "Write a comment"),
      );
      return li;
    }),
    "No tasks yet.",
  );

  list(
    "#files",
    of("file").map((f) =>
      row(
        who(
          f.by,
          "Added by",
          el("a", f.title, {
            href: /^https?:\/\//i.test(f.link) ? f.link : "#",
            target: "_blank",
            rel: "noopener",
          }),
        ),
        el("span", tr(f.kind), { className: "badge " + f.kind }),
        el("small", f.by),
        remover(f),
      ),
    ),
    "No files linked yet.",
  );

  history_();
  calendar(due);
  progress(due);
}
