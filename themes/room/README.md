# 磁带房间

基于 [Erol Çelik 的 bmo-portfolio](https://github.com/erol-celik/bmo-portfolio/tree/87db1b52891fcc26197c226331d53af14a875e2d)，保留原作的房间、电视、抽屉、声音、过场、布局算法和 CSS。原作是独立同人作品，与 Cartoon Network 无关联。代码沿用 [MIT 许可](LICENSE)，[原作与字体许可](../../public/work/licenses/)随站点发布。

[Room.tsx](Room.tsx) 是房间的页面入口。[场景组件](components/scene/)负责绘制横屏和竖屏共用的 SVG。[弹窗和模板](components/overlays/)由 React 渲染。构建时，[prepare.ts](prepare.ts) 从与海边手记共用的[工作项目](../../content/work/)生成磁带、照片和现场笔记。原版[动画与音效脚本](scripts/)按时间线取出相应模板。更新项目后重新运行根目录的构建命令，所有内容会一起更新。

最新十二盒磁带在地毯上，其余收进木盒。墙上开关和抽屉里的「海边」通往手记，电视上的「全文」打开当前项目。在手记里选择「磁带房间」可再次打开同一盒磁带。浏览器支持本地存储时，重新进入工作区会沿用上次选择。给工作区网址加上 `?view=room` 可直接进入房间，`?tape=night-bus` 可直接播放指定磁带。
