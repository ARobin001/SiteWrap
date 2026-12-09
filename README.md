# SiteWrap

<p align="center">
  <img src="assets/sitewrap.svg" width="112" alt="SiteWrap">
</p>

<p align="center">
  <strong>把已获授权的网站，封装成安全、可安装、可美化的桌面客户端。</strong>
</p>

<p align="center">
  Electron · TypeScript · Electron Forge · Claude Skill
</p>

<p align="center">
  <a href="https://github.com/ARobin001/SiteWrap/actions/workflows/validate.yml">
    <img src="https://github.com/ARobin001/SiteWrap/actions/workflows/validate.yml/badge.svg?branch=main" alt="Validate SiteWrap">
  </a>
</p>

<p align="center">
  <code>private preview</code> · <code>v1.0.0</code> · <code>Node 22</code> · <code>13 self-test checks</code>
</p>

> **SiteWrap** 是一个面向专业交付的网站桌面化 Skill。  
> 核心不是“把网页塞进一个窗口”，而是把授权、安全、登录态、下载归档、工作空间、桌面体验、安装包和真机验收组织成一套有门禁的工程流程。

---

## 目录

- [为什么需要 SiteWrap](#为什么需要-sitewrap)
- [核心能力](#核心能力)
- [工作流](#工作流)
- [安全边界](#安全边界)
- [桌面体验与美化](#桌面体验与美化)
- [安装 Skill](#安装-skill)
- [快速开始](#快速开始)
- [工具链](#工具链)
- [输出契约](#输出契约)
- [仓库结构](#仓库结构)
- [质量与评测](#质量与评测)
- [当前状态](#当前状态)
- [使用边界](#使用边界)
- [许可](#许可)

---

## 为什么需要 SiteWrap

普通“网页转桌面”工具通常只解决窗口和打包：

```text
网址 → Electron 窗口 → EXE
```

真正交付给员工或客户的客户端还要回答：

- 这个网站有封装授权吗？
- 登录态怎么复用？退出/切换账号怎么处理？
- 哪些域名可信？哪些链接该交给系统浏览器？
- 下载怎么拦截、怎么确认完整、怎么防止覆盖？
- 文件应该放在哪？怎么按项目/对象分类？
- 多账号共用电脑时，本地数据怎么隔离？
- 无权限、磁盘不足、断网、证书错误怎么提示？
- 安装包在 Windows/macOS 真机能验吗？
- 没有签名证书时，怎么诚实地标记 RC？

SiteWrap 把这些要求写成了阶段、门禁、模板和校验脚本。

**它不是自动爬站/仿站工具。** 它只用于有权封装的网站。

---

## 核心能力

| 领域 | 能力 |
|---|---|
| 授权 | 授权门禁、品牌使用确认、不绕过访问控制 |
| 侦察 | 登录、Cookie、SSO、可信域名、下载机制、权限、视觉兼容性 |
| 安全 | Electron 隔离基线、最小 Preload/IPC、路径边界、TLS 校验 |
| 桌面壳 | 独立窗口、图标、菜单、快捷键、单实例、窗口记忆 |
| 工作空间 | 账号目录、分类目录、自定义根目录、权限/磁盘提示 |
| 下载归档 | 进度、临时文件、完整性校验、防重名、失败重试、账号隔离 |
| 体验 | 设置、下载记录、离线/错误页、通知、空态 |
| 美化 | 原生外壳优先；授权范围内可选 CSS 层，可关闭、可回滚 |
| 打包 | Electron Forge、macOS DMG、Windows NSIS、SHA-256 |
| 验收 | 双平台真机矩阵、签到式门禁、RC/正式版区分 |
| 交付 | README、安全报告、验收报告、运维说明、证据目录 |

---

## 工作流

```mermaid
flowchart LR
  A[Authorized Website] --> B[Read-only Recon]
  B --> C[Wrapper Specification]
  C --> D[Electron Security Skeleton]
  D --> E[Accounts + Workspace + Downloads]
  E --> F[Desktop Shell]
  F --> G[Optional CSS Beautification]
  G --> H[Forge Packaging]
  H --> I[macOS / Windows Real-machine Acceptance]
  I --> J[Release or Unsigned RC]
```

### 阶段门禁

| Gate | 阶段 | 必须产出 | 未通过时 |
|---|---|---|---|
| G0 | 授权与环境 | 授权结论 | 停止 |
| G1 | 只读侦察 | `docs/wrapper/recon.md` | 不编码 |
| G2 | 封装规格 | `wrapper-spec.md/json` | 不动业务代码 |
| G3 | 安全骨架 | 安全审计通过 | 不做下载/文件能力 |
| G4 | 账号/工作空间/下载 | 测试通过 | 不做美化 |
| G5 | 桌面产品层 | 设置/下载/错误页可用 | 不打包 |
| G6 | 可选美化 | 可关闭、无遮挡 | 不发布 |
| G7 | 打包 | 安装包 + 校验值 | 不宣称可安装 |
| G8 | 真机验收 | 目标平台证据 | 不宣称平台通过 |

---

## 安全边界

强制基线：

```ts
webPreferences: {
  nodeIntegration: false,
  contextIsolation: true,
  sandbox: true,
  webSecurity: true,
  allowRunningInsecureContent: false,
  webviewTag: false
}
```

- 远程页面没有 Node、文件系统或 Preload 桥。
- 本地设置/下载/错误页面才暴露最小 IPC。
- 每个 IPC 校验来源窗口、frame URL、参数和路径。
- 只允许可信 origin 在应用内导航；外部 http/https 交系统浏览器。
- 不关闭 HTTPS 证书校验。
- 不保存明文密码或模型密钥。
- 下载先写临时文件，完整性校验后才标记“已保存”。
- 不接受任意文件读取、任意命令、路径穿越。
- 麦克风等权限按合法场景申请，默认拒绝摄像头与屏幕采集。

运行安全审计：

```bash
node scripts/audit-electron-security.mjs ./src
```

---

## 桌面体验与美化

SiteWrap 把“好看”拆成三层：

### 1. 原生桌面外壳（默认）

- 原版/品牌图标、启动页
- 设置、下载记录、错误页
- 原生菜单、快捷键、通知
- 统一颜色、字体、间距、圆角、焦点态
- 窗口状态、单实例、下载完成提示

### 2. 授权 CSS 美化层（可选）

- 只对可信 origin 注入版本化 CSS
- 不注入业务 JS、不改 DOM 行为
- 可开关、可回滚
- 不遮挡登录错误、权限弹窗、支付/审批按钮
- 需要视觉回归测试

### 3. 本地重做界面（高成本）

调用网站 API 重建 UI，属于二次前端开发，不属于轻量封装。

> 没有授权时，只做原生外壳；不修改第三方页面。

---

## 安装 Skill

### 方式一：克隆为全局 Claude Skill

```bash
git clone https://github.com/ARobin001/SiteWrap.git ~/.claude/skills/sitewrap
```

之后在 Claude 中调用：

```text
/sitewrap
```

或直接描述：

```text
用 sitewrap 帮我把这个已授权的内部系统封装成桌面客户端
```

### 方式二：项目内安装

```bash
mkdir -p .claude/skills
git clone https://github.com/ARobin001/SiteWrap.git .claude/skills/sitewrap
```

### 方式三：只作为 SOP/模板仓库

直接阅读：

- [`SKILL.md`](SKILL.md) — Skill 编排入口
- [`references/`](references/) — 专业参考
- [`templates/`](templates/) — 项目模板
- [`examples/case-study-authorized-system.md`](examples/case-study-authorized-system.md) — 案例

---

## 快速开始

在任意项目中：

```bash
SKILL_DIR="${SKILL_DIR:-$HOME/.claude/skills/sitewrap}"

node "$SKILL_DIR/scripts/init-wrapper-docs.mjs" \
  --output docs/wrapper \
  --app-name "AcmeDesk" \
  --display-name "Acme Desktop" \
  --url "https://app.example.com"

node "$SKILL_DIR/scripts/validate-wrapper-spec.mjs" docs/wrapper/wrapper-spec.json
node "$SKILL_DIR/scripts/audit-electron-security.mjs" ./src
node "$SKILL_DIR/scripts/check-release-assets.mjs" --release ./release
```

---

## 工具链

| 工具 | 作用 | 命令 |
|---|---|---|
| `init-wrapper-docs.mjs` | 初始化侦察、规格、安全、验收、AI Prompt | `node scripts/init-wrapper-docs.mjs ...` |
| `validate-wrapper-spec.mjs` | 校验授权、origin、下载、工作空间、美化、签名契约 | `node scripts/validate-wrapper-spec.mjs ...` |
| `audit-electron-security.mjs` | 扫描高危 Electron 配置 | `node scripts/audit-electron-security.mjs ./src` |
| `check-release-assets.mjs` | 校验安装包和 SHA-256 | `node scripts/check-release-assets.mjs --release ./release` |

自动化测试：

```bash
npm test
```

---

## 输出契约

一次完整封装至少输出：

```text
docs/wrapper/
├── recon.md
├── wrapper-spec.md
├── wrapper-spec.json
├── security.md
└── acceptance.md
README.md
src/
release/
evidence/
```

并在交付前确认：

- [ ] 授权、品牌、环境已确认
- [ ] 规格校验通过
- [ ] 安全审计无高危项
- [ ] 下载/工作空间/账号隔离测试通过
- [ ] 设置、下载记录、错误页可用
- [ ] 目标平台真机验收
- [ ] 签名不足时标为未签名 RC
- [ ] 截图/录屏/校验值完整

---

## 仓库结构

```text
SiteWrap/
├── SKILL.md
├── README.md
├── skill.manifest.json
├── CHANGELOG.md
├── SECURITY.md
├── CONTRIBUTING.md
├── references/
├── templates/
├── scripts/
├── evals/
├── examples/
├── tests/
├── assets/
└── .github/workflows/
```

### 架构说明

完整的分层设计、渐进式披露、工具契约与扩展方式见 [`ARCHITECTURE.md`](ARCHITECTURE.md)。

- `SKILL.md`：触发条件、阶段门禁、输入/输出契约、硬性禁止
- `README.md`：产品/工程导览
- `references/`：按阶段加载的专业知识
- `templates/`：可直接复制的项目文档
- `scripts/`：初始化与自动校验
- `evals/`：触发、安全、发布诚实性回归
- `tests/`：对 Skill 自身工具的 self-test
- `examples/`：授权项目案例

---

## 质量与评测

- 12 条行为/安全评测用例
- 安全 fixture：安全配置必须通过，不安全配置必须失败
- 规格 fixture：合法规格通过，越界 origin 必须拒绝
- 发布资产 self-test：校验 SHA-256
- Markdown 链接检查
- GitHub Actions CI

```bash
npm test
```

---

## 当前状态

- 版本：`1.0.0`
- 状态：`private preview / active development`
- 已在一次授权的内部业务系统桌面化项目中使用
- 不包含任何客户数据、生产凭据或模型密钥
- Windows/macOS 构建说明是方法论文档，不代表某个具体安装包已签名发布

---

## 使用边界

SiteWrap 只用于**有权封装**的网站。

禁止：

- 未授权仿站、换皮、批量抓取
- 绕过登录、验证码、付费墙、DRM、访问控制
- 关闭 Electron 隔离或 HTTPS 校验
- 自动下载服务器全部数据
- 静默覆盖文件、半成品标记已保存
- 未签名包冒充正式版
- 用 macOS 结果代替 Windows 真机验收

---

## 许可

当前为私有预览仓库，**All rights reserved**。  
在明确添加开源许可证之前，不授予复制、分发或商业再许可权利。若计划公开发布，请先确定 License 并移除案例中的内部标识。
