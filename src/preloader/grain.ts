/**
 * Film grain baked once into a small tile. An SVG feTurbulence background is
 * re-rasterised by Chrome whenever its layer moves, which halved the frame rate; a
 * bitmap tile on its own compositor layer costs effectively nothing to animate.
 */
let cached: string | null = null;

export function grainTexture(size = 180): string {
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    const v = Math.random() * 255;
    image.data[i] = image.data[i + 1] = image.data[i + 2] = v;
    image.data[i + 3] = Math.random() < 0.5 ? 255 : 0;
  }
  ctx.putImageData(image, 0, 0);
  cached = `url(${canvas.toDataURL('image/png')})`;
  return cached;
}
