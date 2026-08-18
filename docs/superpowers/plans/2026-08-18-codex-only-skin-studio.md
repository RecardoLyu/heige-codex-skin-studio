# Codex-Only Skin Studio 收敛实施计划

日期：2026 年 8 月 18 日

状态：代码实现完成，待 macOS CI／双平台实机验收

目标版本：v6.0.0

## 一、目标与已确认决策

本计划把当前同时支持 Codex 与 WorkBuddy、并附带可选动画 Pet 的项目，收敛为只面向 OpenAI Codex Desktop 的主题换肤工具。

已确认的产品决策：

1. 只支持 OpenAI Codex Desktop，不再支持 WorkBuddy／腾讯 CodeBuddy 或其他 Electron 宿主。
2. 继续支持 macOS 和 Windows，不把“Codex 专用”理解为“单平台”。
3. 删除 WorkBuddy 的脚本、CSS、产品档案、renderer 分类器、文档、图片、测试和打包内容。
4. 直接删除 Pet 功能及其分发素材，不再由主项目安装或管理 Codex Pet。
5. 已经安装到用户 Codex 配置目录中的 Pet 不主动卸载，不修改用户当前宠物选择。
6. 保留 Codex 主题中心、内置主题、自定义图片主题、阅读增强、随机主题、常驻、暂停、恢复、更新检查等换肤能力。
7. 保持现有 Codex 安装目录、状态目录、主题目录和状态 schema 不变，避免老用户升级后丢失主题或状态。
8. 不修改 Codex 官方 `app.asar`、应用二进制、签名资源或模型配置，继续使用仅绑定回环地址的 CDP 注入。
9. 不重写历史 CHANGELOG；新增 v6.0.0 记录说明功能移除，并保留 v5.5.2 作为最后一个含 WorkBuddy 的历史版本。
10. 本轮不顺带重写锁、安装事务、macOS launchd 和 Windows ACL 等高风险基础设施，只做完成产品收敛所必需的局部修改。

## 二、非目标

本轮不做以下事项：

1. 不新增 Web 主题编辑器、主题市场、云同步或遥测。
2. 不改变主题协议 `schemaVersion: 1`。
3. 不迁移或清空用户主题库。
4. 不自动删除历史 WorkBuddy 状态目录，例如 `HeiGeCodexSkinStudio-workbuddy`。
5. 不自动删除用户已经安装到 Codex 中的 Miku Future Pet。
6. 不大规模拆分 `operation-lock.mjs`、`macos-launch-agent.mjs` 等安全敏感模块。
7. 不在本轮重新设计主题中心 UI。
8. 不以 `git reset --hard` 回到 WorkBuddy 加入前的提交，避免丢失之后的无关修复。

## 三、目标架构

收敛后的运行链路：

```text
Codex Skill / 平台脚本 / CLI
        │
        ▼
Codex 应用发现、签名与进程身份校验
        │
        ▼
以 127.0.0.1:9341 启动或接管 Codex CDP
        │
        ▼
严格识别 app://-/index.html 主窗口 renderer
        │
        ▼
注入 Codex CSS、主题中心和控制脚本
        │
        ▼
主题库、状态存储、常驻控制器和安全恢复
```

建议保留一个单一的 `CODEX_PROFILE` 作为宿主事实的唯一来源，但不再保留多产品注册表、产品 ID、产品选择器和通用产品分派。

建议的新模块边界：

```text
src/codex-profile.mjs        Codex 固定身份、路径名称、端口和展示文案
src/codex-app.mjs            Codex 应用发现、可执行文件、Node、进程和诊断
src/target-classifier.mjs    只识别 Codex 主窗口和宠物 overlay renderer
src/injector.mjs             只构建并注入 Codex 皮肤
src/controller.mjs           始终启用 Codex 安全控制通道
src/skin-css.mjs             Codex CSS
src/skin-menu.mjs            Codex 主题中心
```

## 四、兼容性与发布边界

### 4.1 版本边界

移除公开支持属于破坏性变化，目标版本设为 `v6.0.0`。

实施前建议保留当前版本边界：

```bash
git tag -a workbuddy-v5.5.2-final de0b8ba -m "Final release with WorkBuddy support"
git switch -c codex/codex-only
```

