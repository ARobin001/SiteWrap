# SiteWrap Skill Architecture

一套用于把**已获授权的现有网站**封装为 Windows/macOS Electron 桌面客户端的可复用 Skill。  
它把“封装”拆成可审计的阶段：授权 → 侦察 → 规格 → 安全骨架 → 桌面产品层 → 可选美化层 → 打包 → 真机验收 → 发布。

> 这不是“输入网址自动生成 App”的黑盒。它是一个由阶段门禁、参考知识、文档模板和校验脚本组成的专业工作流。

---

## 1. 设计目标

| 目标 | 设计要求 |
|---|---|
| 安全 | 默认不信任远程页面；不削弱 Electron 隔离；不关闭 TLS |
| 授权 | 仅封装有授权的网站；不绕过登录/付费墙/DRM |
| 可复用 | 与具体业务无关；具体业务只作为案例 |
| 可审计 | 每个阶段都有文件产出和人工确认门禁 |
| 可落地 | 直接提供 Forge 打包、DMG/NSIS、测试矩阵和发布清单 |
| 不混淆阶段 | “原生外壳”“页面美化”“重做 UI”三种模式明确分开 |
| 可验证 | 提供安全扫描、规格校验、发布校验脚本与评测用例 |

---

## 2. Skill 架构

```text
                  ┌──────────────────────────┐
                  │         SKILL.md         │
                  │  编排器 / 阶段门禁 / 契约  │
                  └────────────┬─────────────┘
                               │
       ┌───────────────────────┼────────────────────────┐
       │                       │                        │
       ▼                       ▼                        ▼
┌────────────┐         ┌────────────┐           ┌────────────┐
│ references │         │ templates  │           │  scripts   │
│ 专业参考   │         │ 产出模板   │           │ 自动校验   │
└─────┬──────┘         └─────┬──────┘           └─────┬──────┘
      │                      │                        │
      ├─ 侦察 Playbook       ├─ 侦察报告              ├─ 初始化文档
      ├─ 安全基线            ├─ 封装规格              ├─ 校验规格
      ├─ 桌面外壳             ├─ 安全报告              ├─ 审计 Electron
      ├─ 下载/工作空间        ├─ 验收报告              └─ 校验发布资产
      ├─ 美化层              ├─ AI 施工指令
      ├─ 打包/发布            └─ JSON 示例
      ├─ 验收矩阵
      └─ 反模式
                               │
                               ▼
                        ┌────────────┐
                        │   evals    │
                        │ 触发/质量  │
                        └────────────┘
                               │
                               ▼
                        ┌────────────┐
                        │ examples   │
                        │ 授权案例   │
                        └────────────┘
```

### 各层职责

| 层 | 作用 | 加载方式 |
|---|---|---|
| `SKILL.md` | 定义何时启用、阶段顺序、门禁、输入/输出契约、硬性禁止 | 始终加载 |
| `references/` | 各阶段的专业细节与检查清单 | 按阶段按需读取 |
| `templates/` | 可直接复制的项目文档/规格模板 | 按阶段复制 |
| `scripts/` | 文档初始化、规格校验、安全审计、发布资产校验 | 按需执行 |
| `evals/` | 触发、安全、质量回归用例 | 修改 Skill 后回归 |
| `examples/` | 已脱敏的授权系统案例 | 需要参考时读取 |
| `skill.manifest.json` | 机器可读的阶段/门禁/模板/脚本清单 | 架构集成/自动化使用 |

采用**渐进式披露**：Skill 入口只保留编排与硬约束，细节放到 reference，避免一次加载所有内容。

---

## 3. 阶段模型

```text
Gate 0  授权与环境
  ↓
Gate 1  只读侦察报告
  ↓
Gate 2  封装规格确认
  ↓
Gate 3  安全骨架可运行
  ↓
Gate 4  账号 + 工作空间 + 下载链路
  ↓
Gate 5  桌面产品层
  ↓
Gate 6  可选页面美化层
  ↓
Gate 7  安装包 + 双平台验收
  ↓
Gate 8  发布/RC 标记
```

### 门禁规则

- Gate 0/1/2 未通过，不开始大规模编码。
- Gate 3 未通过，不实现下载和本地文件操作。
- Gate 4 未通过，不进入美化。
- Gate 7 未通过，不写“双平台通过”。
- 无签名证书时只能是未签名 RC。

---

## 4. 输入契约

必需：

