import { homedir } from "node:os";
import { posix, win32 } from "node:path";

import { CODEX_PROFILE } from "./codex-profile.mjs";

export const PRODUCT_ID = "heige-codex-skin-studio";
export const PRODUCT_NAME = "HeiGe Codex Skin Studio";
export const STATE_SCHEMA_VERSION = 2;
export const THEME_SCHEMA_VERSION = 1;
export const DEFAULT_THEME_ID = "miku-488137";
export const NATIVE_THEME_ID = "__heige_native__";
export const DEFAULT_CDP_PORT = CODEX_PROFILE.defaultCdpPort;
export const CODEX_RENDERER_ORIGIN = CODEX_PROFILE.rendererOrigin;
export const EXPECTED_BUNDLE_ID = CODEX_PROFILE.expectedBundleId;
export const EXPECTED_TEAM_ID = CODEX_PROFILE.expectedTeamId;

// 只放行 CSS 认得的三/四/六/八位 hex，5/7 位在 CSS 里是无效色会静默失效
export const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

export function resolveStudioPaths({
  home = homedir(),
  platform = process.platform,
  env = process.env,
} = {}) {
  const pathApi = platform === "win32" ? win32 : posix;
  const installRoot = pathApi.join(home, CODEX_PROFILE.installHomeDirName, PRODUCT_ID);
  const stateRoot =
    platform === "win32"
      ? pathApi.join(env.APPDATA ?? pathApi.join(home, "AppData", "Roaming"), CODEX_PROFILE.stateDirName)
      : pathApi.join(home, "Library", "Application Support", CODEX_PROFILE.stateDirName);

  return {
    installRoot,
    stateRoot,
    statePath: pathApi.join(stateRoot, "state.json"),
    sessionPath: pathApi.join(stateRoot, "session.json"),
    transitionPath: pathApi.join(stateRoot, "transition.json"),
    lockPath: pathApi.join(stateRoot, "operation.lock"),
    logPath: pathApi.join(stateRoot, "injector.log"),
    userThemesRoot: pathApi.join(stateRoot, "themes"),
  };
}
