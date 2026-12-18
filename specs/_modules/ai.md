# Module: AI inside the app

Goes deeper into **Security**, **Data and privacy** and **Errors and edge cases** for features that call a model (Claude, GPT, Gemini). Base: B11 (OWASP Top 10 for LLM 2025 and for agentic applications 2026). No filter solves prompt injection; the protection comes from the design: the model only does what the current user could do.

## When to apply
- Any call to an AI model made by the app (chat, summary, classification, text generation).
- Tools (function calling) the model can trigger.
- RAG, embeddings, vector search.
- The model's answer shown on screen, saved in the database or used to decide something.

## Sections to paste into the spec

### What the AI reads
- Only what the user types, or also files, pages, emails, other people's documents? (Every outside source may carry a hidden instruction.)

### What the AI can do
- Does it only answer with text, or does it trigger tools? List each tool, what it changes and whether it asks for confirmation first.
- Rule of two: does the same run combine untrusted content, private data and an action to the outside? If yes, which of these three parts do we cut?

### Which data it sees
- Only the current user's? How does the search (RAG) filter by owner or tenant in the database, before searching?
- What goes to the AI provider? Is there personal or sensitive data? Is it in the privacy policy?

### Limits and cost
- How many calls per user per day? `max_tokens`? Maximum input size? Maximum agent steps? Timeout?
- What is the monthly spending cap set in the provider's console?

### Output
- In which format does it come back (text, Markdown without HTML, validated JSON)? Are images and links allowed? From which domains?

### Filled-in example (booking assistant in "Easy Booking")
> **Reads:** only the customer's message and the salon's free times, from the database (nothing from the web).
> **Does:** `suggestTimes` (read only) and `bookTime` (has an effect: shows "Book Friday, 14:30, with Ana?" and only runs after the click). It reads no outside content, so the rule of two is met.
> **Sees:** only the open salon's services and schedule; the tools run with the customer's session, without an admin key.
> **Limits:** 30 messages per day per customer, `max_tokens` 600, input up to 2,000 characters, up to 3 steps, 20 s timeout; a cap of US$ 20 per month in the provider's console.
> **Output:** Markdown without HTML and without images; links only to `easybooking.example`.

## Done when
- [ ] The provider key only on the server (a proxy route); the SDK only in a `server-only` file (B11).
- [ ] The AI route with a session, per-user rate limit, `max_tokens`, input limit, step limit and timeout.
- [ ] A spending cap configured at the provider (you confirm it) and a budget alert.
- [ ] Output rendered without HTML and without images or links outside the allowed list; never executed (`eval`, SQL, shell).
- [ ] Each tool validates its arguments, checks the current user's permission and, if it has an effect, asks for confirmation.
- [ ] RAG filtered by RLS before the search.
- [ ] System prompt without secrets, internal URLs or other users' data.
- [ ] Prompt logs with redaction and a retention period; Sentry without collecting AI inputs and outputs (B05).
- [ ] Security tests or evals in CI: a hidden instruction in uploaded content does not trigger an action; a request for the system prompt is refused; a tool with an argument outside what is allowed is blocked.

## Reviewer
`ai-reviewer` and `security-reviewer`. Personal data going to the provider: also `privacy-reviewer`.
