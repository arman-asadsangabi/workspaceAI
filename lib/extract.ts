// File text extraction. Accepts the original bytes + filename; returns plain text.
// PDF, DOCX, PPTX supported. MVP: tolerate messy output, don't over-clean.

import mammoth from "mammoth";
import { parseOfficeAsync } from "officeparser";

export async function extractText(buffer: Buffer, fileName: string): Promise<string> {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pdf")) {
    // pdf-parse imports a test fixture on load in some packaging modes; isolate it.
    const { default: pdfParse } = await import("pdf-parse");
    const parsed = await pdfParse(buffer);
    return normalize(parsed.text);
  }
  if (lower.endsWith(".docx")) {
    const result = await mammoth.extractRawText({ buffer });
    return normalize(result.value);
  }
  if (lower.endsWith(".pptx")) {
    const text = await parseOfficeAsync(buffer);
    return normalize(text);
  }
  if (lower.endsWith(".txt") || lower.endsWith(".md")) {
    return normalize(buffer.toString("utf8"));
  }
  throw new Error(`Unsupported file type: ${fileName}`);
}

function normalize(text: string): string {
  return text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
