# Security Baseline

## 必须达到

| 项 | 要求 |
|---|---|
| Renderer | `nodeIntegration=false`, `contextIsolation=true`, `sandbox=true`, `webSecurity=true` |
| WebView | 禁用 `webviewTag`，阻止 `will-attach-webview` |
| Preload | 远程页面无桥；仅本地受信页面暴露最小 API |
| IPC | 校验 sender 窗口、frame URL、页面、参数、路径 |
| 导航 | 仅可信 origin；外部 http/https 交系统浏览器 |
| 证书 | 不关闭校验；不允许 ignore-certificate-errors |
| 文件 | 无任意读取；只处理任务内/工作空间内路径 |
| 命令 | 不暴露 exec/shell；只用受控打开文件/目录 |
| 权限 | 默认拒绝；按场景白名单 |
| 会话 | 不保存密码/模型密钥；不跨账号展示本地记录 |
| 下载 | 同源 + 当前账号 + 完整校验 |

## BrowserWindow 模板

```ts
new BrowserWindow({
  webPreferences: {
    preload: localPreloadPath,
    nodeIntegration: false,
    contextIsolation: true,
    sandbox: true,
    webSecurity: true,
    allowRunningInsecureContent: false,
    webviewTag: false,
    safeDialogs: true,
    navigateOnDragDrop: false
  }
});
```

## 导航与弹窗

```ts
contents.on('will-navigate', (event, url) => {
  if (isTrusted(url)) return;
  event.preventDefault();
  openExternalOnlyHttp(url);
});

contents.setWindowOpenHandler(({ url }) => {
  if (isTrusted(url)) {
    return { action: 'allow', overrideBrowserWindowOptions: secureOptions };
  }
  openExternalOnlyHttp(url);
  return { action: 'deny' };
});
```

- 只允许 http/https 外部协议。
- 拒绝 `file:`, `javascript:`, `smb:`, 自定义协议。
- 子窗口仍需安全 webPreferences；不要继承远程页面桥。

## Preload

- `contextBridge.exposeInMainWorld` 仅在本地页面 URL 白名单内执行。
- 远程页面应得到 `undefined` 桥。
- 不暴露 `ipcRenderer` 本身。
- 不暴露文件路径、shell、fs、child_process。

## IPC

每个 handler：

1. 检查调用窗口身份。
2. 检查 `senderFrame` 是顶层 frame。
3. 检查 URL 为本地受信页面。
4. 校验所有参数类型/范围。
5. 文件操作只接受任务 ID 或记录 ID，不接受任意路径。
6. 路径必须经过 `isPathInside` 边界校验。

## 下载

- 只处理可信 origin 的下载。
- 校验页面来源不是非同源 iframe。
- 先写临时文件，完成且大小校验后才落正式路径。
- 防路径穿越、Windows 保留名、控制字符。
- 同名不静默覆盖。
- 401/403/404/错误页面不得当成功文件保存。

## 权限

- 麦克风：主窗口 + 可信 origin + audio，明确提示。
- 摄像头/屏幕采集：默认拒绝，除非业务明确需要。
- 通知：优先主进程原生通知。
- 其他权限默认拒绝。
- 权限确认文案说明用途，不承诺后台录音。

## 证书

- 不调用 `setCertificateVerifyProc` 放行错误证书。
- 不添加 `ignore-certificate-errors`。
- 证书失败显示明确错误，不自动绕过。
- 正式证书由目标站点/机构管理。

## Fuses（推荐）

- `RunAsNode=false`
- `EnableNodeOptionsEnvironmentVariable=false`
- `EnableNodeCliInspectArguments=false`
- `EnableEmbeddedAsarIntegrityValidation=true`
- `OnlyLoadAppFromAsar=true`

`EnableCookieEncryption` 需与签名稳定性一起权衡：ad-hoc 重签会导致 macOS 钥匙串反复索权；正式签名版应启用。内部未签名 RC 可关闭，并在安全报告中披露。

## 安全检查

```bash
node scripts/audit-electron-security.mjs ./src
```

手工验证：

- 远程页面 `typeof require === 'undefined'`
- 远程页面 `typeof window.bridge === 'undefined'`
- 外部链接不创建应用内窗口
- 非本地页面调用 IPC 被拒
- 路径穿越文件名被净化
- 摄像头请求失败
