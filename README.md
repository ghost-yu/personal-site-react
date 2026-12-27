# 阿澄的个人主页

[海浪首页](https://ghost-yu.github.io/personal-site-react/) · [学术简历](https://ghost-yu.github.io/personal-site-react/academic/) · [生活桌面](https://ghost-yu.github.io/personal-site-react/life/) · [散步日记](https://ghost-yu.github.io/personal-site-react/life/journal/) · [工作](https://ghost-yu.github.io/personal-site-react/work/) · [分享](https://ghost-yu.github.io/personal-site-react/share/)

阿澄、院校、项目、论文和故事都是虚构示例。站内影像来自第三方作者。天气使用本地示例数据，时钟显示访客设备上的时间。

## 在浏览器里更新

登录 [Pages CMS](https://app.pagescms.org/github/ghost-yu/personal-site-react/main)，在 `main` 分支编辑。保存会向这个**公开仓库**提交修改。[GitHub Actions](https://github.com/ghost-yu/personal-site-react/actions/workflows/pages.yml) 生成全站，通过站内链接和资源检查后发布到 GitHub Pages。构建出错时，线上保留上一次成功发布的站点。

| 想做的事 | 从哪里开始 |
| --- | --- |
| 写日记 | [散步日记](https://app.pagescms.org/github/ghost-yu/personal-site-react/main/collection/journal) → 新建。填标题、时间和网址短名，例如 `rainy-day`。首张照片自动插在第一段之后，正文可继续插图。发表后保留短名。 |
| 选三张便笺 | [生活 · 桌面便笺](https://app.pagescms.org/github/ghost-yu/personal-site-react/main/file/life) 可以选日记，也可以换日记本站名。「最近一篇」按时间更新。 |
| 写长文章 | 在 [分享 · 文章](https://app.pagescms.org/github/ghost-yu/personal-site-react/main/collection/share-posts) 新建。两个或更多二级标题自动组成目录。按发布时间排序，同时更新上一篇、下一篇、搜索和 [Atom 订阅](https://ghost-yu.github.io/personal-site-react/share/feed.xml)。 |
| 同时列入学术博客 | 在文章里打开「同时列入学术博客」并保存。[学术首页](https://ghost-yu.github.io/personal-site-react/academic/) 展示最近三篇，[博客目录](https://ghost-yu.github.io/personal-site-react/academic/blog/)、年份归档和站内搜索收录全部勾选的文章。点击标题直接阅读分享区原文。取消勾选会撤下这些入口，分享区原文和已有的论文引用链接会保留。 |
| 换分享页横幅或自我介绍 | [分享 · 关于和署名](https://app.pagescms.org/github/ghost-yu/personal-site-react/main/file/share-settings)。横幅留空时沿用 Puma 原图。 |
| 改首页 | [首页与快捷入口](https://app.pagescms.org/github/ghost-yu/personal-site-react/main/file/home) 可更换头像、英文签名、介绍、短句与第六个入口。手机点底部菜单打开六个入口。 |
| 改公开昵称、学术介绍或头像 | [学术简历](https://app.pagescms.org/github/ghost-yu/personal-site-react/main/file/academic)。全站共用公开昵称，首页和分享的介绍中可用 `{{name}}` 引用。 |
| 发布或修改项目 | 在[工作 · 项目列表](https://app.pagescms.org/github/ghost-yu/personal-site-react/main/collection/work-projects)新建、搜索或编辑项目。填好年月、封面和正文，保存后磁带和海边手记一起更新。 |
| 修改工作介绍 | 在[工作 · 房间和海边](https://app.pagescms.org/github/ghost-yu/personal-site-react/main/file/work)更换工作页标题、介绍和工作方法。 |

第一次进入[工作](https://ghost-yu.github.io/personal-site-react/work/)会看到[磁带房间](https://ghost-yu.github.io/personal-site-react/work/?view=room)。拨墙上的开关可以去[海边手记](https://ghost-yu.github.io/personal-site-react/work/sea/)，顶部的「磁带房间」能切回来。手机导航简写为「海边」和「磁带」。浏览器会记住选择。播放磁带后点电视的「全文」就能读完整手记，在手记里切回房间会打开同一盒磁带。

工作区至少保留一件作品。发表后保留网址短名，例如 `night-bus`。「进行中」和「已完成」都会公开。磁带贴纸最多写六个字，最新十二件放在地毯上，其余收进磁带盒。手记正文支持 Markdown 表格，图片请从媒体库选取。

媒体库文件存放于 [uploads](uploads/)。上传图片时即可产生公开提交。请用可以公开的内容，留意图片定位等元数据。删除文件后，之前的版本仍可能保存在 Git 历史中。

日记本至少保留一篇。正文支持普通 Markdown 段落、标题、列表、强调、图片和链接。代码块、内嵌 HTML 和模板语法不适用于日记本。给站内页面加链接时从 `/` 写起，例如 `/work/projects/night-bus/`。把长文加入首页时，先发布文章，再把站内路径填入第六个入口。请省略预览前缀 /personal-site-react，例如 /share/night-route/。

## 模板与源码

| 页面 | 原作与本站调整 |
| --- | --- |
| 首页 | [imsyy Home 4.1.4](https://github.com/imsyy/home/tree/869cf47e9a41eac0839828f39cbc0a535d5c3a5b) 的组件与玻璃效果，保留 [Call me Sam](https://github.com/victoriadrake/hugo-theme-sam/tree/a4704294d686cd2da39778abdaa7ea8fee3056d6) 示例的海浪视频和封面。[React 移植](themes/home/) |
| 学术 | [al-folio](https://github.com/alshedivat/al-folio/tree/97634414bc9aa7bbbc540c3c8309fad5e7e867b4) 的 About、CV、论文、动态和博客。[模板与数据绑定](themes/academic/) |
| 生活 | [Simone’s Computer](https://github.com/syxanash/syxanash.github.io/tree/9b9b0e2dfd292804276aa7e48a3d287c77feaf5a) 的桌面和可拖动窗口。[React 源码](themes/desktop/) |
| 日记 | [Digital Garden 1.87.0](https://github.com/oleeskild/digitalgarden/tree/1ba90fbc4c0d94a971b8308b73115c9e8345e36c) 与 [iB Writer 1.0.9](https://github.com/whereiswhere/iB-Writer/tree/8bfb43765e067e02b949dd70976dd467ca45e5f8)。根据 [Feifun 的阅读版式](https://www.feifun.cn/2017/s1-e03-the-great-ocean-road-in-a-rv/) 另写[复古样式](assets/life/journal/theme.css)和[窗口交互](assets/life/journal/reading.js)。[日记生成器](themes/journal/)保留中文搜索和高亮。悬停预览直接读取站内页面和 React 生成的预览内容。 |
| 工作 · 磁带房间 | [Erol Çelik 的 bmo-portfolio](https://github.com/erol-celik/bmo-portfolio/tree/87db1b52891fcc26197c226331d53af14a875e2d) 的房间、磁带、电视、抽屉和公告板。墙上开关用来切换视图，适配了中文标签和手机触控。调整了电视待机文字的行距。[React 移植](themes/room/) |
| 工作 · 海边手记 | [Umut Bayraktar 的 Personal-Website](https://github.com/umutxyp/Personal-Website/tree/5f8f26a781f9ec063d21fbad501a530f64da1472) 的作品布局、风景和明暗模式。两套主题都沿用上游 CSS，共用[项目内容](content/work/)。[Next.js 源码](themes/sea/) |
| 分享 | [狡猫三窝](https://slykiten.com/about/) 使用的 [Puma 6.1.0](https://github.com/bigfa/Puma/tree/23383f0708a9306919396d1144a1771ceea78fbd)。沿用原站导出的 WordPress 主题模板。保留原版 CSS 和主题脚本，静态搜索取代服务端查询，未开放留言和投票。窄屏跟随系统明暗偏好。[模板与适配](themes/share/) |

## 构建与维护

本项目从[原站 14c2611](https://github.com/ghost-yu/ghost-yu.github.io/tree/14c261146b17dafa0e8763d4cdcea55c3e88fca6)迁移至 React 19、Next.js 16 Pages Router 和 TypeScript。所有页面由一个 Next.js 项目静态导出。主题之间整页导航，保留各页的 CSS、原生交互脚本和浏览器历史行为。

用 Node.js 24.x 在仓库根目录运行以下命令。默认预览根路径，可访问 [本地首页](http://127.0.0.1:3000/)。

```sh
npm ci
npm test
npm run build
npm run preview
```

在 PowerShell 里给项目预览站构建时，先设置部署前缀。每次改动前缀或内容后都需要重新构建。

```powershell
$env:NEXT_PUBLIC_BASE_PATH = '/personal-site-react'
npm test
npm run build
npm run preview
```

预览地址为 http://127.0.0.1:3000/personal-site-react/ 。本地用 `NEXT_PUBLIC_BASE_PATH=/` 或清空该变量即可恢复根路径。子路径预览站为浏览器偏好设置添加独立前缀。需要更换域名时，设置 `NEXT_PUBLIC_SITE_ORIGIN` 为包含协议的站点源，例如 `https://example.org`。

[发布工作流](.github/workflows/pages.yml) 在 `main` 分支提交后运行，也可以手动运行。在仓库设置的 Pages 发布源中选择 GitHub Actions。项目站默认使用仓库名作为前缀，用户站使用根路径。自定义域名部署到根路径时，在 Actions 仓库变量里将 `NEXT_PUBLIC_BASE_PATH` 设为 `/` 并填写 `NEXT_PUBLIC_SITE_ORIGIN`。工作流只发布 `out/`。

- [Pages CMS 配置](.pages.yml) 对应 [Markdown 与 JSON 内容](content/) 和 [媒体库](uploads/)。保留原有编辑边界，学术历史动态、论文和下载版简历分别在[学术模板](themes/academic/)及[学术资源](assets/academic/)中维护。
- [内容准备](scripts/prepare.ts) 读取示例数据，生成搜索索引、订阅、站点地图、磁带与手记共用数据及主题模板。临时文件在 `.generated/`。
- [页面入口](pages/) 使用 React 组件与各主题模板。只读页面保留原主题直接挂在 body 下的节点与脚本。导出时为子路径调整资源地址、旧链接跳转和存储键。日记主题剔除原版未分发的桌面字体声明，继续使用原有回退字体。
- [内容测试](scripts/test.ts) 使用临时虚构资料模拟编辑。[导出校验](scripts/verify.ts) 检查页面、资源、跳转、订阅、搜索和项目深链。任一环节失败都会中断发布。

## 来源与许可

- 主页视频由 Ruvim M 拍摄，见 [Pexels 原片](https://www.pexels.com/video/bird-s-eye-view-of-ocean-waves-1918465/) 和 [许可](https://www.pexels.com/license/)。圆钟使用 Android DeskClock 图标，数字采用 7-Segment。影像与字体见[素材清单](assets/licenses/media.txt)。
- 生活桌面代码采用 MIT。Simone Marzulli 的图标按 CC BY-NC-SA 4.0 用于非商业个人主页。详见[生活署名](public/life/licenses/credits.txt)、[日记主题许可](assets/life/journal/licenses/)及[依赖许可](assets/life/journal/vendor/licenses/)。
- [学术署名](assets/academic/licenses/) · [磁带房间许可](public/work/licenses/) · [海边手记许可与剪影来源](public/work/credits/) · [Puma 及静态适配声明](assets/share/licenses/NOTICE.txt)。学术页保留原主题的部分在线字体与 jsDelivr 资源。
- [React、Next.js 和其他运行时依赖声明](assets/licenses/react-site.txt)。
