import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Literal values in the reviewed al-folio templates, before CMS updates.
const original = {
  name: "阿澄",
  institution: "听屿大学",
  degree: "人文地理学硕士",
  interests: "城市声景、声音地理与步行研究",
  portrait: "/academic/assets/img/platform.jpg",
  portrait_alt: "platform.jpg",
  photo_credit: "Tom Grünbauer / Unsplash",
  opening: "看不见站牌时，乘客怎么知道车到哪儿了？我研究城市声景和声音地理，常带着录音机走街串巷，跟人一起走一段他们每天都走的路。",
  story: "有一回我在末班车上打盹，听见两声很短的金属撞击，睁眼一看，果然到了鱼市。后来我跟车录了三个晚上，只有那一次，摊贩正好在车门旁边摞铁筐。",
  project_note: "我把七站的声音按日期排在一起。最近我又回到老街，想弄明白下雨时，人们为什么隔着几间铺子就知道该转弯了。",
  cv_summary: "我用沿途录音和步行访谈，研究人们怎样借助声音辨认地点、记住路线。",
};
type Academic = typeof original;

function validate(input: unknown): asserts input is Academic {
  if (!input || typeof input !== "object" || Array.isArray(input)
    || Object.keys(input).length !== Object.keys(original).length) {
    throw new Error("academic 的字段与模板不符，请检查是否有遗漏或多余的字段。");
  }
  for (const key of Object.keys(original)) {
    const value = (input as Record<string, unknown>)[key];
    if (typeof value !== "string" || !value.trim() || Array.from(value).length > 12000) {
      throw new Error("academic." + key + " 需要填写非空纯文本。");
    }
    if (/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\ud800-\udfff]/u.test(value)) {
      throw new Error("academic." + key + " 含无效字符。");
    }
  }
}

function portrait(path: string) {
  if (path === original.portrait) return path;
  const allowed = /^\/uploads\/(?:[\p{L}\p{N}_-][\p{L}\p{N}_. -]*\/)*[\p{L}\p{N}_-][\p{L}\p{N}_. -]*\.(?:png|jpe?g|webp|gif|avif)$/iu;
  if (!path.startsWith("/uploads/") || !allowed.test(path) || path.includes("..")
    || path.split("/").some((part) => part.endsWith(" ") || part.endsWith("."))) {
    throw new Error("头像仅可使用默认图片或 /uploads/ 下的本地图片。");
  }
  let file = "";
  for (const part of path.slice(1).split("/")) {
    file = join(file, part);
    if (lstatSync(file).isSymbolicLink()) throw new Error("头像不能使用符号链接。");
  }
  if (!lstatSync(file).isFile()) throw new Error("头像文件不存在。");
  // Retain the responsive WebP versions while the media library copy is identical.
  if (path === "/uploads/platform.jpg"
    && readFileSync(file).equals(readFileSync("assets" + original.portrait))) {
    return original.portrait;
  }
  return path;
}

function escape(text: string, quotes = true) {
  const value = text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return quotes ? value.replaceAll('"', "&quot;").replaceAll("'", "&#x27;") : value;
}

const profile = (a: Academic) => " · " + a.institution + " · " + a.degree + "（虚构示例）";
const summary = (a: Academic) => a.cv_summary + "研究方向为" + a.interests + "。";
const description = (a: Academic, cv: boolean) =>
  a.name + "的学术简历。" + (cv ? "" : "研究方向为" + a.interests + "。") + "人物、院校与研究成果均为虚构示例。";

function render(raw: string, path: string, a: Academic, titles: Record<string, string>) {
  const name = escape(a.name);
  const edits = new Map([
    ['<span class="font-weight-bold">阿澄</span>', '<span class="font-weight-bold">' + name + "</span>"],
    ["<title> 阿澄 </title>", "<title> " + name + " </title>"],
    [" | 阿澄 </title>", " | " + name + " </title>"],
    ["© Copyright 2026 阿澄 .", "© Copyright 2026 " + name + " ."],
    ["<h2>阿澄的散步笔记</h2>", "<h2>" + name + "的散步笔记</h2>"],
  ]);

  // Only complete text nodes are eligible. Keep anchors, authors and BibTeX intact.
  function visible(old: string, value: string) {
    if (old !== value) edits.set(">" + escape(old, false) + "<", ">" + escape(value) + "<");
  }
  function meta(old: string, value: string) {
    if (old !== value) edits.set('content="' + escape(old) + '"', 'content="' + escape(value) + '"');
  }
  meta("阿澄 ", a.name + " ");
  meta("城市声景, 声音地理, 步行研究", a.interests.split(/[、,，与]/).map(s => s.trim()).filter(Boolean).join(", "));
  for (const cv of [true, false]) meta(description(original, cv), description(a, cv));
  for (const [old, value] of Object.entries(titles)) visible(old, value);

  if (path === "/academic/") {
    for (const key of ["opening", "story", "photo_credit"] as const) visible(original[key], a[key]);
    visible(profile(original), profile(a));
    visible("里，" + original.project_note, "里，" + a.project_note);
    if (a.portrait !== original.portrait) {
      // The previous source would otherwise override the newly uploaded image.
      raw = raw.replace(/<source class="responsive-img-srcset" srcset="\/academic\/assets\/img\/platform-[^>]+>/, "")
        .replace("</source></picture>", "</picture>");
      edits.set('src="/academic/assets/img/platform.jpg?v=01e7299664314061e11881a964ff2722"', 'src="' + escape(a.portrait) + '"');
    }
    edits.set('alt="platform.jpg"', 'alt="' + escape(a.portrait_alt) + '"');
  } else if (path === "/academic/cv/") {
    edits.set('<td class="p-1 pl-2 font-weight-light">阿澄</td>', '<td class="p-1 pl-2 font-weight-light">' + name + "</td>");
    visible(original.degree, a.degree);
    visible(" " + original.degree + " ", " " + a.degree + " ");
    edits.set(">听屿大学</h6>", ">" + escape(a.institution) + "</h6>");
    visible(summary(original) + " ", summary(a) + " ");
    visible(description(original, true), description(a, true));
  }

  // One pass preserves the template's whitespace and never reprocesses CMS input.
  const needles = [...edits.keys()].filter(key => edits.get(key) !== key);
  if (!needles.length) return raw;
  const pattern = new RegExp(needles.sort((a, b) => b.length - a.length)
    .map(s => s.replace(/[.*+?^$()|[\]{}\\]/g, "\\$&")).join("|"), "g");
  const inert = /(<script\b[^>]*>.*?<\/script\s*>|<style\b[^>]*>.*?<\/style\s*>|<!--.*?-->)/is;
  return raw.split(inert).map((piece, n) => n % 2 ? piece : piece.replace(pattern, key => edits.get(key)!)).join("");
}

export function academicPages(academic: unknown, titles: Record<string, string>): Record<string, string> {
  validate(academic);
  const data = { ...academic, portrait: portrait(academic.portrait) };
  const pages: Record<string, string> = {};
  function visit(folder: string, route: string) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const file = join(folder, entry.name);
      if (entry.isSymbolicLink()) throw new Error("模板不能使用符号链接 " + file);
      if (entry.isDirectory()) visit(file, route + entry.name + "/");
      if (entry.isFile() && entry.name === "index.html") {
        pages[route] = render(readFileSync(file, "utf8"), route, data, titles);
      }
    }
  }
  visit("themes/academic", "/academic/");
  if (!pages["/academic/"] || !pages["/academic/cv/"]) throw new Error("缺少学术主页或 CV 模板。");
  return pages;
}
