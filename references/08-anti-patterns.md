# Anti-patterns

## 边界与滥用

- 绕过登录、验证码、付费墙、DRM、访问控制
- 采集密码、Cookie、Token 或非用户主动下载的数据
- 冒充第三方官方产品、换 Logo 对外发布
- 批量抓取整站内容

## 安全

- `nodeIntegration: true`
- `contextIsolation: false`
- `sandbox: false`
- `webSecurity: false`
- 忽略 TLS 证书错误
- 远程页面直接暴露 `ipcRenderer` / fs / shell
- IPC 不校验 sender/frame/参数
- 允许任意路径打开/读取/删除
- 为兼容关闭 Fuses
- 把测试密钥/生产密码写进代码或安装包

## 下载/文件

- 未完成文件显示“已保存”
- 静默覆盖同名文件
- 文件名不净化，允许 `../`
- 自动下载服务器全部数据
- 靠标题猜项目/客户归属
- 退出/切换账号后继续写旧账号或新账号目录
- 清理本地文件无确认

## 体验

- 封装后只等于“无地址栏浏览器”
- 设置入口不可发现
- 错误页暴露堆栈/token/私有 URL
- 美化后遮挡业务按钮、安全提示
- 用大量动画/模糊拖慢页面
- 不处理窗口记忆、单实例、下载提示

## 发布

- 无签名证书却称正式版
- 只做 macOS 测试就说 Windows 通过
- 不在 Intel 真机测试就说 x64 通过
- 没有验收报告/录屏/校验值
- 不写升级/回滚/卸载数据保留策略
- 建议用户关闭 Gatekeeper/SmartScreen/SIP
