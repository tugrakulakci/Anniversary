import { story } from "./story";
import type { Strip } from "./session";
export async function download(strip: Strip) {
  const canvas = document.createElement("canvas");
  canvas.width = 1920;
  canvas.height = 4020;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 1920, 4020);
  for (let i = 0; i < 4; i++)
    for (const side of ["left", "right"] as const) {
      const bitmap = await createImageBitmap(strip[side][i]!);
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
  ctx.fillStyle = "#111";
  ctx.textAlign = "center";
  ctx.font = "bold 88px Arial";
  ctx.fillText(
    [story.names, story.date].filter(Boolean).join(" · "),
    960,
    3900,
    1800,
  );
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(Error())), "image/png"),
  );
  const a = document.createElement("a");
  a.download = "ayni-karede.png";
  a.href = URL.createObjectURL(blob);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
