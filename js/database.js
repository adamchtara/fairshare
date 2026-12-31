// Practice mode: until config.js is filled in, data stays in this browser.
const memory = {};
function localRpc(name, a) {
  const key = "fairshare-local-" + a.p_code;
  let g = memory[key] || null;
  try {
    g = JSON.parse(localStorage.getItem(key)) || g;
  } catch {}
  if (name === "get_group") return g;
  if (name === "create_group") g = g || { course: a.p_course, tasks: [] };
  if (name === "put_task") {
    const item = { ...a.p_data, id: a.p_id },
      i = g.tasks.findIndex((t) => t.id === a.p_id);
    i < 0 ? g.tasks.push(item) : (g.tasks[i] = item);
  }
  if (name === "delete_task") g.tasks = g.tasks.filter((t) => t.id !== a.p_id);
  memory[key] = g;
  try {
    localStorage.setItem(key, JSON.stringify(g));
  } catch {}
}

async function rpc(name, args) {
  if (!db) return localRpc(name, args);
  const { data, error } = await db.rpc(name, args);
  if (error) {
    alert("Couldn’t reach the group: " + error.message);
    throw error;
  }
  return data;
}
async function refresh(force) {
  const data = await rpc("get_group", { p_code: code });
  if (!data) return;
  course = data.course;
  const changed = JSON.stringify(items) !== JSON.stringify(data.tasks);
  if (!force && (!changed || $("#tasks").contains(document.activeElement))) return;
  items = data.tasks;
  render();
}
const put = ({ id, ...data }) => rpc("put_task", { p_code: code, p_id: id, p_data: data });
const save = async (item) => {
  const isNew = !items.some((i) => i.id === item.id);
  await put(item);
  await refresh(true);
  if (isNew && ["task", "file", "meeting"].includes(item.type)) {
    await log("added", item.title);
    toast(tr("Added"));
  }
};

function remover(item) {
  const b = el("button", "✕", { className: "soft", ariaLabel: "Delete" });
  b.onclick = async () => {
    await rpc("delete_task", { p_code: code, p_id: item.id });
    await log("deleted", item.title || item.text);
    await refresh(true);
  };
  return b;
}
function row(...parts) {
  const li = el("li");
  li.append(...parts);
  return li;
}
// A dot in the person's color, with their name on hover.
function dot(name, label) {
  const d = el("span", ([...(name || "")][0] || "?").toUpperCase(), {
    className: "avatar",
    title: label + " " + name,
    role: "img",
    ariaLabel: label + " " + name,
  });
  d.style.setProperty("--c", (name && findMember(name)?.color) || "#888");
  return d;
}
function who(name, label, text) {
  const span = el("span", "", { className: "who" });
  span.append(dot(name, label), text);
  return span;
}
function statusPicker(t) {
  const status = el("select", "", { ariaLabel: "Status" });
  status.append(
    ...["To do", "Doing", "Stuck", "Done"].map((s) => el("option", tr(s), { value: s })),
  );
  status.value = t.status;
  status.onchange = async () => {
    status.blur();
    await save({ ...t, status: status.value });
    if (status.value === "Done") {
      await log("finished", t.title);
      confetti();
      toast(tr("Nice work, task done"));
    }
  };
  return status;
}
