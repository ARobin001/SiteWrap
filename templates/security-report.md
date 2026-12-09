# Security Review — {{APP_NAME}}

- 日期：
- 版本：
- 目标站点：
- 审查范围：

## 1. 安全边界

| 边界 | 控制 |
|---|---|
| 远程页面 → 本机 | |
| 远程页面 → IPC | |
| 导航 | |
| 文件系统 | |
| 下载 | |
| 权限 | |
| 证书 | |
| 凭据 | |

## 2. 实现检查

- [ ] nodeIntegration=false
- [ ] contextIsolation=true
- [ ] sandbox=true
- [ ] webSecurity=true
- [ ] webviewTag=false
- [ ] 远程页面无 Preload 桥
- [ ] IPC sender/frame/参数/路径校验
- [ ] 外链交系统浏览器
- [ ] 文件路径 inside 校验
- [ ] 下载来源 origin 校验
- [ ] 完整下载后才标记已保存
- [ ] 麦克风最小权限
- [ ] 摄像头/屏幕默认拒绝
- [ ] 不关闭 HTTPS 校验
- [ ] 无明文密码/密钥

## 3. Fuses

```text
RunAsNode:
EnableCookieEncryption:
EnableNodeOptionsEnvironmentVariable:
EnableNodeCliInspectArguments:
EnableEmbeddedAsarIntegrityValidation:
OnlyLoadAppFromAsar:
```

## 4. 测试

| 测试 | 结果 |
|---|---|
| 远程 `require/process` undefined | |
| 远程桥 undefined | |
| 外部窗口/导航阻断 | |
| 路径穿越 | |
| IPC 伪造来源 | |
| 摄像头拒绝 | |
| 麦克风最小权限 | |
| 证书错误 | |
| 账号隔离 | |

## 5. 残余风险

| 风险 | 级别 | 处置 |
|---|---|---|
| | | |

## 6. 发行门禁

- [ ] 无高危项
- [ ] 签名条件满足或明确未签名 RC
- [ ] 目标 OS 真机安全测试完成
- [ ] 安全报告归档
