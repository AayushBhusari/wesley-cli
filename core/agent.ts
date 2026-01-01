import { callGroq } from "../llm/groq.ts";
import { Memory } from "./memory.ts";
import { routeTool } from "./router.ts";

export async function runAgent(memory: Memory, input: string) {
  memory.add("user", input);

  while (true) {
    const response = await callGroq(memory.get());

    if (response.includes("TOOL:web_search")) {
      const toolResult = await routeTool(response, input);

      if (!toolResult) {
        throw new Error("Tool requested but no result returned");
      }

      memory.add("assistant", response); // tool call
      memory.add("system", toolResult); // tool output

      continue;
    }

    memory.add("assistant", response);
    return response;
  }
}
