export function squareCrop(w: number, h: number, zoom = 1, x = 0, y = 0) {
  if (!(w > 0 && h > 0 && zoom >= 1)) throw Error("Görüntü hazır değil");
  const size = Math.min(w, h) / zoom;
  const offset = (axis: number, p: number) =>
    ((axis - size) * (1 + Math.max(-1, Math.min(1, p)))) / 2;
  return { x: offset(w, x), y: offset(h, y), size };
}
export function render(
  source: HTMLVideoElement | ImageBitmap,
  mono: boolean,
  zoom = 1,
  x = 0,
  y = 0,
) {
  const camera = source instanceof HTMLVideoElement;
  const crop = squareCrop(
    camera ? source.videoWidth : source.width,
    camera ? source.videoHeight : source.height,
    zoom,
    x,
    y,
  );
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 900;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 900, 900);
  if (camera) {
    ctx.translate(900, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(source, crop.x, crop.y, crop.size, crop.size, 0, 0, 900, 900);
  if (mono) {
    const pixels = ctx.getImageData(0, 0, 900, 900),
      d = pixels.data;
    for (let i = 0; i < d.length; i += 4)
      d[i] =
        d[i + 1] =
        d[i + 2] =
          0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    ctx.putImageData(pixels, 0, 0);
  }
  return canvas;
}
export function jpeg(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(Error())),
      "image/jpeg",
      0.9,
    ),
  );
}
