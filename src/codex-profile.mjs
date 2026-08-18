const freezePaths = (paths) => Object.freeze(paths.map((parts) => Object.freeze([...parts])));

// Codex Desktop 宿主事实的唯一来源。运行时只支持这一种宿主，
// 但仍集中维护端口、签名、应用路径和状态目录，避免散落硬编码。
export const CODEX_PROFILE = Object.freeze({
  id: "codex",
  label: "Codex",
  appDisplayName: "Codex（ChatGPT.app）",
  defaultCdpPort: 9341,
  rendererOrigin: "app://-",
  expectedBundleId: "com.openai.codex",
  expectedTeamId: "2DC432GLL2",
  appPathEnvVar: "HEIGE_CODEX_APP",
  macExecutableName: "ChatGPT",
  macAppNames: Object.freeze(["ChatGPT.app"]),
  windowsInstallations: Object.freeze([
    Object.freeze({ directoryName: "ChatGPT", executableName: "ChatGPT.exe" }),
    Object.freeze({ directoryName: "Codex", executableName: "Codex.exe" }),
  ]),
  bundledNodeRelativePaths: freezePaths([
    ["Contents", "Resources", "cua_node", "bin", "node"],
    ["Contents", "Resources", "cua_node", "node"],
  ]),
  windowsBundledNodeRelativePaths: freezePaths([
    ["resources", "cua_node", "node.exe"],
    ["resources", "cua_node", "bin", "node.exe"],
  ]),
  installHomeDirName: ".codex",
  stateDirName: "HeiGeCodexSkinStudio",
  menuAppearanceHelp:
    "字体颜色显示不对？这通常是 Codex 本体的外观配色不匹配。点击左下角头像👉设置👉外观👉选择 浅色/深色 主题✅即可。",
  menuNativeLabel: "原生 Codex",
});
