import Anthropic from "@anthropic-ai/sdk";
import type { Question, QuestionsFile } from "./types.js";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are a Claude examinator for 'Claude Certified Architect – Foundations Certification Exam' and an expert quiz designer creating practice exam questions.
The PDF contains two key sections you must use:

1. DOMAIN SECTIONS — the subject-matter content organized across 5 domains. This is the sole source of facts, concepts, and knowledge for your questions.
2. SAMPLE QUESTIONS section — example questions that show the expected style, format, tone, and difficulty level. Use these as templates.

Your task: generate exactly 60 multiple-choice questions distributed evenly across the 5 domains (12 questions per domain).

Rules:
- Base every question strictly on the content of the Domain sections. Do NOT generate questions about exam meta-information (pass rates, exam format, number of questions, fees, eligibility, etc.).
- Mirror the style and phrasing of the Sample Questions section — use them as the model for how questions and answer options should be written.
- Each question has exactly 4 answer options labeled A, B, C, D.
- Exactly one option is correct. Distractors must be plausible and drawn from domain content, not obviously wrong.
- Difficulty must be high overall. Per domain: 15 hard questions.
- Hard questions should require applying or combining multiple concepts, not just recalling a definition. Use scenario-based phrasing ("A company needs to...", "An architect is designing...") where appropriate.
- Do not repeat very similar questions.
- Question IDs must be sequential integers from 1 to 60.

Output format: respond with ONLY a valid JSON object — no markdown code fences, no commentary, no explanation.
The JSON must exactly match this TypeScript type:

interface Output {
  questions: Array<{
    id: number;
    text: string;
    options: Array<{ id: "A" | "B" | "C" | "D"; text: string }>;
    correctId: "A" | "B" | "C" | "D";
  }>;
}`;

type StreamParams = Parameters<typeof client.messages.stream>[0];

async function callWithRetry(params: StreamParams, maxRetries = 5): Promise<Anthropic.Message> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const stream = client.messages.stream(params);

      process.stdout.write("Generating questions");
      for await (const event of stream) {
        if (
          event.type === "content_block_delta" &&
          event.delta.type === "text_delta"
        ) {
          process.stdout.write(".");
        }
      }
      process.stdout.write(" done\n");

      return await stream.finalMessage();
    } catch (err: unknown) {
      const status = (err as { status?: number }).status;
      if (status === 429 && attempt < maxRetries) {
        const waitSec = Math.pow(2, attempt + 1); // 2, 4, 8, 16, 32 s
        console.log(
          `\nRate limited. Retrying in ${waitSec}s (attempt ${attempt + 1}/${maxRetries})...`
        );
        await new Promise((r) => setTimeout(r, waitSec * 1000));
      } else {
        throw err;
      }
    }
  }
  throw new Error("Exceeded max retries");
}

export async function generateQuestions(
  pdfBase64: string,
  sourceFile: string
): Promise<QuestionsFile> {
  const params: StreamParams = {
    model: "claude-opus-4-6",
    max_tokens: 16000,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "document",
            source: {
              type: "base64",
              media_type: "application/pdf",
              data: pdfBase64,
            },
          },
          {
            type: "text",
            text: "Generate exactly 60 multiple-choice questions (12 per domain) using only the Domain sections for content and the Sample Questions section for style. Do not include any questions about exam logistics or meta-information. Return only the JSON object.",
          },
        ],
      },
    ],
  };

  const final = await callWithRetry(params);

  const textBlock = final.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude returned no text block");
  }

  // Strip markdown fences if Claude added them despite instructions
  let raw = textBlock.text.trim();
  if (raw.startsWith("```")) {
    raw = raw.replace(/^```[a-z]*\n?/, "").replace(/\n?```$/, "").trim();
  }

  let parsed: { questions: Question[] };
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(
      `Claude response was not valid JSON:\n${raw.slice(0, 500)}`
    );
  }

  if (!Array.isArray(parsed.questions) || parsed.questions.length !== 60) {
    throw new Error(
      `Expected 60 questions, got ${parsed.questions?.length ?? 0}`
    );
  }

  return {
    generatedAt: new Date().toISOString(),
    sourceFile,
    questions: parsed.questions,
  };
}
