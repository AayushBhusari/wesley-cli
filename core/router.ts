import { getResults, visitSites } from "../tools/web_search.ts";
import { FINAL_PROMPT } from "../utils/prompt.ts";
import { getFinalResponse } from "../llm/groq.ts";

export async function routeTool(response: string) {
	// 1️⃣ Detect tool intent (Python-style)
	if (!response.includes("TOOL:web_search")) {
		return null;
	}

	// 2️⃣ Extract JSON payload
	const match = response.match(/TOOL:web_search\(\s*(\{.*\})\s*\)/s);
	if (!match) {
		throw new Error("Malformed web_search tool call");
	}

	// 3️⃣ Parse arguments
	let args;
	try {
		args = JSON.parse(match[1]);
	} catch {
		throw new Error("Invalid JSON in web_search tool call");
	}

	if (typeof args.query !== "string") {
		throw new Error("getResults requires a 'query' string");
	}

	// 4️⃣ Execute tool
	const searchResults = await getResults(args.query);
	const next = await visitSites(searchResults, response);
	const filtered = next.filter((x) => x.summary !== "NO_RELEVANT_INFO");
	//final eval by llm and then display it
	const finalPrompt = `
	${FINAL_PROMPT}

	USER QUESTION:
	${args.query}

	DATA SOURCES:
	${JSON.stringify(filtered, null, 2)}
`;

	//console.log("final prompt is ", finalPrompt);
	const finalResponse = await getFinalResponse(finalPrompt);

	return finalResponse;
}
