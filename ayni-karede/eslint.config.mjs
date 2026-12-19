import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
const config = [
  ...next,
  ...ts,
  { ignores: [".next/**", "test-results/**", "playwright-report/**"] },
  // Blob URLs stay inside the browser.
  { rules: { "@next/next/no-img-element": "off" } },
];
export default config;