标签和分支是否推送由维护者在正式开发前决定，本计划本身不执行远端操作。

### 4.2 Codex 用户兼容性

以下内容必须保持不变：

- 默认 CDP 端口：`9341`。
- macOS 应用候选：`/Applications/ChatGPT.app` 和 `~/Applications/ChatGPT.app`。
- macOS 主程序：`ChatGPT.app/Contents/MacOS/ChatGPT`。
- Windows 主程序候选：`ChatGPT.exe`、`Codex.exe`。
- Bundle ID：`com.openai.codex`。
- Team ID：`2DC432GLL2`。
- 安装目录：`~/.codex/heige-codex-skin-studio`。
- macOS 状态目录：`~/Library/Application Support/HeiGeCodexSkinStudio`。
- Windows 状态目录：`%APPDATA%\HeiGeCodexSkinStudio`。
- 用户主题目录、当前主题、常驻状态和 revision 语义。

### 4.3 WorkBuddy 用户兼容性

v6.0.0 不再执行 WorkBuddy 换肤。文档应明确：

- 最后支持 WorkBuddy 的版本为 v5.5.2。
- v6.0.0 不读取、不迁移、不删除 WorkBuddy 状态目录。
- `--app workbuddy` 不再是有效 CLI 参数。
- `HEIGE_SKIN_APP` 和 `HEIGE_WORKBUDDY_APP` 不再影响运行时。

不建议为了显示弃用提示而长期保留产品分派层。可以在 v6.0.0 Release Notes 中说明迁移边界。

### 4.4 Pet 用户兼容性

删除主项目的 Pet 安装能力，但不执行反向卸载：

- 不删除 Codex 已安装 Pet 文件。
- 不修改 `~/.codex/config.toml` 中的宠物选择。
- 不在升级过程中主动清理用户 Pet 数据。
- 只从本项目源码、安装载荷和新发布的 Skill 中移除 Pet 安装器与素材。

## 五、文件处置清单

### 5.1 删除：WorkBuddy 专属文件

```text
src/skin-css-workbuddy.mjs
scripts/workbuddy-apply.command
scripts/workbuddy-enable-skin.command
scripts/workbuddy-restore.command
docs/images/workbuddy-miku-live.webp
```

### 5.2 删除：Pet 专属文件和目录

```text
custom-pet/
src/pet-installer.mjs
scripts/install-pet.command
test/custom-pet.test.mjs
test/pet-installer.test.mjs
```

Pet 删除后仍保留主题制作所需的 Miku 主题素材。`assets/miku-crops.json` 和其他被 `test/miku-asset.test.mjs` 使用的主题素材不因 Pet 删除而自动删除。

### 5.3 重命名或替换

```text
src/products.mjs              -> src/codex-profile.mjs
test/products.test.mjs        -> test/codex-profile.test.mjs
```

不建议简单把所有 profile 字段复制到多个模块。`codex-profile.mjs` 应成为 Codex 宿主静态事实的唯一来源。

### 5.4 需要修改的核心源码

```text
src/constants.mjs
src/cli.mjs
src/codex-app.mjs
src/controller.mjs
src/injector.mjs
src/lifecycle-helper.mjs
src/skin-menu.mjs
src/target-classifier.mjs
src/install-transaction.mjs
```

### 5.5 需要修改的脚本和打包文件

```text
scripts/lib/run-cli.zsh
scripts/skill-package-manifest.json
scripts/package-skill.mjs              仅在其校验逻辑引用 Pet/WorkBuddy 时修改
scripts/check-asset-provenance.mjs      仅在其规则依赖被删素材时修改
package.json
package-lock.json
output/heige-codex-skin-studio.skill
```

### 5.6 需要修改的测试

```text
test/cli.test.mjs
test/codex-app.test.mjs
test/controller.test.mjs
test/injector.test.mjs
test/install-transaction.test.mjs
test/install-transaction-crash.test.mjs
test/product-identity.test.mjs
test/release-governance.test.mjs
test/scripts.test.mjs
test/skill-package.test.mjs
test/skill-package-runtime-manifest.test.mjs
test/target-classifier.test.mjs
test/windows/entrypoints.test.ps1
```

以实际 `rg` 搜索结果为准，不凭清单假设所有文件必然需要改动。

