import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const api = spawn(process.execPath, ["--watch", "src/index.js"], {
  cwd: resolve(root, "server"),
  stdio: ["inherit", "pipe", "pipe"],
});

let web;
let stopping = false;
let markApiReady;

function forwardOutput(child, label, onOutput) {
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (text) => {
    process.stdout.write(`[${label}] ${text}`);
    onOutput?.(text);
  });
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (text) => process.stderr.write(`[${label}] ${text}`));
}

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of [api, web]) {
    if (child && child.exitCode === null && child.signalCode === null) child.kill();
  }
}

function waitForApi() {
  return new Promise((resolveReady, reject) => {
    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      callback(value);
    };
    const timeout = setTimeout(() => {
      finish(reject, new Error("API did not become ready within 60 seconds. Check MongoDB and server output."));
    }, 60_000);
    markApiReady = () => finish(resolveReady);
    api.once("error", (error) => finish(reject, new Error(`Could not start the API: ${error.message}`)));
    api.once("exit", (code, signal) => {
      finish(
        reject,
        new Error(`API exited before it was ready (code ${code ?? "none"}, signal ${signal ?? "none"}).`)
      );
    });
  });
}

const apiReady = waitForApi();
let apiOutput = "";
forwardOutput(api, "api", (text) => {
  apiOutput = (apiOutput + text).slice(-128);
  if (apiOutput.includes("API listening on port")) markApiReady?.();
});

process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());
api.on("exit", (code) => {
  if (!stopping) stop(code ?? 1);
});

try {
  await apiReady;
} catch (error) {
  if (!stopping) {
    console.error(`[dev:all] ${error.message}`);
    stop(1);
  }
}

if (!stopping) {
  web = spawn(process.execPath, ["node_modules/vite/bin/vite.js"], {
    cwd: root,
    stdio: ["inherit", "pipe", "pipe"],
  });
  forwardOutput(web, "web");
  web.on("error", (error) => {
    console.error(`[dev:all] Could not start the web app: ${error.message}`);
    stop(1);
  });
  web.on("exit", (code) => {
    if (!stopping) stop(code ?? 1);
  });
}
