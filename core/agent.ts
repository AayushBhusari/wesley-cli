import { callGroq } from "../llm/groq.ts";
import { Memory } from "./memory.ts";
import { routeTool } from "./router.ts";

export async function runAgent(memory: Memory, input: string) {
	// 1️⃣ Add user message
	memory.add("user", input);

	while (true) {
		// 2️⃣ Ask the LLM what to do next
		const response = await callGroq(memory.get());

		// 3️⃣ Check if LLM wants to call a tool
		if (response.includes("TOOL:web_search")) {
			// 🔧 Execute the tool
			const toolResult = await routeTool(response);

			if (!toolResult) {
				throw new Error("Tool requested but no result returned");
			}

			// 4️⃣ Feed tool result back to the LLM
			memory.add("assistant", response); // tool call
			memory.add("system", toolResult); // tool output

			// 🔁 Loop again — LLM will now reason with tool data
			continue;
		}

		// 5️⃣ Normal answer → done
		memory.add("assistant", response);
		return response;
	}
}
