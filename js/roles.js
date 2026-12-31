/* Leader (crown), sub-leaders (sword) and who may change a task */
Object.assign(FR, {
  "Type @ and a name to ask for help, or tap one:": "Écrivez @ et un nom pour demander de l’aide, ou touchez-en un :",
  "Only the leader or the assigned member can change this": "Seuls le chef ou la personne assignée peuvent modifier ceci",
  "Make sub-leader": "Nommer adjoint",
  "Remove sub-leader": "Retirer le rôle d’adjoint",
  Leader: "Chef",
  "Sub-leader": "Adjoint",
});
let roles = { owner: null, subs: [] };
const isLeader = () => !db || roles.owner === me?.id;
const isBoss = () => isLeader() || roles.subs.includes(me?.id);
const canChange = (task) => isBoss() || isMe(task.owner);

const refreshBeforeRoles = refresh;
refresh = async (force) => {
  let changed = false;
  if (db && code) {
    const next = (await rpc("group_owner", { p_code: code })) || { owner: null };
    changed = JSON.stringify(next) !== JSON.stringify(roles);
    roles = { subs: [], ...next };
  }
  await refreshBeforeRoles(force || changed);
};

function mentionHint(input, task) {
  const hint = el("div", "", { className: "mention" });
  hint.append(el("span", tr("Type @ and a name to ask for help, or tap one:")));
  for (const m of of("member").filter((m) => !isMe(m.name))) {
    const chip = el("button", "@" + m.name, { type: "button", className: "soft" });
    chip.onmousedown = (e) => e.preventDefault(); // keep what was typed
    chip.onclick = async () => {
      const reason = `${input.value.trim()} @${m.name}`.trim();
      input.value = reason;
      input.blur();
      await save({ ...task, reason });
    };
    hint.append(chip);
  }
  return hint;
}

const renderBeforeRoles = render;
render = () => {
  renderBeforeRoles();
  of("task").forEach((task, i) => {
    const li = $("#tasks").children[i];
    if (!li) return;
    const status = li.querySelector(":scope > select");
    const reason = li.querySelector(":scope > input");
    if (!canChange(task)) {
      const why = tr("Only the leader or the assigned member can change this");
      for (const control of [status, reason]) {
        if (control) Object.assign(control, { disabled: true, title: why });
      }
      [...li.querySelectorAll(":scope > button")].find((b) => b.textContent === tr("Edit"))?.remove();
      li.querySelector(`:scope > button[aria-label="${tr("Delete")}"]`)?.remove();
    } else if (reason) {
      reason.after(mentionHint(reason, task));
    }
  });
  // Members are listed by unique name, in the same order as the cards.
  const names = [...new Set(of("member").map((m) => m.name))];
  names.forEach((name, i) => {
    const label = $("#members").children[i]?.querySelector("b");
    const uid = findMember(name)?.uid;
    if (!label || !uid) return;
    if (uid === roles.owner) label.append(el("i", " 👑", { title: tr("Leader") }));
    else if (roles.subs.includes(uid)) label.append(el("i", " ⚔️", { title: tr("Sub-leader") }));
  });
};

// Settings: the leader picks sub-leaders.
const openSettings = $("#settings-button").onclick;
$("#settings-button").onclick = async () => {
  await openSettings();
  // Roles and kicking now live in the right-click menu on each member.
  $("#remove-list").hidden = true;
  $("#owner-only").hidden = !isLeader();
};

/* Right-click (or tap) a member card for role and kick options */
Object.assign(FR, {
  Kick: "Expulser",
  "Kick this member?": "Expulser ce membre ?",
});
const menu = el("div", "", { className: "member-menu glass", hidden: true });
document.body.append(menu);
const closeMenu = () => (menu.hidden = true);

function openMenu(event) {
  const card = event.target.closest("li.member");
  if (!card || !db) return;
  const index = [...$("#members").children].indexOf(card);
  const member = findMember([...new Set(of("member").map((m) => m.name))][index] || "");
  if (!member?.uid || member.uid === me.id) return;

  const isSub = roles.subs.includes(member.uid);
  const canKick = isBoss() && member.uid !== roles.owner && (isLeader() || !isSub);
  const options = [];
  if (isLeader()) {
    options.push(
      button(isSub ? "Remove sub-leader" : "Make sub-leader", async () => {
        closeMenu();
        await rpc("set_sub", { p_code: code, p_uid: member.uid, p_on: !isSub });
        await refresh(true);
      }),
    );
  }
  if (canKick) {
    options.push(
      button("Kick", async () => {
        closeMenu();
        if (!confirm(`${tr("Kick this member?")} ${member.name}`)) return;
        await rpc("remove_member", { p_code: code, p_uid: member.uid });
        await refresh(true);
      }, "danger"),
    );
  }
  if (!options.length) return;
  event.preventDefault();
  event.stopPropagation();
  menu.replaceChildren(el("b", member.name), ...options);
  menu.hidden = false;
  menu.style.left = Math.min(event.clientX, innerWidth - menu.offsetWidth - 8) + "px";
  menu.style.top = Math.min(event.clientY, innerHeight - menu.offsetHeight - 8) + "px";
}

$("#members").addEventListener("contextmenu", openMenu);
$("#members").addEventListener("click", openMenu); // phones have no right-click
document.addEventListener("click", (e) => !menu.contains(e.target) && closeMenu());
document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());
window.addEventListener("scroll", closeMenu, true);