### 5.7 需要修改的文档和生成物

```text
README.md
README.en.md
docs/manual.md
ai.txt
skill/heige-codex-skin-studio/SKILL.md
skill/heige-codex-skin-studio/README.md
ASSET_PROVENANCE.md
CHANGELOG.md
llms.txt
llms-full.txt
```

历史设计文档和历史 CHANGELOG 可以保留过去的 WorkBuddy/Pet 记录，但所有描述“当前支持能力”的文档必须改为 Codex-only。

## 六、实施任务

### Task 0：建立开发边界和基线

**目标：** 在修改前保存可追踪的版本边界，并记录基线行为。

**步骤：**

1. 确认 `main` 工作区干净并与 `origin/main` 对齐。
2. 可选创建 `workbuddy-v5.5.2-final` 标签。
3. 创建 `codex/codex-only` 开发分支。
4. 执行 `npm ci`，确保开发依赖完整。
5. 记录 Node.js、npm、Windows/macOS 环境和当前测试结果。
6. 运行源码语法检查。
7. 在支持的 CI 平台上保存当前测试基线。

**基线命令：**

```bash
node --version
npm --version
npm ci
node --check src/cli.mjs
node --test test/cli.test.mjs test/codex-app.test.mjs test/injector.test.mjs test/target-classifier.test.mjs
```

Windows 还需执行：

```powershell
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File test/windows/run-tests.ps1
pwsh -NoLogo -NoProfile -File test/windows/run-tests.ps1
```

**提交：** 本任务原则上不产生代码提交；如果新增基线记录，可使用：

```text
chore: record Codex-only refactor baseline
```

---

### Task 1：补齐 Codex 行为特征测试和测试平台确定性

**目标：** 在删除双产品分支前，锁定所有 Codex 对外事实和核心行为。

**测试先行：**

1. 新建或改写 `test/codex-profile.test.mjs`。
2. 所有 macOS 路径断言显式传 `platform: "darwin"`。
3. 所有 Windows 路径断言显式传 `platform: "win32"` 和固定 `env`。
4. 测试 `CODEX_PROFILE` 的端口、Bundle ID、Team ID、路径、可执行文件和状态目录。
5. 测试未传产品概念时仍得到原 Codex 行为。
6. 测试 CLI 不需要产品参数即可完成 list/create/apply/status/doctor 路由。
7. 测试 Codex 主窗口和 avatar overlay 的严格分类不变。
8. 测试控制服务允许来源仍只有 `app://-`。

**同时修复测试入口：**

当前 `npm test` 在 Windows 上会执行部分只适合 POSIX/macOS 的测试。推荐新增 `scripts/test.mjs` 或等价平台分发入口：

- 公共纯 Node 测试在所有平台运行。
- Windows 专属 PowerShell 合同测试由 Windows job 运行。
- macOS launchd 集成测试只在 macOS 运行。
- 需要符号链接权限的 Windows 测试先探测能力，不满足时明确 skip。

`package.json` 最终使用稳定入口，而不是无条件执行所有测试文件。

**验证：**

```bash
node --test test/codex-profile.test.mjs test/codex-app.test.mjs test/target-classifier.test.mjs
```

**提交：**

```text
test: lock existing Codex runtime behavior
```

---

### Task 2：删除 WorkBuddy 的公开入口和资源

**目标：** 先移除用户可见入口，避免内部重构期间继续形成新的 WorkBuddy 兼容负担。

**删除：**

```text
scripts/workbuddy-apply.command
scripts/workbuddy-enable-skin.command
scripts/workbuddy-restore.command
docs/images/workbuddy-miku-live.webp
```

**修改：**

1. 从 `scripts/lib/run-cli.zsh` 删除：
   - `validate_workbuddy_app`。
   - `HEIGE_SKIN_PRODUCT=workbuddy` 分支。
   - `HEIGE_WORKBUDDY_APP`。
   - WorkBuddy 系统 Node 特殊逻辑。
2. 从 CLI 命令白名单删除 `app` 选项。
3. 删除 `productFrom()`、`HEIGE_SKIN_APP` 回退和产品 ID 校验。
4. `--app` 对所有命令按未知选项拒绝。
5. 删除 WorkBuddy 相关脚本合同测试。
6. 暂不在本任务删除内部 profile/CSS，避免一个提交同时改动所有层。

