let me = null;
const here = () => location.origin + location.pathname;
const say = (text) => ($("#login-note").textContent = tr(text));
const remember = () => write("fairshare-next", location.hash);
function forgetProjects() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("fairshare-user-"))
      .forEach((k) => localStorage.removeItem(k));
  } catch {}
}
async function check(promise, success) {
  const { error } = await promise;
  if (error) $("#login-note").textContent = error.message;
  else if (success) say(success);
  return !error;
}

let creating_account = true;
function setMode(create) {
  creating_account = create;
  const f = $("#account-form").elements;
  f.fullname.hidden = !create;
  f.fullname.required = create;
  f.password.autocomplete = create ? "new-password" : "current-password";
  $("#login-title").textContent = tr(
    create ? "Create your fairshare account" : "Sign in to fairshare",
  );
  $("#account-button").textContent = tr(create ? "Create account" : "Sign in");
  $("#mode").textContent = tr(create ? "I already have an account" : "Create a new account");
  $("#login-note").textContent = "";
}
$("#mode").onclick = () => setMode(!creating_account);

onSubmit("#account-form", async (d) => {
  remember();
  const id = d.id.trim();
  const who_ = id.includes("@") ? { email: id } : { phone: id.replace(/[^+\d]/g, "") };
  const options = { data: { name: d.fullname.trim() }, emailRedirectTo: here() };
  const { data, error } = creating_account
    ? await db.auth.signUp({ ...who_, password: d.password, options })
    : await db.auth.signInWithPassword({ ...who_, password: d.password });
  if (error) return ($("#login-note").textContent = error.message);
  if (data.session) return location.reload();
  if (who_.phone) {
    $("#otp-form").hidden = false;
    $("#otp-form").dataset.phone = who_.phone;
    say("Enter the code we texted you.");
  } else say("Check your email to confirm your account.");
});
onSubmit("#otp-form", async (d) => {
  if (
    await check(
      db.auth.verifyOtp({ phone: $("#otp-form").dataset.phone, token: d.token, type: "sms" }),
    )
  )
    location.reload();
});
$("#sign-out").onclick = async () => {
  await db.auth.signOut();
  forgetProjects();
  location.href = here();
};

const recovering = location.hash.includes("type=recovery");
function showReset() {
  show("login");
  for (const s of ["#account-form", "#mode", "#forgot"]) $(s).hidden = true;
  $("#reset-form").hidden = false;
}
db?.auth.onAuthStateChange((event) => event === "PASSWORD_RECOVERY" && showReset());
$("#forgot").onclick = async () => {
  const email = $("#account-form").elements.id.value.trim();
  if (!email.includes("@")) return say("Type your email above, then press Forgot password.");
  await check(
    db.auth.resetPasswordForEmail(email, { redirectTo: here() }),
    "If that account exists, a reset link is on its way.",
  );
};
onSubmit("#reset-form", async (d) => {
  if (await check(db.auth.updateUser({ password: d.password }))) goHome();
});

async function start() {
  if (db) {
    const { data } = await db.auth.getSession(); // also finishes email and Teams redirects
    me = data.session?.user;
    if (!me) return show("login");
    if (recovering) return showReset();
    if (read("fairshare-uid") !== me.id) {
      forgetProjects();
      write("fairshare-uid", me.id);
    }

    // Join a group by its code before reading it.
    const joined = new Set(),
      baseRpc = rpc;
    rpc = async (name, args) => {
      if (
        name === "get_group" &&
        !joined.has(args.p_code) &&
        (await baseRpc("join_group", { p_code: args.p_code }))
      )
        joined.add(args.p_code);
      return baseRpc(name, args);
    };
    // Your account decides who you are in each group, on any device.
    for (const g of await baseRpc("my_groups")) write("fairshare-user-" + g.code, g.name || "");

    const next = read("fairshare-next");
    if (next && !location.hash) history.replaceState(null, "", next);
    write("fairshare-next", "");
    $("#sign-out").hidden = false;
    // Use the account name when creating or joining a group.
    $("#setup-form").addEventListener("reset", () =>
      setTimeout(
        () =>
          ($("#setup-form").elements.user.value ||= (
            me.user_metadata?.name || ""
          ).toLocaleUpperCase()),
      ),
    );
    show("join");
  }
  await projects();
  window.onhashchange = fromLink;
  fromLink();
}
start();
