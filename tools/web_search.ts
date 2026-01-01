// deno-lint-ignore-file no-explicit-any
import { DOMParser } from "https://deno.land/x/deno_dom@v0.1.45/deno-dom-wasm.ts";
import { GROQ_API_KEY } from "../config.ts";

type SearchResult = {
	name: string;
	title: string;
	desc: string;
	link: string;
};

type stat = {
	name: string;
	title: string;
	summary: string;
	link: string;
	error?: string;
};

function unwrapDuckDuckGoUrl(link: string): string {
	try {
		const normalized = link.startsWith("//") ? "https:" + link : link;

		const url = new URL(normalized);

		// DuckDuckGo redirect pattern
		if (url.hostname.includes("duckduckgo.com") && url.pathname === "/l/") {
			const uddg = url.searchParams.get("uddg");
			if (uddg) {
				return decodeURIComponent(uddg);
			}
		}

		return normalized;
	} catch {
		return link;
	}
}

function getWebsiteName(url: string): string {
	try {
		const normalized = url.startsWith("//") ? "https:" + url : url;
		return new URL(normalized).hostname;
	} catch {
		return "unknown";
	}
}

/* -------------------- WEB SEARCH -------------------- */
async function getResults(query: string): Promise<SearchResult[]> {
	const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(
		query
	)}`;

	const res = await fetch(url, {
		headers: {
			"User-Agent":
				"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
			"Accept-Language": "en-US,en;q=0.9",
		},
	});

	if (!res.ok) {
		throw new Error(`DuckDuckGo request failed: ${res.status}`);
	}

	const html = await res.text();
	const doc = new DOMParser().parseFromString(html, "text/html");
	if (!doc) return [];

	const results: SearchResult[] = [];
	const nodes = doc.querySelectorAll("div.result");

	for (const node of nodes) {
		if (results.length >= 5) break;

		const div = node as any;

		const titleEl = div.querySelector("a.result__a");
		if (!titleEl) continue;

		const title = titleEl.textContent?.trim();
		const rawLink = titleEl.getAttribute("href") ?? "";
		const link = unwrapDuckDuckGoUrl(rawLink);

		const snippetEl = div.querySelector(".result__snippet");
		const desc =
			snippetEl?.textContent?.trim() ?? "No description available";

		if (title && link) {
			results.push({
				name: getWebsiteName(link),
				title,
				desc,
				link,
			});
		}
	}

	return results;
}

/* -------------------- PAGE VISIT -------------------- */

function normalizeUrl(url: string): string {
	if (url.startsWith("//")) return "https:" + url;
	if (url.startsWith("http://") || url.startsWith("https://")) return url;
	return "https://" + url;
}

function extractJsRedirect(html: string): string | null {
	const match = html.match(/location\.replace\(["'](.+?)["']\)/);
	if (match) return match[1];

	const meta = html.match(/http-equiv=['"]refresh['"].*URL=(.+?)["']/i);
	if (meta) return meta[1];

	return null;
}

async function visitLink(url: string, depth = 0): Promise<string> {
	if (depth > 2) return "";

	const finalUrl = normalizeUrl(url);

	try {
		const res = await fetch(finalUrl, {
			headers: {
				"User-Agent":
					"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
				"Accept-Language": "en-US,en;q=0.9",
				Accept: "text/html",
			},
			// 🔒 Important: do NOT force HTTP/2 options
		});

		const html = await res.text();

		// Handle JS/meta redirects
		const redirectUrl = extractJsRedirect(html);
		if (redirectUrl) {
			return visitLink(redirectUrl, depth + 1);
		}

		const doc = new DOMParser().parseFromString(html, "text/html");
		if (!doc) return "";

		doc.querySelectorAll(
			"script, style, nav, footer, header, aside, noscript"
		).forEach((el: any) => el.remove());

		const body = doc.querySelector("body") as any;
		const text = body?.textContent
			?.replace(/\s+/g, " ")
			.trim()
			.slice(0, 6000);

		return text ?? "";
	} catch (err: any) {
		// ✅ THIS IS EXPECTED FOR SOME SITES
		console.warn("⚠️ Visit failed:", finalUrl);
		console.warn(String(err).slice(0, 200));
		return err.message as string;
	}
}

/* -------------------- LLM CALL (STUB) -------------------- */

async function askLLM(question: string, pageContent: string): Promise<string> {
	const systemPrompt = `
You are an information extraction assistant.

Your role is to analyze a SINGLE webpage in isolation.

--------------------------------------------------
TASK
--------------------------------------------------

- Read the webpage content carefully.
- Extract ONLY information that is directly relevant to the user's question.
- Produce a concise factual summary based ONLY on this page.

--------------------------------------------------
RULES
--------------------------------------------------

- Do NOT speculate or infer beyond the text.
- Do NOT add general knowledge.
- Do NOT assume other pages exist.
- If the page contains no relevant information, return: "NO_RELEVANT_INFO"
- Be concise, factual, and neutral.
- Use plain text only (no markdown).

--------------------------------------------------
OUTPUT
--------------------------------------------------

Return ONLY the summary text, nothing else.
`;

	const userPrompt = `
USER QUESTION:
${question}

WEBPAGE CONTENT:
${pageContent}
`;

	const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${GROQ_API_KEY}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			model: "llama-3.3-70b-versatile",
			temperature: 0.1,
			messages: [
				{ role: "system", content: systemPrompt },
				{ role: "user", content: userPrompt },
			],
		}),
	});

	if (!res.ok) {
		throw new Error(`Groq error: ${await res.text()}`);
	}

	const data = await res.json();
	return data.choices[0].message.content.trim();
}

/* -------------------- VISIT MULTIPLE SITES -------------------- */

async function visitSites(
	results: SearchResult[],
	question: string
): Promise<stat[]> {
	const selected = results.slice(0, 5); // For now, visit only the top result
	// deno-lint-ignore prefer-const
	let stats: stat[] = [];

	for (const result of selected) {
		const stat: stat = { name: "", title: "", link: "", summary: "" };
		stat["name"] = result.name;
		stat["title"] = result.title;
		stat["link"] = result.link;

		const content = await visitLink(result.link);
		if (!content) {
			stat["error"] = content;
			stats.push(stat);
			continue;
		}

		// Send content + current summary to LLM
		const updated = await askLLM(question, content);
		stat["summary"] = updated;
		stats.push(stat);
	}
	console.log(stats);

	return stats;
}

/* -------------------- EXPORTS -------------------- */

export { getResults, type SearchResult, visitLink, visitSites };
