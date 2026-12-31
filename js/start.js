async function open(color) {
  await refresh(true);
  const m = findMember(user);
  if (m) user = m.name;
  if (!m || (color && m.color !== color))
    await save({ id: m?.id || uuid(), type: "member", name: user, color: color || m?.color });
  try {
    localStorage.setItem("fairshare-user-" + code, user);
  } catch {}
  history.replaceState(null, "", "#code=" + code);
  show("app");
  const today = eventsOn(iso(new Date()));
  if (today.length) toast(tr("Today") + ": " + today.map((x) => x.title).join(", "));
}
async function enter(value, isNew = false, viaJoin = false) {
  code = value.trim().toUpperCase();
  creating = isNew;
  let data = null;
  items = [];
  $("#setup-form").reset();
  if (!isNew) {
    data = await rpc("get_group", { p_code: code });
    if (!data) {
      $("#error").textContent = tr("No group has that code.");
      return;
    }
    try {
      user = localStorage.getItem("fairshare-user-" + code) || "";
    } catch {}
    // Reloading or opening your own link goes straight in. Pressing Join shows the welcome.
    items = data.tasks;
    if (user && !viaJoin && findMember(user)?.color) return open();
    $("#setup-form").elements.user.value = user;
  }
  document.querySelectorAll(".new").forEach((label) => {
    label.hidden = !isNew;
    label.querySelector("input").required = isNew;
  });
  const name = data?.tasks.find((i) => i.type === "info")?.name || tr("your group");
  $("#setup-title").textContent = isNew ? tr("New group") : tr("Welcome to") + " " + name;
  $("#setup-course").textContent = data?.course || "";
  $("#setup-form button").textContent = tr(isNew ? "Open planner" : "Join group");
  swatches();
  show("setup");
}

function onSubmit(id, handle) {
  $(id).onsubmit = async (e) => {
    e.preventDefault();
    await handle(Object.fromEntries(new FormData(e.target)), e.target);
  };
}
onSubmit("#join-form", (d) => enter(d.code, false, true));
onSubmit("#setup-form", async (d) => {
  user = d.user.trim();
  if (!user) return;
  if (creating) {
    await rpc("create_group", { p_code: code, p_course: d.course });
    await put({ id: uuid(), type: "info", name: d.group, due: d.due });
  }
  await refresh(true);
  if (of("member").some((m) => m.color === d.color && m !== findMember(user))) {
    swatches();
    alert("Someone just took that color. Pick another.");
    return;
  }
  await open(d.color);
});
onSubmit("#task-form", async (d, f) => {
  await save({ ...d, id: uuid(), type: "task", status: "To do", by: user, owner: d.owner || user });
  f.reset();
});
onSubmit("#meeting-form", async (d, f) => {
  const old = of("meeting").find((m) => m.id === d.id);
  await save({ by: user, ...old, ...d, id: d.id || uuid(), type: "meeting" });
  f.elements.id.value = "";
  f.reset();
  f.elements.date.value = d.date;
});
onSubmit("#file-form", async (d, f) => {
  await save({ ...d, id: uuid(), type: "file", kind: d.kind || kindOf(d.link), by: user });
  f.reset();
});

$("#setup-form").elements.user.oninput = swatches;
$("#create").onclick = () =>
  enter(
    [...crypto.getRandomValues(new Uint8Array(5))]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join(""),
    true,
  );
$("#show-join").onclick = () => {
  $("#join-form").hidden = false;
  $("#join-form").elements.code.focus();
};
$("#prev").onclick = () => {
  month = new Date(month.getFullYear(), month.getMonth() - 1, 1);
  render();
};
$("#next").onclick = () => {
  month = new Date(month.getFullYear(), month.getMonth() + 1, 1);
  render();
};
$("#leave").onclick = () => {
  history.replaceState(null, "", location.pathname);
  location.reload();
};
const inviteLink = () => location.href.split("#")[0] + "#join=" + code;
$("#invite").onclick = () => {
  $("#share-link").value = inviteLink();
  $("#share-code").value = code;
  $("#share").showModal();
};
for (const b of document.querySelectorAll("[data-copy]")) {
  b.onclick = async () => {
    const field = $(b.dataset.copy);
    try {
      await navigator.clipboard.writeText(field.value);
      b.textContent = tr("Copied");
    } catch {
      field.select();
    }
    setTimeout(() => (b.textContent = tr("Copy")), 1500);
  };
}
$("#close-day").onclick = () => $("#day").close();
$("#close-share").onclick = () => $("#share").close();

const letters = [..."fairshare"].map((char, i) => {
  const outer = el("span"),
    inner = el("i", char);
  inner.style.animationDelay = i * 90 + "ms";
  outer.append(inner);
  return outer;
});
$(".logo").append(...letters);
$("#join").onpointermove = (e) =>
  letters.forEach((l) => {
    const b = l.getBoundingClientRect();
    const near = Math.max(
      0,
      1 - Math.hypot(e.clientX - b.x - b.width / 2, e.clientY - b.y - b.height / 2) / 120,
    );
    l.style.transform = `translateY(${-20 * near}px) scale(${1 + 0.2 * near})`;
  });

setInterval(() => {
  if (!$("#app").hidden) refresh();
}, 4000);
// #join= is an invite (show the welcome). #code= is your own reload.
function fromLink() {
  const p = new URLSearchParams(location.hash.slice(1));
  if (p.get("join")) enter(p.get("join"), false, true);
  else if (p.get("code")) enter(p.get("code"));
}

// Soft light that follows the pointer across each box.
document.addEventListener("pointermove", (e) => {
  const box = e.target.closest(".glass, li.member");
  if (!box) return;
  const r = box.getBoundingClientRect();
  box.style.setProperty("--x", e.clientX - r.left + "px");
  box.style.setProperty("--y", e.clientY - r.top + "px");
});

onSubmit("#edit-form", async (d) => {
  const task = of("task").find((t) => t.id === d.id);
  $("#edit").close();
  if (!task) return;
  await save({ ...task, title: d.title, owner: d.owner, due: d.due });
  await log("edited", d.title);
});
$("#cancel").onclick = () => $("#edit").close();

// Language: translate the fixed text once, and reload when toggled.
$("#lang").textContent = lang === "fr" ? "English" : "Français";
$("#lang").onclick = () => {
  try {
    localStorage.setItem("fairshare-lang", lang === "fr" ? "en" : "fr");
  } catch {}
  location.reload();
};
document.documentElement.lang = lang;
document.querySelectorAll("option").forEach((o) => (o.value = o.value));
const walker = document.createTreeWalker(document.body, 4);
for (let node; (node = walker.nextNode()); ) {
  const text = node.textContent.trim();
  if (text) node.textContent = node.textContent.replace(text, tr(text));
}
document.querySelectorAll("[placeholder]").forEach((i) => (i.placeholder = tr(i.placeholder)));

$("#see-all").onclick = () => {
  page = 0;
  history_();
  $("#log").showModal();
};
$("#newer").onclick = () => {
  page--;
  history_();
};
$("#older").onclick = () => {
  page++;
  history_();
};
$("#close-log").onclick = () => $("#log").close();
