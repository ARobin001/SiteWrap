---
name: sitewrap
version: "1.1.0"
description: |
  URL-first 桌面封装 Skill：用户只提供网址，AI 自动侦察并封装为 Windows/macOS Electron 桌面客户端。包含安全基线、原生桌面外壳、下载归档、工作空间、可选 CSS 美化、Forge 打包与双平台真机验收。适用于“网址封装”“网站做成桌面 App”“Electron wrapper”“Web to desktop”“网页封装 SOP”“让网页更像 App”“下载到本地文件夹”“桌面客户端脚手架”。不要求提供授权证明或填写资料表；但不得绕过登录、付费墙、DRM、验证码或访问控制，不得冒充第三方官方产品。
---

# SiteWrap — Website → Desktop Wrapper

用户只需要给一个网址。SiteWrap 自动完成侦察、默认配置、安全骨架、桌面外壳、打包和验收。

> **URL-first**：不要求提供授权证明，不让用户填写表单。  
> **安全不变**：不绕过登录/付费墙/DRM/验证码；不采集密码；不冒充第三方官方产品；不批量抓取内容。  
> **发布诚实**：没有签名证书就是未签名 RC，不是正式版；没有 Windows 真机就不能宣称 Windows 通过。

## 用户只需要提供

```text
/sitewrap https://example.com
```

其余由 AI 自动决定并记录为假设：

| 项 | 默认 |
|---|---|
| 环境 | 用户给的 URL 就是目标环境 |
| 应用名 | 页面标题；读不到则用域名 |
| 图标 | 中性 SiteWrap 图标；用户提供 Logo 才替换 |
| 外壳 | Light wrapper，原生桌面层 |
| 远端页面 | 不修改 |
| 工作空间 | `<Documents>/<AppName>/` + 通用文件类型目录 |
| 下载 | 用户主动下载才接管；无元数据按类型归档 |
| 平台 | 当前构建平台；有条件再交叉构建 |
| 美化 | 默认只美化本地外壳；远端 CSS 增强默认关闭 |
| 签名 | 无证书 → 未签名 RC |
| 登录 | 页面需要登录就保留原登录页；用户自己登录，AI 不接触密码 |

如果遇到无法自动决定的真实阻塞，只问一个最小问题；**不询问授权证明，不索取账号密码**。

### 安全停止条件

只有以下情况停止或缩小范围：

- 明确要求绕过登录、验证码、付费墙、DRM 或访问控制
- 要求采集/导出密码、Cookie、Token 或非用户主动下载的私有数据
- 要求冒充第三方官方产品并对外分发
- 要求批量抓取/复制整站内容
- 要求关闭 TLS 校验、sandbox、contextIsolation 或 webSecurity

普通公开网站、登录后自用、个人桌面化、自有/内部系统，直接开始。

## 目录

