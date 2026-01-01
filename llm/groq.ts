import { GROQ_API_KEY, GROQ_MODEL } from "../config.ts";
import { Message } from "../core/memory.ts";

async function callGroq(messages: Message[]) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages,
      temperature: 0.3,
    }),
  });

  if (!res.ok) {
    throw new Error(`Groq API error: ${await res.text()}`);
  }

  const data = await res.json();
  return data.choices[0].message.content as string;
}

const getFinalResponse = async (finalPrompt: string) => {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      temperature: 0.1,
      messages: [{ role: "system", content: finalPrompt }],
    }),
  });

  if (!res.ok) {
    throw new Error(`Groq error: ${await res.text()}`);
  }

  const data = await res.json();
  return data.choices[0].message.content.trim();
};

export { callGroq, getFinalResponse };
