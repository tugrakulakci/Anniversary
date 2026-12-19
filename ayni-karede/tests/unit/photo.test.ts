import { test, expect } from "vitest";
import { squareCrop } from "../../src/lib/booth/photo";
test("yatay ve dikey", () => {
  expect(squareCrop(1920, 1080)).toEqual({ x: 420, y: 0, size: 1080 });
  expect(squareCrop(1080, 1920)).toEqual({ x: 0, y: 420, size: 1080 });
  expect(() => squareCrop(0, 1)).toThrow();
});
test("yakınlaştırma sınırları", () =>
  expect(squareCrop(600, 800, 2, 5, -3)).toEqual({ x: 300, y: 0, size: 300 }));
