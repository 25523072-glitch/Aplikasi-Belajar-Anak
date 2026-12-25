import tls from "node:tls";
import { spawn, execFileSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { strict as assert } from "node:assert";
const base = process.cwd() + "/storage/mail-test-" + Date.now();
const php = process.env.PHP || "D:/xampp/php/php.exe";
const messages = [];
const smtp = tls.createServer(
  {
    key: readFileSync(process.argv[2]),
    cert: readFileSync(process.argv[3]),
  },
  (socket) => {
    let pending = "",
      body = null,
      auth = false;
    socket.write("220 localhost ESMTP\r\n");
    socket.on("data", (chunk) => {
      pending += chunk;
      while (pending.includes("\r\n")) {
        const end = pending.indexOf("\r\n"),
          line = pending.slice(0, end);
        pending = pending.slice(end + 2);
        if (body !== null) {
          if (line !== ".") {
            body.push(line);
            continue;
          }
          messages.push(body);
          body = null;
        }
        if (line.startsWith("EHLO"))
          socket.write("250-localhost\r\n250 AUTH PLAIN\r\n");
        else if (line === "AUTH PLAIN") {
          auth = true;
          socket.write("334 \r\n");
        } else if (auth || line.startsWith("AUTH")) {
          auth = false;
          socket.write("235 OK\r\n");
        } else if (line === "DATA") {
          body = [];
          socket.write("354 Ready\r\n");
        } else if (line === "QUIT") socket.end("221 bye\r\n");
        else socket.write("250 OK\r\n");
      }
    });
  },
);
await new Promise((r) => smtp.listen(0, "127.0.0.1", r));
const env = {
  ...process.env,
  TK_DSN: "sqlite:" + base,
  TK_SMTP_URL: "smtps://127.0.0.1:" + smtp.address().port,
  TK_SMTP_CA: process.argv[3],
  TK_MAIL_FROM: "test@example.org",
  TK_ADMIN_EMAIL: "admin@example.org",
  TK_MAIL_PASSWORD: "fake-test",
};
const server = spawn(php, ["-S", "127.0.0.1:18358", "-t", "public"], {
  env,
  windowsHide: true,
});
server.stderr.on("data", (d) => {
  if (/error|exception|warning/i.test(d)) console.log(String(d));
});
let cookie = "";
async function api(op, props, fail = false) {
  const r = await fetch("http://127.0.0.1:18358/api.php", {
    method: "POST",
    headers: { cookie, "X-Taman": "1" },
    body: JSON.stringify({ op, ...props }),
  });
  cookie = r.headers.get("set-cookie")?.split(";")[0] || cookie;
  const a = await r.json();
  assert.equal(!!a.error, fail, op + " " + a.error);
  assert(!a.code);
}
try {
  await new Promise((r) => setTimeout(r, 700));
  execFileSync(
    php,
    [
      "-r",
      'require "database.php";sql("INSERT INTO administrators VALUES(1,?,2)",password_hash("test",PASSWORD_DEFAULT));',
    ],
    { env },
  );
  await api("register", { name: "family@example.org", pass: "test-password" });
  await api("add", { name: "kid", avatar: 0, pass: "1122" });
  await api("logout", {});
  await api("mailCode", { name: "unknown" });
  assert.equal(messages.length, 0);
  for (const name of ["kid", "family@example.org", "admin"]) {
    await api("mailCode", { name, email: "wrong@example.org" });
    const msg = messages.at(-1);
    assert(
      msg.includes(
        "To: <" + (name === "admin" ? "admin" : "family") + "@example.org>",
      ),
    );
    await api("mailCode", { name }, true);
    const code = msg.find((s) => /^[a-f0-9]{16}$/.test(s));
    assert(code);
    await api("recover", {
      name,
      code,
      newPass: name === "kid" ? "0123" : "replacement-pass",
    });
    console.log("OK SMTP + recovery", name);
  }
  assert.equal(messages.length, 3);
} finally {
  server.kill();
  smtp.close();
  await new Promise((r) => setTimeout(r, 300));
  rmSync(base, { force: true });
}
