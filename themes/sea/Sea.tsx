import Head from "next/head";
import { base, url } from "../../lib/site";
import { Footer, Header } from "./components";
import { work } from "./lib/work";
import ProjectArticle from "./Project";
import Work from "./Work";

// The document starts in the default theme. Apply a URL choice, a stored choice
// or the system mode before first paint. Only the list changes the chosen view.
const themeInit = `(function () {
  var d = document.documentElement;
  var base = document.currentScript.dataset.base || "/";
  var prefix = base === "/" ? "" : base;
  var q = new URLSearchParams(location.search);
  var ok = (d.getAttribute("data-themes") || "").split(" ");
  var t = q.get("theme"), m = q.get("mode");
  try {
    if (location.pathname === base + "work/sea/" || location.pathname === base + "work/sea")
      localStorage.setItem(prefix + "work.view", "sea");
  } catch (e) {}
  try {
    if (ok.indexOf(t) >= 0) localStorage.setItem(prefix + "work.sea.theme", t);
    if (m === "light" || m === "dark") localStorage.setItem(prefix + "work.sea.mode", m);
    t = localStorage.getItem(prefix + "work.sea.theme");
    m = localStorage.getItem(prefix + "work.sea.mode");
  } catch (e) {
    t = q.get("theme");
    m = q.get("mode");
  }
  if (ok.indexOf(t) >= 0) d.dataset.theme = t;
  if (m !== "light" && m !== "dark")
    m = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  d.dataset.mode = m;
})()`;

export default function Sea({ path }: { path: string }) {
  const listing = path === "/work/sea/";
  const project = work.projects.find((item) => path === "/work/projects/" + item.slug + "/");
  const title = listing ? "海边手记" : project?.title ?? work.methods.title;
  const description = listing ? work.description : project?.summary ?? work.methods.intro;

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title + " · " + work.name}</title>
        <meta name="description" content={description} />
        <meta name="theme-color" key="sea-light" media="(prefers-color-scheme: light)" content="#e9f4fd" />
        <meta name="theme-color" key="sea-dark" media="(prefers-color-scheme: dark)" content="#0d1826" />
        <link rel="icon" href={url("/favicon.svg")} />
        <link rel="preload" href={url("/work/sea-theme/gochi-hand-latin-400-normal.woff2")} as="font" crossOrigin="" type="font/woff2" />
        <link rel="preload" href={url("/work/sea-theme/shantell-sans-latin-full-normal.woff2")} as="font" crossOrigin="" type="font/woff2" />
        <link rel="stylesheet" href={url("/work/sea-theme/themes.css")} />
        <link rel="stylesheet" href={url("/work/sea-theme/globals.css")} />
        <link rel="stylesheet" href={url("/work/sea-theme/fonts.css")} />
        <script data-base={base} dangerouslySetInnerHTML={{ __html: themeInit }} />
        <noscript dangerouslySetInnerHTML={{ __html: "<style>.reveal{opacity:1;transform:none}</style>" }} />
      </Head>
      <Header path={path} />
      <main>{listing ? <Work /> : <ProjectArticle project={project} />}</main>
      <Footer />
    </>
  );
}