**验证：**

```bash
rg -n -i "workbuddy|codebuddy|HEIGE_SKIN_APP|HEIGE_WORKBUDDY_APP" src scripts test
node --test test/cli.test.mjs test/scripts.test.mjs
```

此阶段搜索结果仍可包含尚未删除的内部 profile 和 CSS，但不应再有公开入口脚本。

**提交：**

```text
refactor: remove WorkBuddy public entrypoints
```

---

### Task 3：把多产品档案收敛为单一 Codex Profile

**目标：** 删除产品注册表和产品分派，但保留 Codex 宿主事实的单一来源。

**实施：**

1. 将 `src/products.mjs` 替换为 `src/codex-profile.mjs`。
2. 导出冻结的 `CODEX_PROFILE`，至少包含：
   - `label`。
   - `appDisplayName`。
   - `defaultCdpPort`。
   - `rendererOrigin`。
   - `expectedBundleId`。
   - `expectedTeamId`。
   - `appPathEnvVar`。
   - macOS/Windows 应用和可执行文件名。
   - Codex 自带 Node 候选相对路径。
   - 安装目录名和状态目录名。
   - 主题中心 Codex 文案。
3. 删除：
   - `DEFAULT_PRODUCT_ID`。
   - `PRODUCT_IDS`。
   - `isProductId()`。
   - `productProfile()`。
   - `productForAppPath()`。
   - `profileForAppPath()`。
   - 多产品 Map。
4. `resolveStudioPaths()` 删除 `product` 参数，保持 Codex 路径字节级兼容。
5. `codex-app.mjs` 删除所有 `product` 参数和 profile 分支。
6. Codex app candidate、可执行文件和 bundled Node 函数改为固定 Codex 行为。
7. 进程表解析恢复为“CDP 端口必须从 Codex 命令行参数可见”。
8. 诊断错误文案固定为 Codex。
9. 所有调用方移除 `product` 透传。

**风险控制：**

- 不改变 `resolveStudioPaths()` 返回字段。
- 不改变 Codex 状态根和安装根。
- 不改变进程身份对象 schema。
- 不改变 Windows Store/MSIX 发现逻辑。

**验证：**

```bash
node --test test/codex-profile.test.mjs test/codex-app.test.mjs test/constants.test.mjs
```

如果仓库没有 `test/constants.test.mjs`，不要凭空创建无价值测试；相应断言放入 `codex-profile.test.mjs`。

**提交：**

```text
refactor: collapse host profiles to Codex only
```

---

### Task 4：删除 WorkBuddy renderer、CSS 和控制通道分支

**目标：** 注入、菜单和控制器只保留 Codex 路径。

**删除：**

```text
src/skin-css-workbuddy.mjs
```

**修改 `src/target-classifier.mjs`：**

1. 删除 `WORKBUDDY_MAIN_SUFFIX`。
2. 删除 `classifyWorkBuddyTarget()` 和 `classifyWorkBuddyTargets()`。
3. 删除 `CLASSIFIERS` Map 和 `classifyTargetsFor()`。
4. 保留 `classifyCodexTarget()` 和 `classifyCodexTargets()`。
5. 保留严格的主窗口 URL 和 avatar overlay 判定。

**修改 `src/injector.mjs`：**

1. 删除 WorkBuddy CSS import。
2. 删除 `CSS_BUILDERS` 和 `skinProfile()`。
3. 删除所有公开函数的 `product` 参数。
4. 直接使用 `buildSkinCss()`。
5. 直接使用 `classifyCodexTargets()`。
6. 固定菜单文案为 Codex。

**修改 `src/controller.mjs`：**

1. 删除 `supportsControlChannel` dependency。
2. `ensureServer()` 始终启动回环控制服务器。
3. 保留 `allowedOrigins: new Set(["app://-"])`。
4. 删除无控制通道的一次性降级路径测试。
5. 不放行 `Origin: null`、`file://` 或宽泛来源。

**修改 `src/skin-menu.mjs`：**

1. 删除仅为多宿主引入的 `appearanceHelp` 和 `nativeLabel` 参数。
2. 固定为 Codex 文案。
3. 保持主题中心 DOM、ARIA、切换和原生主题行为不变。

