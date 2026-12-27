// SPDX-License-Identifier: GPL-2.0-or-later
// Adapt bigfa's Puma 6.1.0 static WordPress templates for the shared CMS collection.
import { createHash } from "node:crypto";
import { load, type CheerioAPI } from "cheerio";
import { origin, url } from "../../lib/site";
import { check, collection, escape, link, markdown, media, read, settings, stamp, write } from "../../scripts/data";

const template = (file: string) => read("themes/share/" + file + ".html");
const required = ["site", "subtitle", "title", "intro", "description", "bio"] as const;

function replaceName(input: unknown, name: string) {
  if (input == null) return "";
  check(typeof input === "string", "分享页字段应为纯文本");
  return input.trim().replaceAll("{{name}}", () => name);
}

// Match the URL escaping used by Puma's original tag links and inline banner.
const encode = (text: string) => encodeURIComponent(text)
  .replace(/[!'()*]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase());

function configuration(name: string) {
  const config = Object.fromEntries(Object.entries(settings("share"))
    .map(([key, value]) => [key, replaceName(value, name)]));
  for (const key of required) check(config[key], "请填写分享页的 " + key);
  if (config.banner) config.banner = media(config.banner, true).split("/").map(encode).join("/");
  return config;
}
type Settings = ReturnType<typeof configuration>;

function article(source: string, name: string) {
  const $ = load(markdown.render(source), null, false);
  // CMS replacements only affect text nodes. Inline code, code blocks, link
  // targets and alt attributes keep exactly what the author entered.
  $("*").contents().each((_, node) => {
    if (node.type === "text" && !$(node).parents("pre,code").length) {
      node.data = node.data.replaceAll("{{name}}", () => name);
    }
  });
  function collect(section: ReturnType<CheerioAPI>, words: string[] = []) {
    section.contents().each((_, node) => {
      if (node.type === "text") {
        if (node.data.trim()) words.push(node.data.trim());
      } else if (node.type === "tag") collect($(node), words);
    });
    return words;
  }
  const words = collect($.root());
  $("a[href]").each((_, a) => { link(a.attribs.href); });
  $("img").each((_, img) => {
    const src = img.attribs.src;
    media(src);
    $(img).attr("decoding", "async");
    if (!$(img).parent().is("a")) {
      $(img).wrap($("<a>").attr({ href: src, "data-action": "imageZoomIn" }));
    }
  });
  const headings = $("h2").toArray().map((h, i) => {
    const id = String(i + 1).padStart(2, "0");
    $(h).attr("id", id);
    const title = collect($(h)).join("");
    return { id, title };
  });
  const plain = words.join(" ");
  // Puma inc/pack.php, puma_get_post_read_time.
  const cjk = plain.match(/[\u4e00-\u9fff\u3400-\u4dbf\u3040-\u30ff\uac00-\ud7af]/g)?.length ?? 0;
  const latin = plain.match(/[A-Za-z]+(?:[-'][A-Za-z]+)*/g)?.length ?? 0;
  const minutes = Math.max(1, Math.ceil(cjk / 350 + latin / 200 + 0.2 * $("img").length));
  return { html: $.html(), headings, plain, minutes };
}

export function postsByDate(name: string) {
  const field = (value: unknown) => replaceName(value, name);
  return collection("share").map(({ fields, slug, body }) => {
    const title = field(fields.title);
    check(title, "请填写文章标题 " + slug);
    const academic = fields.academic === undefined ? false : fields.academic;
    check(typeof academic === "boolean", "请使用开关选择是否列入学术博客 " + slug);
    const tags = fields.tags ?? [];
    check(Array.isArray(tags), "文章标签需为列表 " + slug);
    const labels = [...new Set(tags.filter(Boolean).map(field).filter(Boolean))].sort();
    const { html, headings, plain, minutes } = article(body, name);
    const summary = field(fields.summary) || [...plain].slice(0, 120).join("");
    const description = field(fields.description) || summary;
    const searchText = [title, summary, description, ...labels, plain].join(" ");
    return {
      path: "/share/" + slug + "/", date: stamp(fields.date), title, summary, description,
      tags: labels, html, headings, searchText, minutes, academic,
    };
  }).sort((a, b) => b.date.localeCompare(a.date));
}
type Post = ReturnType<typeof postsByDate>[number];

function page(raw: string, cfg: Settings, title: string, description: string) {
  const $ = load(raw);
  check($("#puma-script-js").length, "缺少 Puma 模板脚本");
  $("title").text(title + " – " + cfg.site);
  $(".site-title a").attr("title", cfg.site).text(cfg.site);
  $(".site-description").text(cfg.subtitle);
  $('meta[name="description"]').attr("content", description);
  $("#puma-style-inline-css").remove();
  if (cfg.banner) {
    // Original banner setting from Puma inc/base.php. Only the image URL varies.
    const banner = $('<style id="puma-style-inline-css"></style>')
      .text("\n.pHeader{background-image:url(" + cfg.banner + ");}\n/*# sourceURL=puma-style-inline-css */\n");
    $("#puma-style-css").after(banner);
  }
  return $;
}

function indexPage(cfg: Settings, posts: Post[]) {
  const $ = page(template("index"), cfg, cfg.title, cfg.description);
  $(".pArticle--title").text(cfg.title);
  const body = $(".pArticle--content");
  const back = body.find('a[href="/"]').first().parent().remove();
  body.empty();
  for (const part of cfg.intro.split(/\n\s*\n/)) {
    if (part.trim()) body.append($("<p>").text(part.trim()));
  }
  if (posts.length) body.append("<hr>");
  for (const post of posts) {
    body.append($("<p>").append($("<a>").attr("href", post.path).text(post.title)));
    body.append($("<p>").text(post.summary));
  }
  body.append("<hr>");
  if (cfg.note) body.append($("<p>").text(cfg.note));
  body.append(back);
  return $.html();
}

function timing(section: ReturnType<CheerioAPI>, post: Post) {
  const [year, month, day] = post.date.slice(0, 10).split("-").map(Number);
  section.find("time").attr("datetime", post.date).text(year + " 年 " + month + " 月 " + day + " 日");
  const reading = section.find(".sep")[0]?.nextSibling;
  check(reading?.type === "text", "缺少 Puma 阅读时长");
  reading.data = " " + post.minutes + " 分钟阅读";
}

function searchPage(cfg: Settings, posts: Post[]) {
  const $ = page(template("search"), cfg, "搜索", cfg.description);
  const list = $(".pBlock--list");
  const itemTemplate = list.find(".pBlock--item").first().remove();
  list.empty();
  for (const post of posts) {
    const item = itemTemplate.clone().attr("data-search-text", post.searchText);
    item.find(".pBlock--title a").attr({ href: post.path, title: post.title }).text(post.title);
    item.find(".pBlock--snippet p").text(post.description);
    item.find(".pBlock--footer a").text(cfg.site);
    timing(item, post);
    list.append(item);
  }
  return $.html();
}

function postPage(raw: string, toc: string, cfg: Settings, name: string, posts: Post[], i: number, counts: Map<string, number>) {
  const post = posts[i];
  const $ = page(raw, cfg, post.title, post.description);
  const classes = $("body").attr("class")!.split(/\s+/).filter(c => !c.startsWith("postid-"));
  $("body").attr("class", classes.join(" "));
  $(".pArticle--title").text(post.title);
  timing($(".pArticle--meta"), post);
  const content = $(".pArticle--content").empty();
  if (post.headings.length >= 2) {
    const details = $(toc);
    const list = details.find("ul").empty();
    for (const { id, title } of post.headings) {
      list.append($("<li>").append($("<a>").attr("href", "#" + id).text(title)));
    }
    content.append(details);
  }
  content.append(post.html);

  const tags = $(".pArticle--tags");
  const model = tags.find("a").first().remove().removeAttr("data-term-id");
  tags.empty();
  for (const label of post.tags) {
    const tag = model.clone().attr({ href: "/share/search/?s=" + encode(label), "data-title": label });
    const count = tag.find("sup").remove().text("[" + counts.get(label) + "]");
    tags.append(tag.text(label).append(count));
  }
  if (!post.tags.length) tags.remove();
  $(".pArticle--share .link").text(post.path);
  for (const [selector, neighbor] of [[".nav-previous", posts[i + 1]], [".nav-next", posts[i - 1]]] as const) {
    if (!neighbor) $(selector).remove();
    else {
      $(selector).find("a").attr("href", neighbor.path);
      $(selector).find(".post-title").text(neighbor.title);
    }
  }
  if (posts.length === 1) $(".post-navigation").remove();
  $(".author--name").text(name);
  $(".author--description").text(cfg.bio);
  return $.html();
}

// Keep the pre-migration UUIDv5 identities across domains and project prefixes.
function identity(path: string) {
  const namespace = Buffer.from("6ba7b8119dad11d180b400c04fd430c8", "hex");
  const id = createHash("sha1").update(namespace).update("fictional-a-cheng:" + path).digest().subarray(0, 16);
  id[6] = (id[6] & 0x0f) | 0x50;
  id[8] = (id[8] & 0x3f) | 0x80;
  return "urn:uuid:" + id.toString("hex").replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

function atom(cfg: Settings, name: string, posts: Post[]) {
  const href = (path: string) => escape(origin + url(path));
  const items = [
    '<?xml version="1.0" encoding="utf-8"?>\n',
    '<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="zh-CN">',
    "<title>" + escape(cfg.site) + "</title>",
    "<id>" + identity("/share/") + "</id>",
    "<author><name>" + escape(name) + "</name></author>",
    "<updated>" + (posts[0]?.date ?? "1970-01-01T00:00:00Z") + "</updated>",
    '<link href="' + href("/share/feed.xml") + '" rel="self" />',
    '<link href="' + href("/share/") + '" rel="alternate" />',
  ];
  for (const post of posts) {
    items.push(
      "<entry><title>" + escape(post.title) + "</title>",
      "<id>" + identity(post.path) + "</id>",
      "<updated>" + post.date + "</updated>",
      '<link href="' + href(post.path) + '" />',
      "<summary>" + escape(post.description) + "</summary></entry>",
    );
  }
  return items.join("") + "</feed>";
}

export function sharePages(name: string, posts = postsByDate(name)): Record<string, string> {
  const cfg = configuration(name);
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  const article = template("post");
  const toc = template("toc").trim();
  check(toc.includes("pArticle--toc"), "缺少 Puma 目录模板");
  const pages: Record<string, string> = {
    "/share/": indexPage(cfg, posts),
    "/share/search/": searchPage(cfg, posts),
  };
  posts.forEach((post, i) => {
    pages[post.path] = postPage(article, toc, cfg, name, posts, i, counts);
  });
  write(".generated/public/share/feed.xml", atom(cfg, name, posts));
  return pages;
}
