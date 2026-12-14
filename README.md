# HQYYK Personal Website

个人主页与作品展厅源码，包含作品展示、常用软件工具库与博客模块。

## 目录结构

```text
.
├── index.html                  # 主页（作品列表，数据由 data/works.json 渲染）
├── assets/
│   ├── css/site.css            # 全站共享样式与主题配色变量
│   └── js/site-chrome.js       # 全站共享顶栏导航与星空背景组件
├── data/
│   ├── works.json              # 作品列表配置
│   └── tools.json              # 工具列表配置
├── works/                      # 各作品独立详情页
│   ├── cloudhub/               # 01 · CloudHub（私人云盘）
│   ├── agent-studio/           # 02 · Agent-Studio（本地多模型工作流编排）
│   ├── magpie-plugin-today/    # 03 · magpie-plugin-today（Today AI 双端插件）
│   └── tangnuomiyuan/          # 04 · 糖糯蜜园工作台（非公开项目展示 + 导览页）
├── tools/                      # 常用软件下载与使用指南（含 guides/）
├── blog/                       # 博客模块（PHP + MySQL）
├── .git-ftp-config             # git-ftp 部署配置
├── .git-ftp-ignore             # 部署时跳过的服务器私有/动态文件
└── DESIGN.md                   # 站点视觉、广告动效与私有项目设计规范
```

## 本地预览

> 页面使用了 `/assets/...` 绝对路径和 `fetch('/data/works.json')`，请通过本地 HTTP 服务打开，不要直接双击 `index.html`。

### 方式一：Python（推荐，无需额外安装）

在仓库根目录打开终端执行：

```powershell
python -m http.server 8000
```

然后在浏览器访问：

- 主页：`http://127.0.0.1:8000/`
- CloudHub：`http://127.0.0.1:8000/works/cloudhub/`
- Agent-Studio：`http://127.0.0.1:8000/works/agent-studio/`
- magpie-plugin-today：`http://127.0.0.1:8000/works/magpie-plugin-today/`
- 糖糯蜜园工作台：`http://127.0.0.1:8000/works/tangnuomiyuan/`（导览页：`/works/tangnuomiyuan/tour.html`）
- 工具页：`http://127.0.0.1:8000/tools/`

### 方式二：Node.js

```powershell
npx serve . -l 8000
```

### 预览 PHP 页面（博客与工具详情）

`/blog/` 与 `/tools/detail.php` 依赖 PHP（其中 `/blog/` 还依赖 MySQL 与数据库配置）。如本机安装了 PHP，可执行：

```powershell
php -S 127.0.0.1:8000
```

## 维护说明

- **修改全站配色**：编辑 `assets/css/site.css` 顶部的 `:root` 变量。
- **修改共享导航栏**：编辑 `assets/js/site-chrome.js`。由于服务器对 JS/CSS 开启了长缓存，修改后需同步更新各页面引用中的 `?v=...` 版本号。
- **新增或调整作品**：
  1. 在 `works/<项目名>/` 下放置详情页文件。
  2. 在 `data/works.json` 中添加或调整条目（编号按 `order` 自动生成）。
- **部署注意事项**：`.git-ftp-ignore` 默认排除了 `data/works.json`、`data/tools.json` 和 `blog/config.php`，避免本地覆盖线上数据与数据库配置。如在本地更新了 `data/works.json` 或 `data/tools.json`，同步到线上时需手动上传。

## License

[LICENSE](LICENSE)