**验证：**

```bash
node --test test/target-classifier.test.mjs test/injector.test.mjs test/controller.test.mjs test/skin-menu.test.mjs test/skin-menu.dom.test.mjs
rg -n -i "workbuddy|codebuddy|skin-css-workbuddy|supportsControlChannel" src test
```

本任务完成后，运行时代码与运行时测试中不应再出现 WorkBuddy。

**提交：**

```text
refactor: remove WorkBuddy renderer support
```

---

### Task 5：删除 Pet 功能、素材和安装事务参与项

**目标：** 主项目只分发和管理主题换肤，不再附带 Pet 安装器。

**删除：**

```text
custom-pet/
src/pet-installer.mjs
scripts/install-pet.command
test/custom-pet.test.mjs
test/pet-installer.test.mjs
```

**修改 `src/cli.mjs`：**

1. 删除 `pet-installer.mjs` import。
2. 删除 `install-pet` 命令定义。
3. 删除帮助文本中的 `install-pet`。
4. 删除 CLI 路由和默认 `custom-pet/miku-future` 路径。

**修改安装事务：**

1. 从 `src/install-transaction.mjs` 的稳定安装树必备目录中删除 `custom-pet`。
2. 更新安装事务和 crash recovery 测试中的目录清单。
3. 确认从 v5.5.2 已拥有安装树升级时，旧稳定树可被事务安全替换。
4. 确认移除安装载荷中的 `custom-pet` 不会触发“foreign extra content”误判。
5. 不调用任何用户 Pet 卸载或配置回滚逻辑。

**修改打包：**

1. 从 `scripts/skill-package-manifest.json` 删除：
   - `src/pet-installer.mjs`。
   - `custom-pet`。
   - `scripts/install-pet.command` 会随脚本目录自然消失，但需更新合同测试。
2. 更新 Skill package manifest 测试。
3. 更新 Windows/macOS 入口合同测试中的 Pet 文案断言。

**资产处理：**

1. 从 `ASSET_PROVENANCE.md` 删除已不再跟踪的 Pet spritesheet 当前资产条目。
2. 不删除仍服务于 Miku 主题的素材。
3. 用 `rg` 和 provenance 检查确认不存在悬空文件记录。

**验证：**

```bash
rg -n -i "install-pet|pet-installer|custom-pet|Miku Future" .
node --test test/cli.test.mjs test/install-transaction.test.mjs test/install-transaction-crash.test.mjs test/skill-package.test.mjs
node scripts/check-asset-provenance.mjs --check
```

允许历史 CHANGELOG 或历史设计文档包含 Pet 记录；当前代码、当前手册和新包不得再包含 Pet 安装功能。

**提交：**

```text
refactor: remove optional Pet from skin package
```

---

### Task 6：清理生命周期中的产品分支

**目标：** macOS 和 Windows 生命周期只处理 Codex。

**修改 `src/lifecycle-helper.mjs`：**

1. 删除 `hostProfile()`。
2. 删除从 `appPath` 反推产品。
3. 删除环境变量式 CDP 启动分支。
4. Codex CDP 启动固定使用：

```text
--remote-debugging-address=127.0.0.1
--remote-debugging-port=<validated-port>
```

5. continuation 调用不再拼接 `--app`。
6. 端口所有者校验要求 Codex 命令行中的 CDP 端口与目标一致。
7. 错误文案固定为 Codex。

**修改 `src/cli.mjs`：**

1. 默认端口从固定 Codex profile 读取。
2. 删除 `oneShot = !supportsControlChannel`。
3. ephemeral controller 不再传 `--app` 或为 WorkBuddy附加 `--once`。
4. `set-persistence` 不再包含 WorkBuddy 拒绝分支。
5. `doctor` 输出不再包含可选产品字段；若现有外部消费者依赖 `product: "codex"`，先通过测试确认后决定保留常量字段还是移除。

**验证：**

```bash
node --test test/cli.test.mjs test/codex-app.test.mjs test/controller.test.mjs
node --test test/live-macos-acceptance-adapters.test.mjs
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File test/windows/run-tests.ps1
```

**提交：**

```text
refactor: make lifecycle Codex-specific
```

---

### Task 7：更新文档、Skill 和版本声明

