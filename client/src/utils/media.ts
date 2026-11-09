/**
 * Real photos live in public/media/photos as <name>-800.jpg and <name>-1600.jpg
 * (made by scripts/optimize-media.sh from assets-src/photos).
 */
export const photo = (name: string, width: 800 | 1600 = 1600) => `/media/photos/${name}-${width}.jpg`;

/** src + srcSet + sizes for an <img>, so phones get the small file. */
export const photoSet = (name: string, sizes: string) => ({
  src: photo(name, 1600),
  srcSet: `${photo(name, 800)} 800w, ${photo(name, 1600)} 1600w`,
  sizes,
});
