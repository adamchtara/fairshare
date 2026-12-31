/* Initials: one letter, or two when members share a first letter (MALIBU = ML, MAX = MX) */
function initials(name) {
  const me_ = (name || "?").toLocaleUpperCase().trim();
  const others = of("member")
    .map((m) => m.name.toLocaleUpperCase().trim())
    .filter((n) => n !== me_ && n[0] === me_[0]);
  if (!others.length) return me_[0];
  const words = me_.split(/[ \-]+/);
  if (words.length > 1) return words[0][0] + words[1][0];
  for (let i = 1; i < me_.length; i++) {
    if (others.every((n) => n[i] !== me_[i])) return me_[0] + me_[i];
  }
  return me_.slice(0, 2);
}
const baseDot = dot;
dot = (name, label) => {
  const d = baseDot(name, label);
  d.textContent = initials(name);
  return d;
};
