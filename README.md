![SiteWrap — 一个网址，一个桌面应用](assets/sitewrap-banner.png)

<p align="center">
  <a href="https://arobin001.github.io/SiteWrap/">官网</a> ·
  <a href="SKILL.md">Skill 定义</a> ·
  <a href="LICENSE">MIT License</a>
</p>

---

## 快速开始

把项目地址交给支持 Skill 的 AI 编程工具：

```text
https://github.com/ARobin001/SiteWrap
```

然后直接描述你要的结果：

```text
安装这个项目中的 SiteWrap Skill，
把 https://your-app.com 封装成桌面应用。
```

在 Claude Code 中：

```bash
git clone https://github.com/ARobin001/SiteWrap.git ~/.claude/skills/sitewrap
```

```text
/sitewrap https://your-app.com
```

需要 Node.js 22+；Windows 打包依赖 NSIS，macOS 可 `brew install nsis`。

## 能力

- **原生桌面外壳**：独立窗口、图标、菜单、快捷键、单实例与窗口状态记忆。
- **账号工作空间**：按账号隔离的本地成果目录，支持自定义根目录与磁盘检查。
- **下载归档**：只接管用户主动下载；校验完成后才落盘，重名自动编号，绝不静默覆盖。
- **安全封装**：保留真实登录，渲染器沙箱、严格导航、最小 IPC、下载来源校验。
- **可选视觉层**：页面美化默认关闭，启用后可随时关闭和回滚。
- **打包交付**：macOS DMG、Windows 安装包、SHA-256 校验值与验收记录。

## 安全边界

SiteWrap 是 URL-first 的：不要求授权证明，也不让用户填写资料表。但不绕过登录、付费墙、DRM、验证码或访问控制，不采集密码与凭据，不冒充第三方官方产品，不批量抓取私有内容。

没有签名证书时，安装包会明确标记为未签名 RC；macOS 的验收结果不代替 Windows 真机验收。

## 文档

[技能定义](SKILL.md) · [架构](ARCHITECTURE.md) · [安全](SECURITY.md) · [验收矩阵](references/07-acceptance-matrix.md) · [脱敏案例](examples/case-study-internal-system.md)

---

<p align="center">
  Made by <a href="https://github.com/ARobin001">Robin</a> · MIT License
</p>
