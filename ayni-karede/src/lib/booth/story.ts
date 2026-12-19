export const story = {
  owner: "Tuğra",
  salutation: "Sevgilim",
  names: "İkimiz",
  date: "",
  cover: "Dört fotoğraf çektim. Hepsinde sana yer bıraktım.",
  seconds: 3,
  monochrome: true,
  days: 30,
  locale: "tr-TR",
  zone: "Europe/Istanbul",
  poses: [
    ["Sağ kenara yarım kalp yap.", "Kalbin diğer yarısı sende."],
    ["Ortaya doğru dönüp gülümse.", "Şimdi bana doğru bak."],
    ["Komik bir yüz ifadesi seç.", "Bakalım beni taklit edebilecek misin?"],
    ["Ortaya doğru eğil.", "Biraz yaklaş, bu bizim yıldönümü fotoğrafımız."],
  ],
  letter:
    "En çok üçüncü kareyi merak ettim. Acaba aynı komik yüzü mü yaptık?\n\nBir sonraki şeridi yan yana çekelim. İyi ki varsın. Yıldönümümüz kutlu olsun.",
};
export type Side = "left" | "right";
export function sample(side: Side, index: number) {
  const left = side === "left";
  const label = (left ? "L" : "R") + (index + 1);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 300 300">
  <rect width="300" height="300" fill="${left ? "#dad6d0" : "#ebe8e3"}"/>
  <g transform="${left ? "" : "translate(300 0) scale(-1 1)"}" fill="#393633">
  <path d="M35 250h62v-13l26 18-26 18v-13H35Z"/>
  ${
    index === 0
      ? '<path d="M300 105C252 23 127 130 300 237Z"/>'
      : `<g transform="rotate(${index === 3 ? 22 : 0} 160 170)">
  <circle cx="160" cy="152" r="82"/><g fill="white"><circle cx="155" cy="138" r="10"/><circle cx="211" cy="138" r="10"/></g>
  <path d="M146 170Q180 225 213 170" fill="white"/>${index === 2 ? '<ellipse cx="180" cy="199" rx="14" ry="20" fill="#999"/>' : ""}</g>`
  }
  </g><text x="22" y="49" font-size="32" font-family="serif">${label}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
export function samplePhoto(side: Side, index: number) {
  return new Blob([decodeURIComponent(sample(side, index).split(",")[1])], {
    type: "image/svg+xml",
  });
}
