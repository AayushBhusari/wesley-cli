import { getResults, visitSites } from "../tools/web_search.ts";
import { FINAL_PROMPT } from "../utils/prompt.ts";
import { getFinalResponse } from "../llm/groq.ts";
import { ui } from "../utils/ui.ts";

export async function routeTool(response: string, input: string) {
  if (!response.includes("TOOL:web_search")) {
    return null;
  }

  // Extract JSON payload
  const match = response.match(/TOOL:web_search\(\s*(\{.*\})\s*\)/s);
  if (!match) {
    throw new Error("Malformed web_search tool call");
  }

  // Parse arguments
  let args;
  try {
    args = JSON.parse(match[1]);
  } catch {
    throw new Error("Invalid JSON in web_search tool call");
  }

  if (typeof args.query !== "string") {
    throw new Error("getResults requires a 'query' string");
  }

  // Execute tool
  const searchResults = await getResults(args.query);
  const next = await visitSites(searchResults, response);
  const filtered = next.filter((x) => x.summary !== "NO_RELEVANT_INFO");
  console.log(ui.muted(JSON.stringify(filtered, null, 2)));
  //final eval by llm and then display it
  const finalPrompt = `
	${FINAL_PROMPT}

	USER QUESTION:
	${input}

	DATA SOURCES:
	${JSON.stringify(filtered, null, 2)}
`;
  console.log(ui.muted(finalPrompt));
  const finalResponse = await getFinalResponse(finalPrompt);

  return finalResponse;
}
