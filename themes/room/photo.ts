export type Photo = { width: number; height: number; urls: Partial<Record<number, string>> };
export function imageProps(photo: Photo, widths: number | number[]) {
  const { width, height, urls } = photo;
  if (typeof widths === 'number') {
    const w = Math.min(width, widths);
    return { src: urls[w], width: w, height: Math.round(w * height / width) };
  }
  const sizes = [...new Set(widths.map(w => Math.min(w, width)))];
  const srcSet = sizes.map(w => urls[w] + ' ' + w + 'w').join(', ');
  return { src: urls[width], srcSet, width, height };
}
export const fullImage = (photo: Photo) => photo.urls[Math.min(photo.width, 1920)];
