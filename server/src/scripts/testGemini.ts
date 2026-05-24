import dotenv from "dotenv";
dotenv.config();

async function main() {
  const { GeminiService } = await import("../services/ai/gemini.service");

  if (!GeminiService.configured()) {
    console.error("GEMINI_API_KEY missing in .env");
    process.exit(1);
  }

  const result = await GeminiService.testConnection();
  console.log("Gemini OK:", result);

  const questions = await GeminiService.generateInterviewQuestions({
    jobRole: "Full Stack Developer",
    difficulty: "Medium",
    count: 3,
  });
  console.log("Sample questions:", questions);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
