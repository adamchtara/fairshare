/* File types: recognise the link, otherwise ask */
kindOf = (link) => {
  let url;
  try {
    url = new URL(link);
  } catch {
    return "";
  }
  const host = url.hostname.replace(/^www\./, ""),
    path = url.pathname.toLowerCase();
  const is = (...names) => names.some((n) => host === n || host.endsWith("." + n));
  if (is("youtube.com", "youtu.be", "vimeo.com") || /\.(mp4|mov|webm)$/.test(path)) return "Video";
  if (host === "docs.google.com")
    return path.startsWith("/document")
      ? "Doc"
      : path.startsWith("/presentation")
        ? "Slides"
        : path.startsWith("/spreadsheets")
          ? "Sheet"
          : "";
  if (/\.pptx?$/.test(path)) return "Slides";
  if (/\.(xlsx?|csv)$/.test(path)) return "Sheet";
  if (/\.docx?$/.test(path)) return "Word";
  if (path.endsWith(".pdf")) return "PDF";
  if (/\.(png|jpe?g|gif|webp|heic|svg)$/.test(path)) return "Picture";
  if (is("github.com", "wikipedia.org")) return "Link";
  return "";
};
const fileForm = $("#file-form");
function checkKind() {
  const f = fileForm.elements;
  const unknown = f.link.value && !f.kind.value && !kindOf(f.link.value);
  $("#kind-note").hidden = !unknown;
  return !unknown;
}
fileForm.addEventListener("input", checkKind);
fileForm.addEventListener("change", checkKind);
onSubmit("#file-form", async (d, f) => {
  if (!checkKind()) return f.elements.kind.focus();
  await save({ ...d, id: uuid(), type: "file", kind: d.kind || kindOf(d.link), by: user });
  f.reset();
});
