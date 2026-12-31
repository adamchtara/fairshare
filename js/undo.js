const read = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};
const button = (text, onclick, cls = "soft") =>
  el("button", tr(text), { type: "button", className: cls, onclick });
const SLOTS = ["Morning", "Afternoon", "Evening"];

/* Undo: keep a copy of what was deleted for a few seconds */
remover = (item) => {
  const b = button("✕", async () => {
    await rpc("delete_task", { p_code: code, p_id: item.id });
    await log("deleted", item.title || item.text || "");
    const t = el("div", tr("Deleted") + " ", { className: "toast" });
    t.append(
      button("Undo", async () => {
        t.remove();
        await put(item);
        await refresh(true);
      }),
    );
    ($("dialog[open]") || document.body).append(t);
    setTimeout(() => t.remove(), 6000);
  });
  b.ariaLabel = tr("Delete");
  return b;
};
