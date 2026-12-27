import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { load } from 'cheerio';
import sharp from 'sharp';
import { MAX_ON_RUG } from './lib/layout';
import { isPhoneSet } from './lib/gallery';
import type { Photo } from './photo';
import { renderTemplates } from './components/overlays/Templates';

type Picture = { image: string; alt: string };
type Project = Picture & {
  slug: string;
  title: string;
  shortTitle: string;
  date: string;
  role: string;
  tags: string[];
  status: string;
  gallery: Picture[];
  summary: string;
  html: string;
};
type Work = { name: string; headline: string; intro: string; projects: Project[] };
export type Tape = Omit<Project, 'image' | 'alt' | 'gallery' | 'html'> & {
  color: string;
  boxed: boolean;
  paragraphs: string[];
  points: string[];
  gallery: (Photo & { alt: string })[];
};
export type RoomData = {
  base: string;
  me: { name: string; headline: string; about: string; photo: Photo; plans: { title: string; done: boolean }[] };
  tapes: Tape[];
};

const colors = [
  '#c8553d', '#7fc8c0', '#f2c14e', '#8e7cc3', '#3d5a80', '#e8a0bf',
  '#4f9d69', '#d4a373', '#6a8caf', '#7a4b2a', '#9aa66b', '#e07a3f',
];

function textBlocks(html: string) {
  const $ = load(html, null, false);
  const plain = (node: ReturnType<typeof $>): string => node.contents().toArray()
    .map(n => n.type === 'text' ? n.data.trim() : plain($(n)))
    .filter(Boolean).join(' ');
  const blocks = $('p, li:not(:has(p)), blockquote:not(:has(p))')
    .map((_, n) => plain($(n))).get().filter(Boolean);
  return { blocks, fallback: plain($.root()) };
}

/** Prepare the same responsive photo sizes as the original room, once per unique image. */
export async function prepareRoom(work: Work, portrait: string, base: string) {
  const output = '.generated/public/work/room-images';
  await mkdir(output, { recursive: true });
  const seen = new Map<string, Set<number>>();
  function queue(url: string, widths: number[]) {
    if (!url.startsWith(base + 'uploads/')) throw new Error('工作区图片不在媒体库 ' + url);
    const sizes = seen.get(url) ?? new Set<number>();
    widths.forEach(w => sizes.add(w));
    seen.set(url, sizes);
  }

  const photo = portrait?.startsWith(base + 'uploads/') ? portrait : work.projects[0].image;
  queue(photo, [240, 400]);
  for (const [order, project] of work.projects.entries()) {
    const gallery = [project, ...project.gallery];
    for (const [i, p] of gallery.entries()) {
      const sizes = [1920];
      if (order < 6 && i === 0) sizes.push(600, 1200);
      if (order < 4 && i < 2) sizes.push(320, 640);
      queue(p.image, sizes);
    }
  }

  const dimensions = new Map<string, { width: number; height: number }>();
  for (const url of seen.keys()) {
    const path = resolve(decodeURIComponent(url.slice(base.length)));
    if (!path.startsWith(resolve('uploads') + sep)) throw new Error('工作区图片路径无效 ' + url);
    const { autoOrient } = await sharp(path).metadata();
    dimensions.set(url, autoOrient);
  }
  for (const project of work.projects) {
    const gallery = [project, ...project.gallery];
    const phones = isPhoneSet(gallery.map(p => dimensions.get(p.image)!));
    for (const { image } of gallery) {
      queue(image, phones ? [320, 600] : gallery.length > 1 ? [160, 640, 1280] : [640, 1280]);
    }
  }

  const images = new Map<string, Photo>();
  for (const [url, sizes] of seen) {
    const source = await readFile(resolve(decodeURIComponent(url.slice(base.length))));
    const { width, height } = dimensions.get(url)!;
    const urls: Record<number, string> = {};
    for (const w of new Set([width, ...[...sizes].map(n => Math.min(n, width))])) {
      const data = await sharp(source, { failOn: 'none', pages: -1 }).rotate()
        .resize({ width: w, height: Math.max(1, Math.round(w * height / width)), withoutEnlargement: true }).webp().toBuffer();
      const file = createHash('sha256').update(data).digest('hex').slice(0, 20) + '.webp';
      await writeFile(output + '/' + file, data);
      urls[w] = base + 'work/room-images/' + file;
    }
    images.set(url, { width, height, urls });
  }

  const tapes = work.projects.map(({ html, image, alt, gallery, ...project }, order) => {
    const { blocks, fallback } = textBlocks(html);
    return {
      ...project,
      color: colors[order % colors.length],
      boxed: order >= MAX_ON_RUG,
      paragraphs: blocks.length ? blocks : [fallback || project.summary],
      points: [project.summary, ...blocks.slice(0, 1)],
      gallery: [{ image, alt }, ...gallery].map(g => ({ ...images.get(g.image)!, alt: g.alt })),
    };
  });
  const me = {
    name: work.name, headline: work.headline, about: work.intro, photo: images.get(photo)!,
    plans: tapes.slice(0, 6).map(t => ({ title: t.shortTitle, done: t.status === 'done' })),
  };
  const data = { base, me, tapes };
  await writeFile('.generated/room.json', JSON.stringify({ ...data, templates: renderTemplates(data) }));
}