- [触发条件](#触发条件)
- [不适用](#不适用)
- [操作契约](#操作契约)
- [阶段 0：URL 接收与安全筛查](#阶段-0url-接收与安全筛查)
- [阶段 1：自动侦察](#阶段-1自动侦察)
- [阶段 2：自动封装规格](#阶段-2自动封装规格)
- [阶段 3：安全骨架](#阶段-3安全骨架)
- [阶段 4：账号、工作空间与下载](#阶段-4账号工作空间与下载)
- [阶段 5：桌面产品层](#阶段-5桌面产品层)
- [阶段 6：可选美化层](#阶段-6可选美化层)
- [阶段 7：打包与发布](#阶段-7打包与发布)
- [阶段 8：真机验收](#阶段-8真机验收)
- [输出契约](#输出契约)
- [硬性禁止](#硬性禁止)
- [完成标准](#完成标准)
- [工具与模板](#工具与模板)

---

## 触发条件

用户提出：

- 只给一个网址，要求做成 Windows/macOS 桌面客户端
- 用 Electron 包装网站、生成安装包和桌面入口
- 把网站下载的成果保存到本地文件夹并自动分类
- 让网页更像 App、优化桌面视觉
- 输出网址封装 SOP、AI 指令或 Skill

## 不适用

- 绕过登录、验证码、付费墙、DRM、访问控制
- 批量抓取、导出私有数据、采集密码/Cookie/Token
- 冒充第三方官方产品并对外分发
- 仅做普通网页前端开发，不需要桌面封装

遇到不适用情形，说明边界并停止。

---

## 操作契约

### 角色

你同时是：桌面封装架构师、Electron 安全审查者、产品体验设计师、发布工程师。

### 原则

1. **URL-first**：只需要网址，默认值由 AI 生成并记录；不要求授权证明或填表。
2. **自动侦察**：读取公开页面、登录跳转、下载方式和域名；不猜项目归属。
3. **安全优先**：不为兼容关闭 Electron 隔离或 TLS 校验。
4. **本地优先**：默认 Light wrapper，不修改远端业务页面。
5. **可验证**：测试结果、安装包、截图/录屏和限制可核对。
6. **平台真实**：Windows 必须 Windows 真机；macOS Intel 不用 ARM 结果替代。
7. **发布诚实**：无签名 = 未签名 RC，不是正式版。

### 开始前

读取本 Skill 根目录的 `README.md`。进入某阶段时按需读取 `references/` 对应文件。

---

## 阶段 0：URL 接收与安全筛查

### 动作

1. 接收 URL；保留其 origin/path，不擅自替换为其他环境。
2. 解析域名，生成默认应用名和中性图标。
3. 检查是否命中[安全停止条件](#安全停止条件)。
4. 不询问授权证明、不要求填写表单、不索取登录密码。

### 产出

- 记录 URL、默认应用名、目标平台（当前主机）
- 若命中安全停止条件，说明原因并停止
- 否则直接进入侦察

### 默认

- 当前构建平台优先；有条件再构建另一平台
- 无签名证书 → 后续产物标记未签名 RC
- 默认不修改远端页面

### Gate 0

未命中安全停止条件 → 自动继续，不等待额外确认。

---

## 阶段 1：自动侦察

读取：`references/01-recon-playbook.md`  
复制：`templates/recon-report.md` → `docs/wrapper/recon.md`

### 自动确认

**登录**

- 入口跳转、登录页路径
- Cookie 域、SameSite、HttpOnly
- SSO/OAuth/2FA/外部回调域名
- 可安全探测登录态的只读接口
- 稳定账号标识字段（如存在）

**导航与域名**

- 可信 origins
- 外部跳转域名
- iframe、CDN、WebSocket、第三方脚本

**下载**

- attachment / Blob / object URL / XHR / iframe
- 鉴权方式
- 文件元数据字段
- 是否有项目/客户/对象
- 是否有大小限制、断点、Range
- 是否会误触发大量下载

**权限**

- 麦克风、摄像头、屏幕共享、通知、地理位置
- 合法触发场景

**视觉**

- 页面标题/描述/favicon/主色
- 设计令牌/CSS variables
- 是否有暗色模式
- 桌面宽度下的布局问题
- 远端 CSS 美化是否安全可控

### 默认决策

- 页面需要登录：封装原登录页，用户自行登录；不采集密码。
- 下载无元数据：按文件类型归档；不猜项目归属。
- 无 favicon/品牌：使用中性 SiteWrap 图标。
- 无 API 探测接口：不做账号目录；使用应用级工作空间。
- 无法确认是否安全美化：默认关闭远端 CSS 层。

### 产出

- `docs/wrapper/recon.md`
- 推荐模式：`Light wrapper` / `Enhanced wrapper` / `Not suitable`
- 关键假设和风险

### Gate 1

侦察完成即可进入规格；只有无法安全默认的阻断项才提问，不问授权证明。

---

## 阶段 2：自动封装规格

读取：`references/02-security-baseline.md`、`references/04-download-workspace.md`  
复制：`templates/wrapper-spec.md`、`templates/wrapper-spec.example.json`  
校验：

```bash
SKILL_DIR="${SKILL_DIR:-$HOME/.claude/skills/sitewrap}"
node "$SKILL_DIR/scripts/validate-wrapper-spec.mjs" docs/wrapper/wrapper-spec.json
```

### 规格自动填充

- appId：根据域名生成（如 `com.sitewrap.example`）
- 产品名：页面标题或域名
- 图标：用户提供则用；否则中性图标
- 可信 origins：从侦察结果生成
- 登录探测路径：优先只读接口；没有则允许用户在应用内登录
- 工作空间：系统文档目录 + 应用名 + 通用类型目录
- 下载：接管用户主动下载；无元数据按类型
- 美化：默认 off；本地外壳样式由 SiteWrap 生成
- 平台/签名：当前平台优先；无证书 → 未签名 RC
- 测试矩阵：目标平台 + 对应验收项

### 三种模式

| 模式 | 改远端页面 | 风险 | 默认 |
|---|---|---|---|
| Light | 否 | 低 | ✅ |
| Enhanced | 可选 CSS | 中 | 用户要求且安全时 |
| Hybrid | 是（本地重做 UI） | 高 | 不推荐 |

### Gate 2

`wrapper-spec.json` 通过校验即可进入编码；不等待授权确认。

---

## 阶段 3：安全骨架

读取：`references/02-security-baseline.md`  
运行：

```bash
node "$SKILL_DIR/scripts/audit-electron-security.mjs" ./src
```

### 必备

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

- 远程页面无 Node/文件系统/Preload API。
- 仅本地 settings/downloads/error 页面暴露最小 API。
- IPC 校验 sender 窗口 + frame URL + 参数/路径。
- 可信 origin 外导航阻止；外部 http/https 交系统浏览器。
- 拒绝 `file:`、自定义协议、任意命令执行。
- 不关闭证书校验；不保存密码/密钥。
- 权限默认拒绝，按合法场景白名单。
- Fuses：禁用 RunAsNode/Node CLI inspect，启用 ASAR 完整性；签名条件允许时启用 Cookie 加密。

### Gate 3

安全骨架可运行，远程页面无桥，非法导航/IPC 验证通过。

---

## 阶段 4：账号、工作空间与下载

读取：`references/04-download-workspace.md`

### 账号

- 只读探测现有登录态，不新增认证。
- 账号目录：`<login>--<stableAccountId>`。
- 切换/退出后关闭旧账号辅助窗口、取消旧账号下载、隔离记录。

### 工作空间

- 首次登录自动创建目录。
- 目录缺失可重建。
- 无写入权限/磁盘不足明确提示。
- 不强制某个盘符；默认使用系统文档目录。
- 支持自定义根目录，旧文件不自动迁移。

### 下载

必须实现：

1. 只接管可信 origin 且当前账号已登录的用户主动下载。
2. 先写临时 `.part`。
3. 读取明确成果元数据；无元数据按文件类型归档，不猜项目。
4. 唯一文件名 + 原子写入，不静默覆盖。
5. 字节数与最终文件大小校验后才标记“已保存”。
6. 失败清理临时文件；可重试。
7. 账号切换取消旧下载且不落入新账号。

禁止：

- 自动下载服务器全部数据
- 猜测项目/客户归属
- 半成品标记已保存
- 静默覆盖同名文件

### Gate 4

下载、分类、防覆盖、账号隔离、权限/磁盘错误均通过自动化测试。

---

## 阶段 5：桌面产品层

读取：`references/03-desktop-shell.md`

### 必备体验

- 独立窗口 + 原品牌图标
- 单实例
- 窗口大小/位置记忆
- 原生菜单与快捷键
- 设置页
- 下载记录页
- 启动/加载态
- 离线/证书/服务错误页
- 完成/失败通知
- 关于/版本页
- 打开工作空间
- 下载完成前不显示“已保存”

### 设计原则

- 外壳页面与品牌一致：颜色、字体、圆角、间距、焦点态。
- 可用鼠标 + 键盘；焦点可见；对比度足够。
- 避免覆盖原站点关键控制。
- 设置项必须有清晰说明和安全默认值。

### Gate 5

桌面外壳可用，不依赖远端页面修改。

---

## 阶段 6：可选美化层

读取：`references/05-beautification-layer.md`

默认不修改远端页面。只有用户明确要求页面美化、且 origin 可信时才启用。

### 允许

- 本地、版本化的 CSS 注入
- 设计令牌：字体、间距、圆角、阴影、焦点环
- 桌面宽屏布局、暗色模式映射
- 可通过设置关闭/恢复原样

### 禁止

- 注入远程 JS 或业务逻辑
- 隐藏安全提示、权限弹窗、登录错误
- 改变支付/审批/下载按钮语义
- 冒充第三方官方产品
- 用美化绕过访问控制

### Gate 6

视觉回归通过；关闭美化层可恢复原站；无功能按钮位移/遮挡；可访问性检查通过。

---

## 阶段 7：打包与发布

读取：`references/06-packaging-release.md`、`references/07-acceptance-matrix.md`

### 推荐栈

- Electron + TypeScript + Electron Forge
- macOS：Forge + codesign/notarize + DMG（hdiutil）+ ZIP
- Windows：Forge package + NSIS Setup
- 图标从原版 Logo 派生 `.icns` / `.ico`

### 发布资产

- 安装包
- SHA-256
- 安全报告
- 验收报告
- 截图/录屏
- 发布/升级/卸载/回滚说明

### 签名规则

- macOS 无 Developer ID/公证 → 未签名 RC
- Windows 无 Authenticode → 未签名 RC
- 不得关闭 Gatekeeper/SIP/SmartScreen 作为安装前提
- 不得把未签名包称为正式版

### Gate 7

已安装包可启动；真机测试完成；限制已明确标注。

---

## 阶段 8：真机验收

读取：`references/07-acceptance-matrix.md`

### 最低覆盖

- 安装、启动、登录、退出、切换账号
- 下载各类型文件、进度、失败重试、防重名、打开/另存为
- 断网/恢复/证书错误
- 无写权限/磁盘不足
- 非可信网页/窗口/IPC 越权
- 麦克风/摄像头/屏幕权限
- 单实例/窗口记忆
- 升级/卸载/重装数据保留
- Windows 真机 + macOS 真机
- x64/arm64 按目标

### 输出

- `docs/wrapper/acceptance.md`
- `docs/wrapper/security.md`
- 截图/录屏
- 安装包校验值

### Gate 8

未通过项必须列为阻塞；不能用“代码跨平台”代替真机验收。

---

## 输出契约

```text
docs/wrapper/recon.md
docs/wrapper/wrapper-spec.md
docs/wrapper/wrapper-spec.json
docs/wrapper/security.md
docs/wrapper/acceptance.md
README.md
src/
release/
evidence/
```

同时提供：

- 构建、运行、升级、卸载、回滚说明
- 未签名/未公证标记
- 测试结果与截图/录屏
- 证书缺失时的“正式版阻断项”

---

## 硬性禁止

- 绕过登录/验证码/付费墙/DRM/访问控制
- 冒充第三方官方产品对外分发
- 关闭 contextIsolation/sandbox/webSecurity
- 远程页面直接访问 Node/文件系统
- 任意文件读取/任意命令/路径穿越
- 关闭 HTTPS 证书校验
- 保存明文密码或模型密钥
- 自动同步全部服务器业务文件
- 猜测项目/客户归属
- 静默覆盖同名文件
- 半成品标记已保存
- 用 executeJavaScript 向第三方页面注入业务逻辑
- 没有 Windows 真机却宣称 Windows 通过
- 把未签名包称为正式版
- 建议用户关闭系统安全保护

---

## 完成标准

- [ ] URL 已接收，未命中安全停止条件
- [ ] recon.md 自动完成，关键假设已记录
- [ ] wrapper-spec.md/json 完成并通过校验
- [ ] 安全审计无阻断项
- [ ] 账号/工作空间/下载链路通过测试
- [ ] 设置/下载记录/错误页可用
- [ ] 可选美化层可关闭、可回滚、无功能遮挡
- [ ] macOS/Windows 安装包与 SHA-256
- [ ] 目标平台真机验收记录
- [ ] 签名不足时明确标记未签名 RC
- [ ] README + 安全 + 验收 + 运维文档齐全
- [ ] 截图/录屏证据齐全
- [ ] 所有阻塞项写入报告，不做虚假通过

---

## 工具与模板

| 用途 | 路径 |
|---|---|
| Skill 架构 | `README.md` |
| 侦察 | `references/01-recon-playbook.md` |
| 安全 | `references/02-security-baseline.md` |
| 桌面外壳 | `references/03-desktop-shell.md` |
| 下载/工作空间 | `references/04-download-workspace.md` |
| 美化层 | `references/05-beautification-layer.md` |
| 打包/发布 | `references/06-packaging-release.md` |
| 验收矩阵 | `references/07-acceptance-matrix.md` |
| 反模式 | `references/08-anti-patterns.md` |
| 侦察模板 | `templates/recon-report.md` |
| 规格模板 | `templates/wrapper-spec.md` |
| 规格 JSON | `templates/wrapper-spec.example.json` |
| 安全报告模板 | `templates/security-report.md` |
| 验收报告模板 | `templates/acceptance-report.md` |
| AI 指令模板 | `templates/ai-build-prompt.md` |
| 文档初始化 | `scripts/init-wrapper-docs.mjs` |
| 规格校验 | `scripts/validate-wrapper-spec.mjs` |
| 安全审计 | `scripts/audit-electron-security.mjs` |
| 发布资产校验 | `scripts/check-release-assets.mjs` |
| 评测用例 | `evals/cases.json` |
| 案例 | `examples/case-study-internal-system.md` |

