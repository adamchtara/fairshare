async function log(verb, title) {
  await put({ id: uuid(), type: "log", by: user, verb, title, at: Date.now() });
  await refresh(true);
}

const opened = new Set(); // keeps panels open when the list redraws
function panel(task, type, label, placeholder) {
  const entries = of(type).filter((x) => x.task === task.id);
  const done = entries.filter((x) => x.done).length;
  const box = el("details", "", { open: opened.has(type + task.id) });
  box.ontoggle = () => (box.open ? opened.add(type + task.id) : opened.delete(type + task.id));
  box.append(
    el(
      "summary",
      `${tr(label)} (${type === "step" ? done + "/" + entries.length : entries.length})`,
    ),
  );
  if (type === "step" && entries.length)
    box.append(el("progress", "", { max: entries.length, value: done }));
  for (const x of entries) {
    const line = el("div", "", { className: "entry" });
    if (type === "step") {
      const check = el("input", "", { type: "checkbox", checked: x.done, ariaLabel: x.text });
      check.onchange = () => {
        check.blur();
        save({ ...x, done: check.checked });
      };
      line.append(check, el("span", x.text), remover(x));
    } else line.append(dot(x.by, ""), el("span", `${x.by}: ${x.text}`));
    box.append(line);
  }
  const form = el("form", "", { className: "row" });
  const input = el("input", "", { required: true, placeholder: tr(placeholder) });
  form.append(input, el("button", tr("Add")));
  form.onsubmit = async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.blur();
    await save({ id: uuid(), type, task: task.id, text, by: user });
    if (type === "comment") await log("commented on", task.title);
  };
  box.append(form);
  return box;
}

function deadline(t) {
  if (!t.due || t.status === "Done") return "";
  const days = Math.round(
    (new Date(t.due + "T00:00") - new Date(iso(new Date()) + "T00:00")) / 864e5,
  );
  return days < 0 ? "overdue" : days <= 2 ? "soon" : "";
}

function editButton(t) {
  const b = el("button", tr("Edit"), { className: "soft" });
  b.onclick = () => {
    const f = $("#edit-form").elements;
    f.owner.replaceChildren(...of("member").map((m) => el("option", m.name)));
    f.id.value = t.id;
    f.title.value = t.title;
    f.owner.value = t.owner;
    f.due.value = t.due || "";
    $("#edit").showModal();
  };
  return b;
}

function list(id, rows, empty) {
  $(id).replaceChildren(...(rows.length ? rows : [el("li", tr(empty))]));
}

function kindOf(url) {
  const u = url.toLowerCase(),
    path = u.split(/[?#]/)[0];
  if (u.includes("docs.google.com/document")) return "Doc";
  if (u.includes("docs.google.com/presentation") || /\.pptx?$/.test(path)) return "Slides";
  if (u.includes("docs.google.com/spreadsheets") || /\.(xlsx?|csv)$/.test(path)) return "Sheet";
  if (/\.docx?$/.test(path)) return "Word";
  if (path.endsWith(".pdf")) return "PDF";
  if (/youtube\.com|youtu\.be|vimeo\.com/.test(u) || /\.(mp4|mov|webm)$/.test(path)) return "Video";
  if (/\.(png|jpe?g|gif|webp|heic|svg)$/.test(path)) return "Picture";
  return "Link";
}
