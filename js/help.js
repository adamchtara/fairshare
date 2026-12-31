/* Help requests: mention a teammate in a stuck task's note */
Object.assign(FR, {
  "needs your help": "a besoin de votre aide",
  "I’ll help": "Je vais aider",
  "I can help with this.": "Je peux aider.",
  "What’s blocking it? Type @name to ask for help": "Qu’est-ce qui bloque ? Écrivez @nom pour demander de l’aide",
});
const toldHelp = new Set();
function mentionsMe(text) {
  const name = user.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`@${name}(?![\\p{L}\\-])`, "iu").test(text || "");
}

const renderBeforeHelp = render;
render = () => {
  renderBeforeHelp();
  for (const input of document.querySelectorAll("#tasks li > input")) {
    input.placeholder = tr("What’s blocking it? Type @name to ask for help");
  }
  const asks = of("task").filter((t) => t.status === "Stuck" && !isMe(t.owner) && mentionsMe(t.reason));
  if (!asks.length) return;
  if (!of("task").some((t) => t.owner === user)) $("#mine").replaceChildren();

  const rows = asks.map((t) => {
    const title = `${t.owner} ${tr("needs your help")}: ${t.title}`;
    const li = row(who(t.owner, "", title), el("small", t.reason));
    li.className = "help";
    const answered = of("comment").some((c) => c.task === t.id && isMe(c.by));
    if (!answered) {
      li.append(
        button("I’ll help", async () => {
          const text = tr("I can help with this.");
          await save({ id: uuid(), type: "comment", task: t.id, text, by: user });
          await log("commented on", t.title);
        }),
      );
    }
    const key = t.id + t.reason;
    if (!toldHelp.has(key)) {
      toldHelp.add(key);
      toast(title);
      notify(title);
    }
    return li;
  });
  $("#mine").prepend(...rows);
};
