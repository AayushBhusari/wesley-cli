import { Memory } from "./core/memory.ts";
import { runAgent } from "./core/agent.ts";
import { SYSTEM_PROMPT } from "./utils/prompt.ts";

console.log("🤖 AI CLI (Groq-powered)");
console.log("Type 'exit' to quit.\n");

const memory = new Memory(SYSTEM_PROMPT);

while (true) {
	const input = prompt("> ");

	if (!input || input.toLowerCase() === "exit") {
		console.log("👋 Bye!");
		break;
	}

	try {
		const reply = await runAgent(memory, input);
		console.log("\n" + reply + "\n");
		// deno-lint-ignore no-explicit-any
	} catch (err: any) {
		console.error("❌ Error:", err.message);
	}
}
