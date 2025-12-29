import { callGroq } from "../llm/groq.ts";
import { Memory } from "./memory.ts";
import { routeTool } from "./router.ts";
import { TOOL_NEEDED_PROMPT } from "../utils/prompt.ts";

export async function runAgent(memory: Memory, input: string) {
	memory.add("user", input);
	console.log("cp1");

	// FIRST LLM CALL TO SEE IF TOOL IS NEEDED
	const message = [
		{
			role: "system" as const,
			content: TOOL_NEEDED_PROMPT + "User Query:\n" + input,
		},
	];
	const toolNeeded = await callGroq(message);
	console.log("cp2");
	console.log(toolNeeded);
	// IF TOOL IS NEEDED, CALL ROUTE TOOL
	if (toolNeeded == "TRUE") {
		console.log("cp3");
		const firstResponse = await callGroq(memory.get());
		console.log("firstResponse", firstResponse);
		// Check if tool is requested
		const toolResult = await routeTool(firstResponse);
		memory.add("assistant", toolResult);
		return toolResult;
	}
	// IF NO TOOL IS NEEDED, FINAL LLM CALL FOR ANSWER
	memory.add(
		"system",
		`Provide the final answer to the user's query, the user query is: ${input}`
	);
	console.log("cp4");
	const finalResponse = await callGroq(memory.get());
	memory.add("assistant", finalResponse);
	return finalResponse;
}
