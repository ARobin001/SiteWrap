# Packaging & Release

## 1. 技术栈

- Electron + TypeScript
- Electron Forge（package/make）
- macOS：DMG / ZIP
- Windows：NSIS Setup
- 图标：原版 Logo → `.icns` / `.ico` / `.png`

## 2. 应用身份

必须配置：

- `appId` / Bundle ID
- 产品名与可执行名
- 图标
- 版权
- 麦克风用途说明（如需要）
- 应用分类

macOS 注意：

- 保留 `CFBundleName` 与可执行文件一致，否则 Electron 可能找不到 Helper App。
- 只改 `CFBundleDisplayName` 等展示字段。
- Helper App 名称不要随意改。

## 3. 打包

```bash
npm run build
npm run package
```

产物先检查：

- `app.asar` 是否包含运行时文件
- 不包含 `tests/`、`docs/`、`.env`、密钥
- 原版图标是否生效
- 版本/产品名/Info.plist
- Fuses

## 4. macOS

```bash
npx electron-forge make --platform=darwin --arch=arm64
npx electron-forge make --platform=darwin --arch=x64
```

DMG 推荐用系统 `hdiutil`：

- 暂存目录
- `AppName.app`
- `Applications` 符号链接
- 可选 `.VolumeIcon.icns`
- `hdiutil create -format UDZO`
- `hdiutil verify`

签名：

- 正式版：Developer ID Application + hardened runtime + notarization + staple
- 无证书：ad-hoc 签名，必须标为未签名 RC
- 不要求用户关闭 Gatekeeper/SIP

## 5. Windows

```bash
npx electron-forge package --platform=win32 --arch=x64
makensis scripts/windows-installer.nsi
```

NSIS 建议：

- 用户级安装：`%LOCALAPPDATA%\Programs\<App>`
- 桌面 + 开始菜单快捷方式
- 卸载项
- 卸载不删用户 Documents / AppData
- 未签名 → SmartScreen 可能提示，明确标注 RC
- 正式版：Authenticode 签名 `App.exe`、卸载器、Setup

## 6. 版本与渠道

- `1.0.0` + release channel
- 内部测试/未签名 RC 不能标为正式版
- 不提供自动更新时，必须写清手动升级方式
- 升级保留工作空间/配置；回滚重装旧包

## 7. 发布资产

- 安装包（macOS arm64/x64、Windows x64）
- SHA-256
- 安装/升级/卸载/回滚说明
- 安全报告
- 验收报告
- 截图/录屏
- 已知限制

## 8. 发布门禁

- 目标平台真机验收通过
- 签名/公证条件满足，或明确标为 RC
- 安装、启动、登录、下载、卸载/重装通过
- 没有高危安全项
- 确认没有冒充第三方官方产品
- Windows 不能只用 macOS 结果代替
