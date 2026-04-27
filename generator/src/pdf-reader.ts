import { readFileSync } from "fs";
import { basename } from "path";

export function pdfToBase64(pdfPath: string): string {
  const buffer = readFileSync(pdfPath);
  return buffer.toString("base64");
}

export function pdfBasename(pdfPath: string): string {
  return basename(pdfPath);
}
