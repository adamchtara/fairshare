let page = 0;
const PAGE = 8;
function entry(a) {
  const tr_ = el("tr");
  const who_ = el("td");
  who_.append(who(a.by, "", a.by || ""));
  const what = el("td");
  what.append(el("small", tr(a.verb)), el("b", a.title));
  const date = new Date(a.at);
  const when = el("td", date.toLocaleDateString(lang, { month: "short", day: "numeric" }));
  when.append(el("small", date.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" })));
  tr_.append(who_, what, when);
  return tr_;
}
function fillTable(id, entries) {
  const empty = el("tr");
  empty.append(el("td", tr("No activity yet."), { colSpan: 3 }));
  $(id).replaceChildren(...(entries.length ? entries.map(entry) : [empty]));
}
function history_() {
  const all = of("log")
    .slice()
    .sort((a, b) => b.at - a.at);
  const pages = Math.max(1, Math.ceil(all.length / PAGE));
  page = Math.min(page, pages - 1);
  fillTable("#activity", all.slice(0, 4));
  fillTable("#history", all.slice(page * PAGE, (page + 1) * PAGE));
  $("#see-all").textContent = `${tr("See all")} (${all.length})`;
  $("#page").textContent = `${page + 1} / ${pages}`;
  $("#newer").disabled = page === 0;
  $("#older").disabled = page >= pages - 1;
}

function progress(due) {
  const all = of("task"),
    done = all.filter((t) => t.status === "Done").length;
  const percent = all.length ? Math.round((done / all.length) * 100) : 0;
  const days = due
    ? Math.round((new Date(due + "T00:00") - new Date(iso(new Date()) + "T00:00")) / 864e5)
    : null;
  const left =
    days === null
      ? ""
      : days > 1
        ? ` · ${days} ${tr("days left")}`
        : days === 1
          ? " · " + tr("due tomorrow")
          : days === 0
            ? " · " + tr("due today")
            : " · " + tr("past due");
  $("#fill").style.width = percent + "%";
  $("#progress-text").textContent = `${done}/${all.length} ${tr("tasks done")}${left}`;
}

function toast(text) {
  const t = el("div", text, { className: "toast", role: "status" });
  document.body.append(t);
  setTimeout(() => t.remove(), 2200);
}

function confetti() {
  for (let i = 0; i < 40; i++) {
    const bit = el("i", "", { className: "confetti" });
    bit.style.left = Math.random() * 100 + "vw";
    bit.style.background = Object.values(COLORS)[i % 12];
    bit.style.animationDelay = Math.random() * 0.3 + "s";
    document.body.append(bit);
    setTimeout(() => bit.remove(), 2000);
  }
}
