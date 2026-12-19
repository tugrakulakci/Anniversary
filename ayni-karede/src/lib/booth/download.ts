import { formatDate } from "./caption";
import type { Strip } from "./session";
import { wordmark } from "./wordmark";

export async function printStrip(strip: Strip, signal: AbortSignal) {
  if (strip.phase !== "completed") throw Error("Şerit tamamlanmadı.");
  const canvas = document.createElement("canvas");
  canvas.width = 1920;
  canvas.height = 4020;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 1920, 4020);
  for (let i = 0; i < 4; i++) {
    for (const side of ["left", "right"] as const) {
      signal.throwIfAborted();
      const photo = strip[side][i];
      if (!photo) throw Error("Eksik kare.");
      const bitmap = await createImageBitmap(photo);
      try {
        ctx.drawImage(
          bitmap,
          side === "left" ? 60 : 960,
          60 + i * 920,
          900,
          900,
        );
      } finally {
        bitmap.close();
      }
    }
  }

  const { names, date } = strip.caption;
  const handwriting = 'italic 500 128px "Cormorant Garamond", Georgia, serif';
  const mono = '400 62px "IBM Plex Mono", monospace';
  await Promise.all([
    document.fonts.load(handwriting, names),
    document.fonts.load(mono, "0123456789."),
  ]);
  signal.throwIfAborted();
  ctx.fillStyle = "#111";
  ctx.font = handwriting;
  const maxWidth = 1440;
  const size = Math.min(
    128,
    Math.floor((128 * maxWidth) / ctx.measureText(names).width),
  );
  ctx.font = handwriting.replace("128px", Math.max(60, size) + "px");
  ctx.textBaseline = "middle";
  ctx.fillText(names, 62, date ? 3822 : 3860, maxWidth);
  if (date) {
    ctx.font = mono;
    ctx.fillText(formatDate(date), 66, 3930);
  }
  ctx.translate(1623, 3817);
  ctx.scale(1.3, 1.3);
  for (const d of wordmark) ctx.fill(new Path2D(d), "evenodd");
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(Error())), "image/png"),
  );
}
