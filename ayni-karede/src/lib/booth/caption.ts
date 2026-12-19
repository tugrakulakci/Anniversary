export type Caption = { names: string; date: string };

export function readCaption(data: FormData): Caption {
  const names = data.get("names") ?? "";
  const date = data.get("date") ?? "";
  if (
    typeof names !== "string" ||
    names.length > 60 ||
    typeof date !== "string"
  )
    throw Error("Geçersiz yazı");
  if (date) {
    const day = new Date(date + "T00:00:00Z");
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(day.getTime()) ||
      day.toISOString().slice(0, 10) !== date
    )
      throw Error("Geçersiz tarih");
  }
  return { names: names.trim(), date };
}
export function formatDate(day: string) {
  return day.split("-").reverse().join(".");
}
