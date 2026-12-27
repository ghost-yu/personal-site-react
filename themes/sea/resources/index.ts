import themeList from "./themes.json";

export const themes = themeList.themes;
export const defaultTheme = themeList.default;
export const scenes = themeList.scenes;

export const nav = [
  { path: "/", label: "首页" },
  { path: "/academic/", label: "学术" },
  { path: "/life/", label: "生活" },
  { path: "/work/sea/", label: "海边手记", short: "海边" },
  { path: "/work/?view=room", label: "磁带房间", short: "磁带" },
  { path: "/share/", label: "分享" },
];
