"use client";

/**
 * Reads the text of a PDF in the browser with PDF.js. The file never leaves the
 * visitor's device; only the passages a question needs are sent to the AI later.
 */

export const MAX_PDF_BYTES = 15 * 1024 * 1024;
const MAX_PAGES = 150;

export async function readPdf(file: File, onProgress?: (done: number, total: number) => void): Promise<{ page: number; text: string }[]> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const data = new Uint8Array(await file.arrayBuffer());
  const task = pdfjs.getDocument({ data, disableFontFace: true });
  const pdf = await task.promise;
  const total = Math.min(pdf.numPages, MAX_PAGES);
  const pages: { page: number; text: string }[] = [];
  try {
    for (let number = 1; number <= total; number++) {
      const page = await pdf.getPage(number);
      const content = await page.getTextContent();
      let text = "";
      for (const item of content.items) {
        if (!("str" in item)) continue;
        text += item.str;
        text += item.hasEOL ? "\n" : item.str && !item.str.endsWith(" ") ? " " : "";
      }
      pages.push({ page: number, text });
      page.cleanup();
      onProgress?.(number, total);
    }
  } finally {
    await task.destroy();
  }
  return pages;
}