**目标：** 所有当前文档只描述 Codex 换肤。

**README：**

1. 删除 WorkBuddy 首屏横幅、截图和章节。
2. 删除 WorkBuddy 端口、Node 和一次性皮肤说明。
3. 删除 Pet 功能说明和安装方法。
4. 明确项目只支持 Codex Desktop。
5. 保留 macOS 和 Windows 支持边界及未验证声明。

**手册和 Skill：**

1. 删除所有 `--app codex|workbuddy` 说明。
2. 删除 `HEIGE_SKIN_APP`。
3. 删除 WorkBuddy 脚本入口。
4. 删除 Pet 安装章节和 Skill 意图。
5. Skill description 收敛为 Codex Desktop 主题换肤。
6. 保留“生成纯主题素材，不生成假 UI 控件”的约束。

**版本：**

1. `package.json` 和 `package-lock.json` 更新到 `6.0.0`。
2. `CHANGELOG.md` 新增 v6.0.0，说明：
   - 项目重新聚焦 Codex Desktop。
   - 移除 WorkBuddy 支持。
   - 移除 Pet 安装与分发。
   - 最后含 WorkBuddy/Pet 的历史版本边界。
3. 不删除历史版本记录。

**生成文档：**

```bash
node scripts/sync-llms.mjs
```

确保 `llms.txt` 和 `llms-full.txt` 同步。

**验证：**

```bash
rg -n -i "workbuddy|codebuddy|install-pet|Miku Future" README.md README.en.md docs/manual.md ai.txt skill llms.txt llms-full.txt
node --test test/docs-sync.test.mjs test/release-governance.test.mjs
```

**提交：**

```text
docs: reposition project as Codex-only skin studio
```

---

### Task 8：重新生成 Skill 和发布候选

**目标：** 追踪的 `.skill` 文件与源码、清单和文档完全一致，不再夹带已删除功能。

**实施：**

1. 更新 `scripts/skill-package-manifest.json`。
2. 运行确定性打包。
3. 更新发布哈希或审计处置文档中的候选哈希。
4. 检查包内文件列表。
5. 确认包中不存在 WorkBuddy 和 Pet。

**建议命令：**

```bash
node scripts/package-skill.mjs --output output/heige-codex-skin-studio.skill --source-date-epoch 1704067200
node scripts/update-release-hash.mjs
```

检查包内容时使用项目现有安全打包/读取工具，不把未知压缩包内容直接执行。

**包内禁止项：**

```text
skin-css-workbuddy.mjs
products.mjs
workbuddy-apply.command
workbuddy-enable-skin.command
workbuddy-restore.command
pet-installer.mjs
install-pet.command
custom-pet/
```

**提交：**

```text
build: regenerate Codex-only skill package for v6.0.0
```

---

### Task 9：完整验证与实机验收

**目标：** 证明删除功能没有破坏 Codex 换肤主链路。

#### 9.1 静态检查

```bash
node --check src/cli.mjs
node --check src/controller.mjs
node --check src/injector.mjs
node --check src/skin-menu.mjs
rg -n -i "workbuddy|codebuddy|HEIGE_SKIN_APP|HEIGE_WORKBUDDY_APP|install-pet|pet-installer|custom-pet" src scripts skill README.md README.en.md docs/manual.md
```

#### 9.2 Node 测试

```bash
npm test
npm run release:check
```

如果平台分发脚本尚未完成，不允许用“Windows 上完整 `node --test` 本来就失败”作为跳过验证的理由；应先完成 Task 1 的平台确定性修复。

#### 9.3 Windows 验证

```powershell
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File test/windows/run-tests.ps1
pwsh -NoLogo -NoProfile -File test/windows/run-tests.ps1
```

实机检查：

1. 传统安装版 Codex 可发现并启动。
2. Store/MSIX 路径继续保持现有发现与拒绝边界。
3. `apply.bat`、`restore.bat`、`uninstall.bat` 正常。
4. 主题中心、常驻计划任务、暂停和恢复正常。
5. 不出现 WorkBuddy 或 Pet 命令。

#### 9.4 macOS 验证

