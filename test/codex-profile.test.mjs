import assert from "node:assert/strict";
import test from "node:test";

import {
  bundledNodeCandidates,
  codexAppCandidates,
  codexInstallation,
} from "../src/codex-app.mjs";
import { CODEX_PROFILE } from "../src/codex-profile.mjs";
import {
  CODEX_RENDERER_ORIGIN,
  DEFAULT_CDP_PORT,
  EXPECTED_BUNDLE_ID,
  EXPECTED_TEAM_ID,
  resolveStudioPaths,
} from "../src/constants.mjs";

test("Codex profile is the single immutable host identity", () => {
  assert.equal(CODEX_PROFILE.id, "codex");
  assert.equal(CODEX_PROFILE.defaultCdpPort, 9341);
  assert.equal(CODEX_PROFILE.rendererOrigin, "app://-");
  assert.equal(CODEX_PROFILE.expectedBundleId, "com.openai.codex");
  assert.equal(CODEX_PROFILE.expectedTeamId, "2DC432GLL2");
  assert.equal(CODEX_PROFILE.appPathEnvVar, "HEIGE_CODEX_APP");
  assert.equal(Object.isFrozen(CODEX_PROFILE), true);
  assert.equal(Object.isFrozen(CODEX_PROFILE.windowsInstallations), true);
  assert.equal(Object.isFrozen(CODEX_PROFILE.bundledNodeRelativePaths), true);
  assert.equal(DEFAULT_CDP_PORT, CODEX_PROFILE.defaultCdpPort);
  assert.equal(CODEX_RENDERER_ORIGIN, CODEX_PROFILE.rendererOrigin);
  assert.equal(EXPECTED_BUNDLE_ID, CODEX_PROFILE.expectedBundleId);
  assert.equal(EXPECTED_TEAM_ID, CODEX_PROFILE.expectedTeamId);
});

test("Codex paths remain byte-compatible on macOS and Windows", () => {
  const mac = resolveStudioPaths({
    home: "/Users/example",
    platform: "darwin",
    env: {},
  });
  assert.equal(mac.installRoot, "/Users/example/.codex/heige-codex-skin-studio");
  assert.equal(mac.stateRoot, "/Users/example/Library/Application Support/HeiGeCodexSkinStudio");

  const windows = resolveStudioPaths({
    home: "C:\\Users\\example",
    platform: "win32",
    env: { APPDATA: "C:\\Users\\example\\AppData\\Roaming" },
  });
  assert.equal(windows.installRoot, "C:\\Users\\example\\.codex\\heige-codex-skin-studio");
  assert.equal(windows.stateRoot, "C:\\Users\\example\\AppData\\Roaming\\HeiGeCodexSkinStudio");
});

test("Codex app and bundled Node candidates are deterministic per platform", () => {
  assert.deepEqual(
    codexAppCandidates({ platform: "darwin", home: "/Users/example", env: {} }),
    ["/Applications/ChatGPT.app", "/Users/example/Applications/ChatGPT.app"],
  );
  assert.deepEqual(
    codexAppCandidates({
      platform: "win32",
      home: "C:\\Users\\example",
      env: {
        LOCALAPPDATA: "C:\\Users\\example\\AppData\\Local",
        ProgramFiles: "C:\\Program Files",
      },
    }),
    [
      "C:\\Users\\example\\AppData\\Local\\Programs\\ChatGPT\\ChatGPT.exe",
      "C:\\Users\\example\\AppData\\Local\\Programs\\Codex\\Codex.exe",
      "C:\\Program Files\\ChatGPT\\ChatGPT.exe",
      "C:\\Program Files\\Codex\\Codex.exe",
    ],
  );
  assert.deepEqual(
    bundledNodeCandidates("/Applications/ChatGPT.app", { platform: "darwin" }),
    [
      "/Applications/ChatGPT.app/Contents/Resources/cua_node/bin/node",
      "/Applications/ChatGPT.app/Contents/Resources/cua_node/node",
    ],
  );
  assert.equal(
    codexInstallation("/Applications/ChatGPT.app", { platform: "darwin" }).executablePath,
    "/Applications/ChatGPT.app/Contents/MacOS/ChatGPT",
  );
});
