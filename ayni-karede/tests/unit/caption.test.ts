import { expect, test } from "vitest";
import { formatDate, readCaption } from "../../src/lib/booth/caption";
test("Şerit başlığı tarih uydurmaz ve takvim gününü korur", () => {
  const data = new FormData();
  expect(readCaption(data)).toEqual({ names: "", date: "" });
  data.set("date", "2024-02-29");
  data.set("names", "  Öykü & Işık   ");
  expect(readCaption(data).names).toBe("Öykü & Işık");
  expect(formatDate(readCaption(data).date)).toBe("29.02.2024");
  data.set("date", "2025-02-29");
  expect(() => readCaption(data)).toThrow();
  data.set("date", "");
  data.set("names", "x".repeat(61));
  expect(() => readCaption(data)).toThrow();
});
