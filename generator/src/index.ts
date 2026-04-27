import { writeFileSync, mkdirSync, existsSync } from "fs";
import { resolve, join, dirname } from "path";
import { fileURLToPath } from "url";
import { pdfToBase64, pdfBasename } from "./pdf-reader.js";
import { generateQuestions } from "./claude-client.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

async function main() {
  const pdfPath = process.argv[2];

  if (!pdfPath) {
    console.error("Usage: npm run generate <path-to-pdf>");
    process.exit(1);
  }

  const absolutePdfPath = resolve(pdfPath);
  console.log(`Reading PDF: ${absolutePdfPath}`);

  const base64 = pdfToBase64(absolutePdfPath);
  const sourceFile = pdfBasename(absolutePdfPath);

  console.log(
    `PDF loaded (${Math.round(base64.length / 1024)} KB base64). Calling Claude...`
  );

  const questionsFile = await generateQuestions(base64, sourceFile);

  const outputDir = resolve(__dirname, "../../frontend/public");
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = join(outputDir, "questions.json");
  writeFileSync(outputPath, JSON.stringify(questionsFile, null, 2));

  console.log(`\nWrote ${questionsFile.questions.length} questions to:`);
  console.log(`  ${outputPath}`);
}

main().catch((err) => {
  console.error("Error:", err instanceof Error ? err.message : String(err));
  process.exit(1);
});