1. `scripts/*.command` 和 `scripts/lib/*.zsh` 通过 `/bin/zsh -n`。
2. 安装、应用、常驻、暂停、恢复和卸载正常。
3. Codex 签名和 `app.asar` 未改变。
4. LaunchAgent 仍只启动 Codex controller。
5. 用户已有主题和状态保持。

#### 9.5 Codex UI 实机验收

至少验证：

1. 首页应用主题。
2. 任务页应用主题。
3. 原生侧栏、输入框、审批卡和弹窗可交互。
4. 顶部主题入口和主题中心正常。
5. 内置主题切换正常。
6. 自定义图片上传和持久化正常。
7. 原生主题恢复正常。
8. 阅读增强和随机主题正常。
9. 关闭常驻后下次普通启动回到预期状态。
10. 重新安装 v6.0.0 不删除用户主题。

#### 9.6 最终仓库检查

```bash
git status --short
git diff --check
node scripts/check-asset-provenance.mjs --release
```

必须满足：

- 工作区只包含计划内修改。
- 无尾随空格和冲突标记。
- 追踪的 `.skill` 与确定性重建结果一致。
- 文档、清单、包内容和版本一致。

## 七、回滚策略

每个任务保持独立 commit，出现回归时按层回滚，不使用破坏工作区的硬重置。

推荐回滚顺序：

1. 打包或文档问题：只回滚 Task 7/8。
2. Pet 安装树升级问题：只回滚 Task 5。
3. Codex 注入或主题中心问题：回滚 Task 4/6。
4. 应用发现或路径问题：回滚 Task 3。
5. 公开入口问题：回滚 Task 2。

不要在回滚 WorkBuddy 删除时放宽控制服务来源校验，也不要以恢复 `Origin: null` 支持作为临时修复。

## 八、风险清单

### 高风险

1. 安装事务移除 `custom-pet` 后，旧版已拥有稳定安装树的升级判定可能变化。
2. 移除多产品参数后，生命周期 continuation 或后台 controller 可能残留 `--app`。
3. 追踪的 `.skill` 若未重建，会继续分发已删除源码。
4. Windows 和 macOS 平台测试入口不同，容易出现单平台绿、另一平台失败。

### 中风险

1. `doctor` JSON 删除 product 字段可能影响外部脚本。
2. 固定主题中心文案时可能改变菜单快照测试。
3. 删除 Pet 后 provenance 和 package manifest 可能残留悬空记录。
4. 文档生成物可能与 README/Skill 不同步。

### 低风险

1. 删除 WorkBuddy 截图和脚本。
2. 删除 WorkBuddy CSS 和分类器，在 Codex 特征测试完整时风险可控。
3. 删除 README WorkBuddy 宣传内容。

## 九、完成标准

以下条件全部满足才算完成：

1. 运行时源码中不存在 WorkBuddy/CodeBuddy 产品支持。
2. CLI 不再接受 `--app`，也不读取 WorkBuddy 产品环境变量。
3. 发布包中不存在 WorkBuddy CSS、脚本或档案。
4. 主项目中不存在 Pet 安装器、Pet 素材或 `install-pet` 命令。
5. 升级不会删除用户已安装 Pet，也不会修改宠物选择。
6. Codex macOS 和 Windows 换肤主链路通过自动化测试。
7. Codex 实机主题切换、自定义主题、常驻、暂停和恢复通过验收。
8. Codex 状态目录和主题库与 v5.5.2 保持兼容。
9. `npm test`、平台测试和 `npm run release:check` 全部通过。
10. 追踪的 `.skill` 可以确定性重建，且包内容只包含 Codex 换肤能力。
11. README、手册、Skill、llms 和 CHANGELOG 对当前能力描述一致。
12. v6.0.0 Release Notes 明确指出 v5.5.2 是最后一个包含 WorkBuddy/Pet 的历史版本。

## 十、推荐提交序列

```text
test: lock existing Codex runtime behavior
refactor: remove WorkBuddy public entrypoints
refactor: collapse host profiles to Codex only
refactor: remove WorkBuddy renderer support
refactor: remove optional Pet from skin package
refactor: make lifecycle Codex-specific
test: make local test entry platform-aware
docs: reposition project as Codex-only skin studio
build: regenerate Codex-only skill package for v6.0.0
```

每个 commit 完成后运行该任务对应的最小测试集；合并前再运行完整测试和双平台验收。
