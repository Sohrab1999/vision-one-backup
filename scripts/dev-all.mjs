// ─────────────────────────────────────────────────────────────────────────────────────
// R10 — چرخهٔ حیات ترکیبی: وب‌اپ (:3000) + مینی‌سرویس دوئل (:3003) با یک فرمان.
//   اجرا: bun run dev:all
// هر دو فرزندspawn می‌شوند، خروجی با پیش‌فیکس [web]/[duel] به stdout می‌رود،
// سیگنال‌ها (SIGINT/SIGTERM) به هر دو منتقل می‌شود و خروج هر فرزند دیگری را هم
// متوقف می‌کند (بدون یتیم ماندن پروسس). صفر نوشتن داده — فقط مدیریت پروسس.
// ─────────────────────────────────────────────────────────────────────────────────────

import { spawn } from "node:child_process";

const children = [];

function launch(label, command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    env: process.env,
    stdio: ["ignore", "pipe", "pipe"],
  });
  const tag = label === "web" ? "[web]  " : "[duel] ";
  const forward = (buf) => {
    for (const line of buf.toString().split("\n")) {
      if (line.trim().length > 0) process.stdout.write(`${tag}${line}\n`);
    }
  };
  child.stdout.on("data", forward);
  child.stderr.on("data", forward);
  child.on("exit", (code) => {
    process.stdout.write(`${tag}exit code=${code}\n`);
    shutdown(code ?? 1);
  });
  children.push(child);
  return child;
}

let shuttingDown = false;
function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const c of children) {
    try {
      if (c.exitCode === null && !c.killed) c.kill("SIGTERM");
    } catch {
      /* فرزند ممکن است قبلاً مرده باشد */
    }
  }
  // مهلت ۳ ثانیه‌ای برای فرزندها — سپس خروج اجباری
  setTimeout(() => process.exit(exitCode), 3000).unref();
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

launch("web", "bun", ["run", "dev"], process.cwd());
launch("duel", "bun", ["run", "dev:duel"], process.cwd());
