/* Home screen: every project joined in this browser */
async function projects() {
  let keys = [];
  try {
    keys = Object.keys(localStorage).filter((k) => k.startsWith("fairshare-user-"));
  } catch {}
  const found = [];
  for (const k of keys) {
    const c = k.slice("fairshare-user-".length);
    const data = await rpc("get_group", { p_code: c }).catch(() => null);
    if (data)
      found.push({ c, course: data.course, ...data.tasks.find((i) => i.type === "info"), code: c });
  }
  found.sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));
  $("#projects").replaceChildren(
    ...found.map((p) =>
      button(
        `${p.name || p.course} · ${p.due ? tr("Due") + " " + p.due : tr("No due date")}`,
        () => (location.hash = "code=" + p.code),
      ),
    ),
  );
}
