export const story = {
  owner: "Tuğra",
  salutation: "Sevgilim",
  names: "İkimiz",
  date: "",
  seconds: 3,
  monochrome: true,
  days: 30,
  locale: "tr-TR",
  zone: "Europe/Istanbul",
  letter:
    "Ayrı yerlerde çektiğimiz bu dört fotoğrafa bakınca aramızdaki mesafe küçücük geliyor.\n\nİyi ki varsın. Yıldönümümüz kutlu olsun.",
};
export type Side = "left" | "right";
export function samplePhoto(side: Side, index: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 900;
  const ctx = canvas.getContext("2d")!;
  const left = side === "left";
  const shade = left ? 155 + index * 19 : 220 - index * 16;
  ctx.fillStyle = "rgb(" + [shade, shade, shade].join(",") + ")";
  ctx.fillRect(0, 0, 900, 900);
  ctx.fillStyle = "#171717";
  ctx.font = "48px monospace";
  ctx.fillText((left ? "L" : "R") + (index + 1), 50, 90);
  ctx.font = "410px Georgia";
  ctx.textAlign = "center";
  ctx.fillText(["✳", "✦", "☾", "✿"][index], 450, 570);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(Error())), "image/jpeg"),
  );
}