```json
{
  "targetUrl": "https://example.com",
  "authorization": "owner-or-written-permission",
  "environment": "staging",
  "trustedOrigins": ["https://example.com"],
  "auth": {
    "type": "cookie-session",
    "probePath": "/api/auth/me"
  },
  "platforms": ["macos-arm64", "windows-x64"],
  "branding": {
    "logo": "./branding/logo.png",
    "appName": "Example Desktop"
  },
  "signing": {
    "macos": false,
    "windows": false
  }
}
```

按需：

- 下载端点与元数据字段
- 工作空间/分类目录
- 权限需求（麦克风、通知等）
- 是否允许美化和 CSS 注入
- 目标安装/升级策略

缺关键项时追问，不猜测。

---

## 5. 输出契约

项目最终至少包含：

```text
docs/wrapper/recon.md
docs/wrapper/wrapper-spec.md
docs/wrapper/security.md
docs/wrapper/acceptance.md
README.md
src/
release/
evidence/
```

另需：

- SHA-256 校验值
- 未签名/未公证标记（如签名不足）
- Windows/macOS 目标平台真机结果
- 安装/卸载/回滚说明

---

## 6. 工具

在项目根目录执行时，先定义 Skill 路径：

```bash
SKILL_DIR=".claude/skills/sitewrap"
```

全局安装后使用 `SKILL_DIR="$HOME/.claude/skills/sitewrap"`。

### 初始化文档

```bash
node "$SKILL_DIR/scripts/init-wrapper-docs.mjs" \
  --output ./docs/wrapper \
  --app-name "Example Desktop" \
  --url "https://example.com"
```

### 校验封装规格

```bash
node "$SKILL_DIR/scripts/validate-wrapper-spec.mjs" docs/wrapper/wrapper-spec.json
```

### 审计 Electron 安全配置

```bash
node "$SKILL_DIR/scripts/audit-electron-security.mjs" ./src
```

检查高风险配置：`nodeIntegration=true`、`contextIsolation=false`、`sandbox=false`、`webSecurity=false`、忽略证书、`webviewTag=true` 等。

### 校验发布资产

```bash
node "$SKILL_DIR/scripts/check-release-assets.mjs" --release ./release
```

检查安装包、SHA-256 文件、校验值是否匹配。

---

## 7. 质量与评测

`evals/cases.json` 覆盖：

- 正向触发：网址封装、Electron wrapper、下载目录、桌面美化
- 负向触发：普通网页开发、不需要封装的 API 问题
- 安全：未授权网站应停止
- 门禁：缺输入时先提问，不直接编码
- 发布：无证书时不得宣称正式版
- 真机：不得用 macOS 结果代替 Windows 验收

修改 SKILL 或 references 后，应按 `evals/README.md` 手工/自动回归。

---

## 8. 必需遵守的安全底线

- 不绕过认证、验证码、付费墙、DRM、访问控制。
- 不关闭 `contextIsolation`、`sandbox`、`webSecurity`。
- 不为远程页面开放 Node/文件系统。
- 不关闭 HTTPS 校验。
- 不保存明文密码或模型密钥。
- 不自动批量下载服务器数据。
- 不把未签名包称为正式版。
- 不把 macOS 测试当作 Windows 验收。
- 美化层仅授权页面 + CSS 优先 + 可关闭 + 可回滚。

---

## 9. 扩展指南

新增能力时：

1. 先增加 `references/` 中的专业说明。
2. 如需产物，增加 `templates/`。
3. 如需自动化校验，增加 `scripts/`。
4. 更新 `SKILL.md` 的阶段/契约。
5. 在 `evals/cases.json` 增加回归用例。
6. 更新版本号与变更说明。

不要让 `SKILL.md` 变成大杂烩；入口只放编排和约束。

---

## 10. 安装与调用

项目内已位于：

```text
.claude/skills/sitewrap/
```

全局安装：

```bash
cp -R .claude/skills/sitewrap ~/.claude/skills/
```

调用示例：

```text
用 sitewrap 帮我封装 https://app.example.com
```

或：

```text
/sitewrap
```

---

## 11. 版本与兼容性

- 当前版本：`1.0`
- 面向 Electron 30+（示例使用 45.x）、TypeScript、Electron Forge 7/8。
- macOS 安装器说明基于 `hdiutil`；Windows 安装器基于 NSIS。
- 签名/公证与代码仓库分离，证书不得提交到仓库。

---

## 12. 非目标

- 不是网页爬虫。
- 不是未授权换皮工具。
- 不是自动破解登录的自动化机器人。
- 不是通用低代码 App 生成器。
- 不替代目标网站自身的前端设计系统；美化只能作为受控增强层。
