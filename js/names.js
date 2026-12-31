/* Names: letters only, shown in capitals */
function cleanName(input) {
  input.value = input.value.toLocaleUpperCase().replace(/[^\p{L} \-]/gu, "");
}
for (const input of [$("#setup-form").elements.user, $("#account-form").elements.fullname]) {
  input.addEventListener("input", () => cleanName(input));
  input.addEventListener("change", () => cleanName(input));
}
$("#setup-form").addEventListener("submit", () => cleanName($("#setup-form").elements.user), true);
