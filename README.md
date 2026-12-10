<div align="center">

<img src="assets/sitewrap-banner.svg" alt="SiteWrap — 网址进来，应用交付" width="100%">

<br>
<br>

# SiteWrap

**一个网址，一个桌面应用。**

给一个网址，交付一个安全、可安装、可美化的桌面客户端。

<br>

<a href="https://github.com/ARobin001/SiteWrap/actions/workflows/validate.yml">
  <img src="https://github.com/ARobin001/SiteWrap/actions/workflows/validate.yml/badge.svg?branch=main" alt="验证状态">
</a>
<img src="https://img.shields.io/badge/%E7%89%88%E6%9C%AC-1.1.0-171411?style=flat-square" alt="版本 1.1.0">
<img src="https://img.shields.io/badge/%E7%8A%B6%E6%80%81-%E5%85%AC%E5%BC%80%E9%A2%84%E8%A7%88-c68a2d?style=flat-square" alt="公开预览">
<img src="https://img.shields.io/badge/%E6%A8%A1%E5%BC%8F-URL_%E4%BC%98%E5%85%88-ea4436?style=flat-square" alt="URL 优先">
<img src="https://img.shields.io/badge/%E6%8A%80%E6%9C%AF%E6%A0%88-Electron_%7C_TypeScript_%7C_Forge-171411?style=flat-square" alt="技术栈">
<img src="https://img.shields.io/badge/License-MIT-8fbf28?style=flat-square" alt="MIT License">

<br>
<br>

<a href="https://arobin001.github.io/SiteWrap/">官网</a> ·
<a href="https://github.com/ARobin001/SiteWrap">GitHub</a> ·
<a href="https://github.com/ARobin001/SiteWrap/blob/main/SKILL.md">Skill 定义</a>

</div>

<br>

> **不填表。不接触密码。不提交授权材料。**  
> 用户给一个网址，AI 负责侦察、默认配置、安全封装、桌面外壳、打包和验收。

```text
/sitewrap https://example.com
```

<br>

## 一行开始

```bash
git clone https://github.com/ARobin001/SiteWrap.git ~/.claude/skills/sitewrap
```

然后在 Claude 中：

```text
/sitewrap https://your-app.com
```

这就是全部接入步骤。

### 环境要求

- 支持 Skills 的 Claude Code
- Git
- Node.js 22+（运行校验工具与构建）
- macOS / Windows 目标平台
- NSIS（仅在构建 Windows 安装包时需要，macOS 可 `brew install nsis`）
- 签名证书可选；没有证书时输出未签名 RC

### 更新

```bash
git -C ~/.claude/skills/sitewrap pull
```

### 卸载

```bash
rm -rf ~/.claude/skills/sitewrap
```

<br>

## 会发生什么

<table>
<tr>
<td width="33%" valign="top">

**01 · 读取**

AI 自动打开网址，读取登录方式、可信域名、下载行为、权限需求和视觉信号。

</td>
<td width="33%" valign="top">

**02 · 封装**

生成 Electron 安全骨架、原生桌面外壳、设置页、下载中心、工作空间和错误状态。

</td>
<td width="33%" valign="top">

**03 · 交付**

打包 macOS DMG / Windows NSIS，执行验收矩阵；没有签名证书就明确标记未签名 RC。

</td>
</tr>
</table>

<br>

## 你会得到

| | |
|---|---|
| **桌面外壳** | 原生窗口、应用图标、菜单、快捷键、单实例、窗口记忆、下载完成通知。 |
| **本地工作空间** | 文档目录工作空间、通用类型目录、可配置路径、磁盘和权限检查。 |
| **下载归档** | 只接管用户主动下载；进度、重试、打开、定位、另存为，绝不静默覆盖。 |
| **账号隔离** | 稳定账号标识、按账号分区下载记录、干净退出与切换。 |
| **安全边界** | `contextIsolation`、`sandbox`、`webSecurity`、严格导航、最小 IPC、TLS 校验。 |
| **真实安装包** | Electron Forge、macOS DMG、Windows NSIS、SHA-256、发布说明。 |
| **可选美化** | 默认打磨本地页面；可选 CSS 视觉层，支持关闭和回滚。 |

<br>

## 为 AI 执行而设计

SiteWrap 不是一组散装 Prompt，而是一套有门禁的 Skill：

- 8 道执行门禁
- 8 份专业参考
- 6 份项目模板
- 4 个校验工具
- 13 条行为与安全评测用例
- 14 项自测
- 已脱敏的内部系统案例
- 每次 push 自动 CI

每次封装的审计产物：

```text
docs/wrapper/
├── recon.md
├── wrapper-spec.md
├── wrapper-spec.json
├── security.md
└── acceptance.md

release/
├── <App>-arm64.dmg
├── <App>-x64.dmg
├── <App>-Setup-x64.exe
└── SHA256SUMS.txt
```

<br>

## 默认安全

URL 优先，不等于没有边界。

**绝不做**：

- 绕过登录、付费墙、DRM、验证码或访问控制
- 采集密码、Cookie、Token 或非主动下载的私有数据
- 冒充第三方官方产品
- 批量抓取或克隆整站内容
- 把未完成的下载标记为已保存
- 把未签名包说成正式签名版
- 用 macOS 结果代替 Windows 真机验收

**始终做**：

- 加载真实登录页，让用户本人登录
- 保持渲染器沙箱
- 校验每个本地路径和 IPC 来源
- 确认文件字节数后再报告“已保存”
- 在磁盘、权限、网络错误时明确失败
- 把封装规格保存为可复核产物

