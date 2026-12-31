const db =
  typeof SUPABASE_URL === "string" && SUPABASE_URL.startsWith("https://") && window.supabase
    ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
    : null;
const $ = (s) => document.querySelector(s);
const el = (tag, text = "", props = {}) =>
  Object.assign(document.createElement(tag), { textContent: text, ...props });
const uuid = () => crypto.randomUUID();
let code = "",
  course = "",
  items = [],
  user = "",
  creating = false;
let month = new Date();
const COLORS = {
  Slate: "#5b6b82",
  Sage: "#66806a",
  Rose: "#9e6670",
  Sand: "#9a8260",
  Plum: "#77628a",
  Teal: "#4f7f80",
  Clay: "#9c6b52",
  Denim: "#4f6d96",
  Olive: "#7d7d4f",
  Mauve: "#8d6c84",
  Pine: "#47705c",
  Wine: "#834a58",
};
const findMember = (name) =>
  of("member").find((m) => m.name.toLowerCase() === name.trim().toLowerCase());

// Lock colors that belong to someone else.
function swatches() {
  const form = $("#setup-form"),
    mine = findMember(form.elements.user.value);
  const picked = form.querySelector("[name=color]:checked")?.value || mine?.color;
  $("#colors").replaceChildren(
    ...Object.entries(COLORS).map(([label, hex]) => {
      const taken = of("member").some((m) => m !== mine && m.color === hex);
      const wrap = el("label", "", { title: taken ? label + " (taken)" : label });
      const radio = el("input", "", {
        type: "radio",
        name: "color",
        value: hex,
        required: true,
        disabled: taken,
        checked: !taken && picked === hex,
        ariaLabel: wrap.title,
      });
      const dot = el("span");
      dot.style.setProperty("--c", hex);
      wrap.append(radio, dot);
      return wrap;
    }),
  );
}

const of = (type) => items.filter((i) => i.type === type);
const info = () => of("info")[0] || {};
const show = (id) => document.querySelectorAll(".screen").forEach((s) => (s.hidden = s.id !== id));
const iso = (d) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
