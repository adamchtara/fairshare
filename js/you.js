/* "You", a personal to-do list and the account icon */
Object.assign(FR, {
  You: "Vous",
  "My to-do list": "Ma liste à faire",
  "Your account": "Votre compte",
  "Sign out": "Se déconnecter",
  Close: "Fermer",
});
const isMe = (name) =>
  Boolean(user) && (name || "").toLocaleUpperCase() === user.toLocaleUpperCase();
$("#app .a-mine h2").textContent = tr("My to-do list");

const account = el("button", "", {
  type: "button",
  id: "account",
  className: "avatar",
  title: tr("Your account"),
  ariaLabel: tr("Your account"),
  hidden: !db,
});
$("#app .head-end").append(account);
const card = el("dialog", "", { className: "glass" });
document.body.append(card);
account.onclick = () => {
  const box = el("div", "", { className: "stack" });
  box.append(
    el("h2", tr("Your account")),
    el("b", user),
    el("span", me?.email || (me?.phone ? "+" + me.phone : "")),
    button("Sign out", () => $("#sign-out").click()),
    button("Close", () => card.close()),
  );
  card.replaceChildren(box);
  card.showModal();
};

// Owner menus show "You" for yourself. The stored name doesn't change.
for (const select of document.querySelectorAll("select[name=owner]")) {
  new MutationObserver(() => {
    for (const o of select.options) {
      if (isMe(o.value) && o.textContent !== tr("You")) {
        o.value = o.value;
        o.textContent = tr("You");
      }
    }
  }).observe(select, { childList: true });
}
// Activity says "You" too.
for (const table of [$("#activity"), $("#history")]) {
  new MutationObserver(() => {
    for (const who_ of table.querySelectorAll(".who")) {
      const text = who_.lastChild;
      if (isMe(text.textContent)) text.textContent = tr("You");
    }
  }).observe(table, { childList: true });
}

const renderBeforeYou = render;
render = () => {
  renderBeforeYou();
  of("task").forEach((t, i) => {
    const text = $("#tasks").children[i]?.querySelector(".who").childNodes[1];
    if (text && isMe(t.owner))
      text.textContent = text.textContent.replace("(" + t.owner, "(" + tr("You"));
  });
  // To do first, finished tasks last.
  const order = ["To do", "Doing", "Stuck", "Done"];
  const rows = [...$("#mine").children];
  of("task")
    .filter((t) => t.owner === user)
    .map((t, i) => [order.indexOf(t.status), rows[i]])
    .sort((a, b) => a[0] - b[0])
    .forEach(([, li]) => $("#mine").append(li));
  for (const b of document.querySelectorAll("#members li b")) {
    if (isMe(b.lastChild.textContent)) b.append(" (" + tr("You") + ")");
  }
  account.textContent = initials(user);
  account.style.setProperty("--c", findMember(user)?.color || "#888");
};