<br>

## 合理默认值

不需要填表。首次运行自动生成：

```text
应用名      页面标题 → 域名兜底
应用 ID     com.sitewrap.<host>
图标        中性 SiteWrap 图标（用户提供 Logo 才替换）
模式        Light wrapper — 不重写远端页面
工作空间    Documents/<AppName>/ + 类型目录
下载        仅用户主动下载；扩展名兜底
美化        原生外壳；远端 CSS 默认关闭
签名        无证书 → 未签名 RC
平台        当前主机优先；有条件再交叉构建
```

完整契约见 [`templates/wrapper-spec.example.json`](templates/wrapper-spec.example.json)。

<br>

## 封装前后

```text
封装前                          封装后
─────────────────────────────   ────────────────────────────────
浏览器标签 + 收藏夹        →    可安装桌面客户端
下载文件散落               →    工作空间 + 类型归档
没有离线/错误状态          →    原生离线页和错误页
没有应用身份               →    图标、菜单、快捷键、通知
手工打包                   →    Forge + DMG / NSIS + 校验值
```

<br>

## 实际案例

在一个授权的内部业务系统上，SiteWrap 流程已完成：

- macOS Apple Silicon 实际安装、登录、下载、归档、账号隔离、卸载/重装验证
- macOS x64 在 Rosetta 下的登录/下载冒烟
- 单元测试 14/14、隔离端到端 33/33、安装版验收 15/15
- Windows 安装包已构建，但明确等待 Windows 真机验收

脱敏记录见 [`examples/case-study-internal-system.md`](examples/case-study-internal-system.md)。

<br>

## 常见问题

<details>
<summary><strong>需要提交授权材料或填写资料表吗？</strong></summary>
<p>不需要。URL 就是唯一必需输入。AI 自动生成默认配置并继续。</p>
</details>

<details>
<summary><strong>需要提供账号密码吗？</strong></summary>
<p>不需要。需要登录的网站保留真实登录页，由用户本人输入凭据；客户端不采集密码、Cookie 或 Token。</p>
</details>

<details>
<summary><strong>会修改原网站吗？</strong></summary>
<p>默认不会。Light wrapper 只增加桌面外壳和本地能力。页面级美化必须显式启用、可关闭、可回滚，并且不得遮挡关键控件。</p>
</details>

<details>
<summary><strong>能绕过付费墙、DRM 或验证码吗？</strong></summary>
<p>不能。这不是 SiteWrap 的能力，也不会成为它的能力。遇到这类需求会直接停止。</p>
</details>

<details>
<summary><strong>没有签名证书会怎样？</strong></summary>
<p>仍然可以生成本地可运行的安装包，但会明确标记为未签名 RC；正式发行需要 Apple Developer ID/公证和 Windows Authenticode。</p>
</details>

<details>
<summary><strong>只在 Mac 上测过，能算 Windows 通过吗？</strong></summary>
<p>不能。SiteWrap 要求目标平台真机验收。macOS/ARM 的结果不能替代 Windows/x64。</p>
</details>

<br>

## 排查

| 现象 | 处理 |
|---|---|
| Claude 没识别到 Skill | 确认目录为 `~/.claude/skills/sitewrap/SKILL.md`，重启会话 |
| `makensis` 未找到 | macOS 执行 `brew install nsis` |
| Electron Windows 包下载中断 | 设置 `ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/` 后重试 |
| 未签名包被系统拦截 | 这是未签名 RC 的预期行为；正式发布请配置证书，不要关闭系统安全保护 |
| 自测失败 | 确认 Node.js 22+，运行 `npm test` 查看具体失败项 |

<br>

## 仓库结构

```text
SiteWrap/
├── SKILL.md              # Agent 入口 + 门禁
├── ARCHITECTURE.md       # Skill 架构
├── references/           # 侦察、安全、外壳、下载、美化、打包
├── templates/            # 侦察、规格、安全、验收、AI 指令
├── scripts/              # 初始化、校验、审计、发布检查
├── evals/                # 行为与安全用例
├── examples/             # 已脱敏的内部系统案例
├── tests/                # 自测与 fixtures
├── site/                 # GitHub Pages 官网
└── assets/
```

<br>

## 文档

- [Skill 工作流与门禁](SKILL.md)
- [Skill 架构](ARCHITECTURE.md)
- [侦察 Playbook](references/01-recon-playbook.md)
- [Electron 安全基线](references/02-security-baseline.md)
- [桌面外壳规范](references/03-desktop-shell.md)
- [下载与工作空间契约](references/04-download-workspace.md)
- [美化策略](references/05-beautification-layer.md)
- [打包与发布](references/06-packaging-release.md)
- [验收矩阵](references/07-acceptance-matrix.md)
- [反模式](references/08-anti-patterns.md)
- [官网](https://arobin001.github.io/SiteWrap/)

<br>

## 状态

`v1.1.0 · 公开预览 · Node 22`

SiteWrap 已在一个内部业务系统上完成端到端验证。仓库不包含客户数据、生产凭据或模型密钥。签名证书不会存放在仓库中。

<br>

## 参与与安全

- [贡献指南](CONTRIBUTING.md)
- [安全策略](SECURITY.md)
- [变更记录](CHANGELOG.md)
- [官网](https://arobin001.github.io/SiteWrap/)

<br>

## 许可

MIT License。详见 [`LICENSE`](LICENSE)。  
使用第三方品牌做对外分发前，请确认相应权利。

<div align="center">
<br>
<sub>为“这个网址应该是一个应用”的时刻而做。</sub>
</div>
