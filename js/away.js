/* Since you were away */
const seenKey = () => "fairshare-seen-" + code;
function whatsNew() {
  const since = Number(read(seenKey()));
  const fresh = of("log")
    .filter((a) => since && a.at > since && a.by !== user)
    .sort((a, b) => b.at - a.at);
  write(seenKey(), Date.now());
  if (!fresh.length) return;
  list(
    "#news",
    fresh.slice(0, 8).map((a) => row(who(a.by, "", `${a.by} ${tr(a.verb)} “${a.title}”`))),
    "",
  );
  $("#away").showModal();
}
