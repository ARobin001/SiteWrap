# Recon Playbook

## 目标

在写代码前，确定目标网站是否适合封装、如何登录、如何下载、哪些 origin 可信、哪些页面元素可以安全增强。

输出：`docs/wrapper/recon.md`。信息不足时列出待确认项，不猜测。

## 1. 授权与环境

- 网站所有权 / 封装授权
- 品牌/Logo 使用授权
- Production / Staging / 本地地址
- 是否有测试账号
- 目标平台与架构
- 当前签名条件

## 2. 入口与登录

检查：

- 入口是否重定向到 `/login`
- 登录成功后的落地页
- Cookie Domain/Path/SameSite/HttpOnly
- 是否使用 localStorage/sessionStorage 保存会话
- SSO/OAuth/2FA 的回调域
- `window.open` 是否用于登录/支付/文件预览

只读测试：

```bash
curl -sS -I https://target.example
curl -sS -I https://target.example/login
curl -sS https://target.example/api/auth/me
```

不要提交真实密码到脚本或日志。客户端不保存密码。

## 3. 域名与资源

列出：

- 主应用 origin
- 登录/SSO origin
- 静态资源/CDN
- API / WebSocket
- 文件下载 origin
- 外部帮助/文档域名

原则：应用内导航只允许主应用 origin；外链交系统浏览器。

## 4. 下载机制

逐一确认：

| 类型 | 观察点 |
|---|---|
| Content-Disposition | 响应头、文件名编码、是否 attachment |
| Blob / object URL | 是否由前端生成、是否可追溯到业务元数据 |
| XHR/Fetch | 是否手动拼接二进制、是否需要 Authorization |
| iframe | 是否会打开新窗口或触发下载 |
| 大文件 | Range、断点续传、超时、总大小 |
| 错误 | 401/403/404/50x 时返回 JSON 还是 HTML |

需要回答：

- 下载是否只依赖当前 Cookie？
- 下载 URL 是否有稳定的成果 ID？
- 是否有服务端元数据接口（类型、项目、客户/对象、标题、文件名）？
- 文件是否可能为空或只有错误页？
- 是否存在批量导出按钮，会被误当成“全部同步”？

## 5. 权限

- 麦克风：何时申请？录音/实时转写？
- 摄像头：是否必需？
- 屏幕共享：是否必需？
- 通知：网页通知还是原生通知？
- 地理位置/剪贴板：是否必需？

不明确时默认拒绝。

## 6. 视觉与可用性

- 页面基准宽度、最小宽度
- 是否响应式
- 有无 CSS variables/设计令牌
- 是否有暗色模式
- 登录页/首页在桌面宽高下的表现
- 是否允许 CSS 注入美化
- 是否有必须保持原样的大型编辑器/报表

## 7. 风险分级

| 风险 | 说明 | 处理 |
|---|---|---|
| 高 | 未授权、需绕过认证、下载无元数据且必须分类、第三方支付/审批 | 停止或缩范围 |
| 中 | 下载只有 Blob、页面强依赖外部 SSO、物理麦克风待验 | 增加专项验证 |
| 低 | 标准 Cookie 登录、attachment 下载、元数据明确 | 可进入封装 |

## 8. 推荐模式

- **Light**：不改远端页面，做原生外壳、设置、下载、工作空间。
- **Enhanced**：Light + 授权 CSS 美化层。
- **Not suitable**：无法授权、无法安全登录、无法获取文件、业务页面不适合桌面。

## 9. 退出条件

- `recon.md` 完成
- 列出所有未确认项
- 用户确认模式与范围
- 才进入 wrapper-spec
