import { spawn, execFileSync } from "node:child_process";
import { strict as assert } from "node:assert";
import { rmSync } from "node:fs";
const php = process.env.PHP || "D:/xampp/php/php.exe";
const file = "storage/test-" + Date.now() + ".db";
const server = spawn(php, ["-S", "127.0.0.1:18356", "-t", "public"], {
  env: { ...process.env, TK_DSN: "sqlite:" + process.cwd() + "/" + file },
  windowsHide: true,
  stdio: ["ignore", "ignore", "pipe"],
});
server.stderr.on("data", (d) => {
  if (/error|exception|warning/i.test(d)) console.log(String(d));
});
const bank = JSON.parse(
  execFileSync(php, ["-r", 'require "content.php";echo json_encode($bank);']),
);
let cookie = "";
async function api(op, args = {}, fail = false) {
  const resp = await fetch("http://127.0.0.1:18356/api.php", {
    method: "POST",
    headers: { cookie, "X-Taman": "1" },
    body: JSON.stringify({ op, ...args }),
  });
  cookie = resp.headers.get("set-cookie")?.split(";")[0] || cookie;
  const a = await resp.json();
  assert.equal(!!a.error, fail, op + " " + a.error);
  return a;
}
try {
  await new Promise((r) => setTimeout(r, 700));
  const parent = { name: "test@example.org", pass: "testing123" };
  const admin = { name: "admin", pass: "temporary-test-only" };
  const kid = { name: "tester", pass: "4567" };
  await api("register", parent);
  await api("add", kid);
  await api("add", { ...kid, name: "tester2" });
  for (const name of ["ADMIN", "TEST", "Tester"])
    await api("add", { ...kid, name }, true);
  await api("register", { ...parent, name: "tester@example.org" }, true);
  await api("register", { ...parent, name: "TEST@other.org" }, true);
  execFileSync(
    php,
    [
      "-r",
      `require "database.php";sql("INSERT INTO administrators VALUES(1,?,1)",password_hash("temporary-test-only",PASSWORD_DEFAULT));`,
    ],
    { env: { ...process.env, TK_DSN: "sqlite:" + process.cwd() + "/" + file } },
  );
  assert.equal((await api("state")).admin, false);
  await api("adminLogin", parent, true);
  await api("logout");
  await api("child", { ...kid, pass: "7777" }, true);
  await api("child", kid);
  await api("directory", {}, true);
  await api("start", { level: 1 }, true);
  await api("edit", { item: "q-0-0", value: null }, true);
  assert.equal((await api("state")).bank, undefined);
  for (let level = 0; level < 10; level++) {
    const { token, questions, cards } = await api("start", { level });
    let answers = questions.map(([q, pic]) =>
      level === 7
        ? { ku: "🐱 Kucing", sa: "🐄 Sapi", ka: "🐸 Katak", i: "🐟 Ikan" }[pic]
        : level === 9
          ? q.split(" ")[1]
          : bank[level].find((a) => a[0] === q && a[1] === pic)[2],
    );
    if (level === 8)
      answers = ["A", "K", "S"].map((c) => [
        cards.indexOf(c),
        cards.findIndex((a) => a.split(" ")[1]?.startsWith(c)),
      ]);
    let out;
    for (const [index, answer] of answers.entries()) {
      out = await api("answer", { index, answer, token });
      assert(out.ok);
    }
    assert.equal(out.result.points, answers.length);
    console.log("OK", level + 1);
  }
  assert.deepEqual((await api("state")).best, Array(7).fill(5));
  await api("logout");
  await api("login", parent);
  assert.deepEqual(
    (await api("state")).kids.map((k) => k.history.length).sort(),
    [0, 10],
  );
  await api("edit", { item: "q-0-1" }, true);
  await api("directory", {}, true);
  await api("resetSecret", { id: 1, secret: "notallowed" }, true);
  await api("logout");
  await api("adminLogin", admin);
  let info = await api("state");
  assert(info.admin && info.firstLogin && !info.bank);
  assert.equal(info.maxUnlocked, 4);
  for (let level = 4; level >= 0; level--) await api("start", { level });
  for (const level of [5, 6]) await api("start", { level }, true);
  assert.equal((await api("state")).maxUnlocked, 4);
  await api("edit", { item: "q-0-0", value: null }, true);
  const firstCookie = cookie;
  await api("changePassword", {
    pass: admin.pass,
    newPass: "only-test-new-pass",
  });
  assert.equal((await api("state")).maxUnlocked, 4);
  for (let level = 0; level < 5; level++) await api("start", { level });
  const trial = await api("start", { level: 4 });
  for (const [index, [q, pic]] of trial.questions.entries()) {
    const answer = bank[4].find((a) => a[0] === q && a[1] === pic)[2];
    assert((await api("answer", { index, answer, token: trial.token })).ok);
  }
  for (const level of [5, 6]) await api("start", { level }, true);
  console.log("OK admin 1-5, levels 6 and 7 locked");
  let secondCookie = cookie;
  cookie = firstCookie;
  assert(!(await api("state")).admin);
  cookie = secondCookie;
  info = await api("state");
  assert(info.admin && !info.firstLogin);
  assert.equal(info.counts.children, 2);
  assert.equal(info.report.length, 10);
  for (const [item, value] of [
    ["q-0-100", ["Soal tes", "A", "1", "2", "3", "4"]],
    ["m-0-100", ["Tes", "A", ["Contoh"]]],
  ]) {
    await api("edit", { item, value });
    const state = await api("state");
    assert.deepEqual(
      item.startsWith("q") ? state.bank[0][100] : state.lessons[100],
      value,
    );
    await api("edit", { item, value: null });
  }
  await api("logout");
  await api("adminLogin", admin, true);
  await api("adminLogin", { ...admin, pass: "only-test-new-pass" });
  const adminCookie = cookie;
  const members = (await api("directory")).accounts;
  assert(members.every((x) => !("secret" in x)));
  const child = members.find((a) => a.login === kid.name);
  const adult = members.find((a) => a.login === parent.name);
  const history = (await api("progress", { id: child.id })).history;
  assert.equal(history.length, 10);
  const adminPass = "only-test-new-pass";
  cookie = "";
  await api("child", kid);
  const kidSession = cookie;
  cookie = adminCookie;
  await api("resetSecret", { id: child.id, adminPass, secret: "123" }, true);
  await api(
    "resetSecret",
    { id: child.id, adminPass: "incorrect", secret: "0001" },
    true,
  );
  await api("resetSecret", { id: child.id, adminPass, secret: "0001" });
  await api("resetSecret", {
    id: adult.id,
    adminPass,
    secret: "new-parent-pass",
  });
  cookie = kidSession;
  assert(!(await api("state")).me);
  await api("child", kid, true);
  await api("child", { ...kid, pass: "0001" });
  assert.equal((await api("state")).history.length, 10);
  await api("logout");
  await api("login", parent, true);
  await api("login", { ...parent, pass: "new-parent-pass" });
  assert.equal((await api("state")).kids.length, 2);
  const parentCookie = cookie;
  cookie = adminCookie;
  const other = await api("createUser", {
    role: "adult",
    login: "other@example.org",
    secret: "another-pass",
  });
  const added = await api("createUser", {
    role: "child",
    login: "newkid",
    parent: other.id,
    secret: "0123",
  });
  await api("editUser", { id: added.id, login: "changed" });
  await api("statusUser", { id: added.id, disabled: true });
  cookie = "";
  const login = { name: "changed", pass: "0123" };
  await api("child", login, true);
  cookie = adminCookie;
  await api("statusUser", { id: added.id, disabled: false });
  assert.deepEqual((await api("progress", { id: child.id })).history, history);
  cookie = "";
  await api("child", login);
  await api("editChild", { id: added.id, login: "denied" }, true);
  cookie = parentCookie;
  const reset = { parentPass: "new-parent-pass", secret: "0789" };
  await api("resetChildPin", { ...reset, id: added.id }, true);
  await api("editChild", { id: added.id, login: "denied" }, true);
  await api("resetChildPin", { ...reset, id: adult.id }, true);
  await api(
    "resetChildPin",
    { ...reset, id: child.id, parentPass: "wrong" },
    true,
  );
  await api("editChild", { id: child.id, login: "tester2" }, true);
  await api("editChild", { id: child.id, login: "newnickname" });
  await api("resetChildPin", { ...reset, id: child.id });
  cookie = "";
  await api("child", { name: "newnickname", pass: "0001" }, true);
  await api("child", { name: "newnickname", pass: "0789" });
  assert.equal((await api("state")).history.length, 10);
  await api("issueCode", { id: child.id, proof: "new-parent-pass" }, true);
  await api("login", { ...parent, pass: "new-parent-pass" });
  const issued = await api("issueCode", {
    id: child.id,
    proof: "new-parent-pass",
  });
  const recoverChild = {
    name: "newnickname",
    code: issued.code,
    newPass: "0032",
  };
  await api("recover", { ...recoverChild, code: "incorrect" }, true);
  await api("recover", recoverChild);
  await api("recover", { ...recoverChild, newPass: "9900" }, true);
  await api("child", { name: "newnickname", pass: "0032" });
  assert.equal((await api("state")).history.length, 10);
  await api("adminLogin", { name: "admin", pass: adminPass });
  const parentCode = await api("issueCode", { id: adult.id, proof: adminPass });
  await api("recover", {
    name: parent.name,
    newPass: "reset-parent-pass",
    code: parentCode.code,
  });
  await api("login", { ...parent, pass: "reset-parent-pass" });
  await api("add", { name: "nopin", pass: "" }, true);
  await api("logout");
  const cli = execFileSync(php, ["kode-admin.php"], {
    env: { ...process.env, TK_DSN: "sqlite:" + process.cwd() + "/" + file },
  }).toString();
  await api("recover", {
    name: "admin",
    newPass: "updated-admin-pass",
    code: cli.trim().split(" ").pop(),
  });
  await api("adminLogin", { name: "admin", pass: "updated-admin-pass" });
  console.log("OK duplicate names, reset child, parent and admin, single use");
  console.log("OK parent profile, PIN, progress and family isolation");
  console.log(
    "OK directory, progress, profile edits, activation, PIN and password reset, session invalidation",
  );
  console.log("OK admin login, password change, restricted reports, editing");
  console.log("OK accounts, PIN, progression, history and roles");
} finally {
  server.kill();
  await new Promise((r) => setTimeout(r, 300));
  rmSync(file, { force: true });
}
