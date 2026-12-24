# 知了 · GitHub Pages

知了的软件介绍与下载页面，使用纯静态 HTML、CSS 和 JavaScript，无构建依赖。

- 线上地址：<https://luyi.science/zhiliao/>（`https://eccstartup.github.io/zhiliao/` 会跳转到这里）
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

- 页面初始 HTML 中写有当前稳定版 `v0.13.0` 与 Windows 预览版 `v0.12.1-windows.1` 下载，作为 GitHub API 不可用时的兜底。
- 浏览器加载后会读取 `eccstartup/desktop-ai` 的 GitHub Releases，自动刷新 macOS 稳定版卡片、Windows 预览版卡片与“最近发行”列表。稳定版按带 `.dmg` 资源的最新正式版识别，Windows 版按带 `win-x64.exe` 资源的最新预览版识别。
- 更新截图时替换 `assets/` 下同名文件；分享封面为 `assets/og.png`（1200 × 630）。
- 页面中的界面截图与产品介绍来自应用仓库的文档与构建产物，应用采用 MIT 许可证。

## 部署

推送到 `main` 后，GitHub Pages 会自动从仓库根目录发布。仓库不要添加 `CNAME` 文件；`/zhiliao` 路径由仓库名决定，自定义域名沿用账号主站的设置。

账号的主站 `eccstartup/eccstartup.github.io` 已绑定自定义域名 `luyi.science`，GitHub Pages 会将所有项目页一并放到该域名下，因此这个站点的实际规范地址是 `https://luyi.science/zhiliao/`。这是 GitHub Pages 的账号级行为，页面里的 canonical、分享图和站点地图都以这个地址为准。
