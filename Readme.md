# 🕴️ Wesley — A Precise, Tool-Aware AI Assistant

## Local-first CLI assistant built with Deno & Groq

## **Wesley** is a calm, methodical, terminal-based AI assistant inspired by James Wesley from _Daredevil_.

Wesley doesn’t guess.  
He verifies.  
He speaks only when he’s confident.

Designed for developers, researchers, and power users, Wesley operates quietly in your terminal—deciding when to act, when to investigate, and when to deliver a final, fact-backed answer.

---

## 🌐 Tech Stack

-   **Deno** – Secure, modern runtime for CLI applications
-   **TypeScript** – Strong typing and clean architecture
-   **Groq API** – Ultra-fast LLM inference
-   **DuckDuckGo (HTML scraping)** – Web search and verification
-   **deno_dom (WASM)** – HTML parsing and content extraction
-   **ANSI Escape Codes** – Colored terminal output (no external UI libraries)

---

## 🚀 Features

-   Calm, deliberate CLI-based AI assistant 🕴️
-   ReAct-style agent loop (LLM decides when tools are needed)
-   Automatic web search for fact verification
-   Page visiting with clean text extraction
-   Per-source summarization and final synthesis
-   Source-attributed, fact-based answers
-   News-anchor style delivery with quoted sources
-   Persistent conversation memory
-   Colored CLI output for better readability
-   Guards against hallucination and infinite tool loops

---

## 🧑‍💻 How to Run (Step-by-Step)

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/AayushBhusari/wesley-cli.git
cd wesley
```

---

### 2️⃣ Set Up Environment Variables

Create a `.env` file in the project root:

```bash
touch .env
```

Add your Groq API key:

```
GROQ_API_KEY=your_groq_api_key_here
```

---

### 3️⃣ Install Dependencies

Wesley uses **Deno import maps**, so no install step is required.

Dependencies are defined in `deno.json`.

---

### 4️⃣ Run the Agent

```bash
deno run dev
```

This runs:

```bash
deno run --watch --allow-net --allow-env cli.ts
```

You can now start asking questions directly in the terminal.

---

## 🧠 How Wesley Thinks

Wesley follows a disciplined flow:

1. He listens carefully to the user.
2. He determines whether the answer can be given from knowledge alone.
3. If verification is required, he investigates.
4. He cross-checks multiple sources.
5. He responds only when the information is sufficient.

No noise. No speculation.

---

## 🔁 Agent Control Flow

```
User Input
   ↓
Wesley (LLM)
 ├─ TOOL:web_search → Investigation → Evidence
 ├─ TOOL:web_search → Verification → Confirmation
 └─ Final Answer → Delivered calmly
```

The loop ends naturally when Wesley decides he has enough information.

---

## 🧾 Source Summary Format

Each investigated source is reduced to a factual summary:

```json
{
	"name": "www.cbsnews.com",
	"title": "Zohran Mamdani claims victory in NYC mayor's race",
	"link": "https://www.cbsnews.com/newyork/live-updates/nyc-election-results-2025/",
	"summary": "Zohran Mamdani has won the 2025 New York City mayoral race, defeating Curtis Sliwa and Andrew Cuomo."
}
```

Sources that add no meaningful information are marked as:

```
NO_RELEVANT_INFO
```

and are ignored during final synthesis.

---

## 🎨 Terminal Output Styling

-   Assistant responses → Green
-   Tool activity → Cyan
-   Warnings → Yellow
-   Errors → Red
-   Debug logs → Muted gray

All styling is done using native ANSI escape codes.

---

## 📌 Design Philosophy

-   Verification over verbosity
-   Calm over clever
-   Tools only when necessary
-   Facts over opinions
-   Control over chaos

Wesley behaves less like a chatbot and more like a trusted operator.

---

## 📃 License

This project is **open-source** and free to use.

Feel free to fork, modify, and build your own agents on top of it.

---

> _“I don’t speak unless I’m certain.”_
> — Wesley
