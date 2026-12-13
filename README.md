# 通用复制粘贴解锁

一个用于 Microsoft Edge（Chrome 内核浏览器通用）的用户脚本，解除网页对复制、剪切、粘贴、文本选择和右键菜单的限制。

## 功能

- 允许在禁止复制的页面上选中文字并复制
- 允许向禁止粘贴的输入框粘贴内容
- 解除右键菜单屏蔽
- 清理 `oncopy` / `onpaste` / `oncontextmenu` 等行内事件
- 覆盖 `user-select: none` 的样式限制（含动态插入的节点）
- 改写 `Event.prototype.preventDefault`，让页面无法取消剪贴板相关的事件
- 尤其可以用于学习通和头歌平台的限制接触

## 安装

1. 在 Edge 扩展商店安装 [Tampermonkey](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo) 或 Violentmonkey。
2. 打开本仓库的 `unlock-copy-paste.user.js`，点击 Raw 后脚本管理器会自动弹出安装页。
3. 确认安装，刷新目标网页即可生效。

也可以手动：扩展面板 → 添加新脚本 → 粘贴代码 → `Ctrl+S` 保存。

## 手动临时使用

按 `F12` 打开开发者工具，在控制台粘贴脚本正文（不含 `==UserScript==` 头部）回车执行。刷新页面后失效。

## 已知限制

- 文字以图片、Canvas 或受 DRM 保护形式呈现时无法直接提取，需要 OCR 或授权方式
- 页面若在捕获阶段先注册了监听器，多数情况仍可被本脚本拦截，但个别强对抗实现可能需要针对性调整
- 部分网站把内容放在服务端渲染的图片切片中，脚本无能为力

## 免责声明

仅用于复制你有权访问和使用的自有内容或已获授权的内容，请遵守目标网站的使用条款及著作权法规。
