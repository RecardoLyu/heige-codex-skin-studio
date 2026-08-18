import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Keep this allowlist explicit: Windows cannot safely run suites that require POSIX
// modes, macOS lifecycle tools, symbolic-link privileges, or production ACL changes.
const WINDOWS_SAFE_TESTS = Object.freeze([
  "test/bundled-presets.test.mjs",
  "test/cdp-client.test.mjs",
  "test/codex-app.test.mjs",
  "test/codex-profile.test.mjs",
  "test/control-server.test.mjs",
  "test/controller.test.mjs",
  "test/docs-sync.test.mjs",
  "test/image-metadata.test.mjs",
  "test/injector.test.mjs",
  "test/miku-asset.test.mjs",
  "test/outer-transaction-validator.test.mjs",
  "test/process-identity.test.mjs",
  "test/product-identity.test.mjs",
  "test/resource-limits.test.mjs",
  "test/skill-package-runtime-manifest.test.mjs",
  "test/skin-css.test.mjs",
  "test/skin-menu.dom.test.mjs",
  "test/skin-menu.test.mjs",
  "test/target-classifier.test.mjs",
  "test/theme-save-perf.test.mjs",
  "test/update-check.test.mjs",
  "test/windows-installer-contract.test.mjs",
  "test/windows-launcher-contract.test.mjs",
  "test/windows-powershell-security-contract.test.mjs",
  "test/windows-runtime.test.mjs",
]);

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, "..");
const forwardedArgs = process.argv.slice(2);
// An empty file list preserves native node --test discovery on Linux and macOS.
const selectedTests = process.platform === "win32" ? WINDOWS_SAFE_TESTS : [];
const runnerArgs = ["--test", ...forwardedArgs, ...selectedTests];

const exitCode = await new Promise((resolveExitCode) => {
  const child = spawn(process.execPath, runnerArgs, {
    cwd: repoRoot,
    env: process.env,
    stdio: "inherit",
    windowsHide: true,
  });

  child.once("error", (error) => {
    console.error(`Failed to start the Node test runner: ${error.message}`);
    resolveExitCode(1);
  });

  child.once("exit", (code, signal) => {
    if (signal !== null) {
      console.error(`Node test runner terminated by signal ${signal}.`);
      resolveExitCode(1);
      return;
    }
    resolveExitCode(code ?? 1);
  });
});

process.exitCode = exitCode;
