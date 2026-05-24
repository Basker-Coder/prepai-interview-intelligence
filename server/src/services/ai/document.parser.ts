import fs from "fs";
import path from "path";
import { PDFParse } from "pdf-parse";

export const extractTextFromFile = async (
  filePath: string,
  mimeHint?: string
): Promise<string> => {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === ".pdf" || mimeHint?.includes("pdf")) {
    const buffer = fs.readFileSync(filePath);
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return result.text?.trim() ?? "";
    } finally {
      await parser.destroy();
    }
  }

  if (ext === ".txt") {
    return fs.readFileSync(filePath, "utf-8").trim();
  }

  return "";
};
