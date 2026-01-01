// config.ts
import "@std/dotenv/load";

export const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY");

if (!GROQ_API_KEY) {
  console.error("❌ GROQ_API_KEY not found in .env or environment");
  Deno.exit(1);
}

export const GROQ_MODEL = "llama-3.3-70b-versatile";
export const MEMORY_PATH = `${Deno.env.get("HOME")}/.ai-cli/history.json`;
