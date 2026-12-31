/* Browser notifications, while the site is open */
const told = new Set();
let watching = "";
function notify(text) {
  if (window.Notification?.permission === "granted")
    try {
      new Notification("fairshare", { body: text });
    } catch {}
}
function alerts() {
  const mine = of("task").filter((t) => t.owner === user && t.by !== user);
  if (watching !== code) {
    watching = code;
    mine.forEach((t) => told.add(t.id));
  }
  for (const t of mine)
    if (!told.has(t.id)) {
      told.add(t.id);
      notify(tr("New task for you") + ": " + t.title);
    }
  const now = new Date(),
    time = now.toTimeString().slice(0, 5);
  for (const x of eventsOn(iso(now))) {
    if (x.kind === "Reminder" && (!x.time || x.time <= time) && !told.has(x.id)) {
      told.add(x.id);
      notify(tr("Reminder") + ": " + x.title);
    }
  }
}
$("#alerts").onclick = async () => {
  const answer = window.Notification ? await Notification.requestPermission() : "denied";
  toast(tr(answer === "granted" ? "Alerts on" : "Alerts are blocked in this browser"));
};
setInterval(() => {
  if (!$("#app").hidden) alerts();
}, 30000);
