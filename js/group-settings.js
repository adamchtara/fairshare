const newCode = () =>
  [...crypto.getRandomValues(new Uint8Array(5))]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
const goHome = () => (location.href = location.origin + location.pathname);
const forget = () => {
  try {
    localStorage.removeItem("fairshare-user-" + code);
  } catch {}
};

/* Group settings */
$("#settings-button").onclick = async () => {
  const owner = (await rpc("group_owner", { p_code: code }))?.owner;
  const mine = owner === me.id;
  $("#owner-only").hidden = !mine;
  const f = $("#group-form").elements;
  f.group.value = info().name || "";
  f.course.value = course;
  f.due.value = info().due || "";
  $("#remove-list").replaceChildren(
    ...of("member")
      .filter((m) => m.uid && m.uid !== me.id)
      .map((m) =>
        row(
          who(m.name, "", m.name),
          button("Remove", async () => {
            if (!confirm(tr("Remove this member?") + " " + m.name)) return;
            await rpc("remove_member", { p_code: code, p_uid: m.uid });
            await refresh(true);
            $("#settings").close();
          }),
        ),
      ),
  );
  $("#settings").showModal();
};
onSubmit("#group-form", async (d) => {
  await rpc("change_course", { p_code: code, p_course: d.course });
  await put({ ...info(), id: info().id || uuid(), type: "info", name: d.group, due: d.due });
  await refresh(true);
  $("#settings").close();
});
$("#replace-code").onclick = async () => {
  if (!confirm(tr("Replace the code? Old codes and links will stop working."))) return;
  const next = newCode();
  await rpc("new_code", { p_code: code, p_new: next });
  forget();
  location.hash = "code=" + next;
  location.reload();
};
$("#leave-group").onclick = async () => {
  if (!confirm(tr("Leave this group?"))) return;
  await rpc("leave_group", { p_code: code });
  forget();
  goHome();
};
// Send people home if they were removed or the code was replaced.
setInterval(async () => {
  if (!db || $("#app").hidden) return;
  if (!(await rpc("group_owner", { p_code: code }))) {
    forget();
    goHome();
  }
}, 8000);
$("#settings-button").hidden = !db;
