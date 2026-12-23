# 知了 · GitHub Pages

知了的软件介绍与下载页面，使用纯静态 HTML、CSS 和 JavaScript，无构建依赖。

- 线上地址：<https://eccstartup.github.io/zhiliao/>
- 应用仓库：<https://github.com/eccstartup/desktop-ai>
- 发布方式：GitHub Pages，从 `main` 分支根目录部署

## 本地预览

```bash
npm run serve
# 打开 http://localhost:4173/
```

## 检查

```bash
npm test
```

检查会验证本地图片和链接、页内锚点、`alt` 属性、JSON-LD、`robots.txt`、站点地图与 `.nojekyll`。

## 内容维护

- 页面初始 HTML 中写有当前稳定版 `v0.12.1` 与 Windows 预览版下载，作为 GitHub API 不可用时的兜底。
- 浏览器加载后会读取 `eccstartup/desktop-ai` 的 GitHub Releases，自动刷新 macOS 稳定版卡片、Windows 预览版卡片与“最近发行”列表。稳定版按带 `.dmg` 资源的最新正式版识别，Windows 版按带 `win-x64.exe` 资源的最新预览版识别。
- 更新截图时替换 `assets/` 下同名文件；分享封面为 `assets/og.png`（1200 × 630）。
- 页面中的界面截图与产品介绍来自应用仓库的文档与构建产物，应用采用 MIT 许可证。

## 部署

推送到 `main` 后，GitHub Pages 会自动从仓库根目录发布。不要添加 `CNAME`，否则仓库页会改用自定义域名而不是 `/zhiliao` 路径。
