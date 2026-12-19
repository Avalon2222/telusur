// Copies the PDF.js worker next to the site's static files, so it is served from the
// same origin (the CSP allows workers from 'self' only).
import { copyFileSync, existsSync, mkdirSync } from "node:fs";

const from = "node_modules/pdfjs-dist/build/pdf.worker.min.mjs";
if (existsSync(from)) {
  mkdirSync("public", { recursive: true });
  copyFileSync(from, "public/pdf.worker.min.mjs");
}
