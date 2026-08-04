# AI-901 Voice Tutor

A browser-based voice tutor for studying toward the Microsoft AI-901 certification exam (Azure AI Fundamentals). You pick a topic, press start, and study out loud: the tutor speaks its lessons through text-to-speech, you answer quiz questions by voice or by clicking, and Claude adapts the session to what you get wrong.

## Key features

- **Live Claude tutor.** With an Anthropic API key, Claude teaches each topic from bundled reference notes, poses exam-style check questions after every chunk, judges your answers, re-teaches missed ideas from a different angle, and runs cumulative mini-reviews. Every tutor turn is a structured JSON response (speech, action, question, progress) validated locally before use.
- **Scripted fallback.** Without an API key the app still works: authored lessons and quiz decks for each topic run through the same voice pipeline, so you can study offline.
- **Two modes and two lengths.** Lesson mode (teach then check) and quiz mode (question decks that drain hard questions first), each as a quick session (~15 min) or a full class (~60 min). Full-class scripted lessons flow from taught chunks into the quiz deck and a redemption round for missed questions.
- **Voice in and out.** Text-to-speech via the browser's speech synthesis, with sentence-level segmentation and tuned pauses, or via Google Cloud TTS neural voices (Chirp3-HD, Studio, Neural2) when a key is provided. Speech recognition (Web Speech API) lets you answer by talking; a matcher maps utterances like "B", "the second one", or a paraphrase of the option text to the right answer.
- **Ask the tutor.** Mid-session you can interrupt with your own question, ask for a different explanation, or skip ahead. The tutor answers grounded in the reference notes, then re-poses the pending question.
- **Session history and weak spots.** Finished sessions are saved through a small Vite dev-server plugin (`/api/sessions`) to a local JSON file, plus a one-line summary appended to a drill log. A history page shows past sessions, per-topic accuracy, and the questions you miss most often.
- **Nine topics** covering both exam domains: responsible AI principles, ML vocabulary, workload identification, generative AI concepts, Foundry portal, agents, SDK, Foundry Tools, and a mixed review that samples the hardest questions across topics.

## Tech stack

- React 18 with a reducer-driven session state machine
- Vite 6 (dev server, build, and a custom plugin for session persistence)
- Vitest 3 (47 unit tests across the reducer, tutor engine, answer matcher, speech segmentation, quiz decks, history stats, and the session-log plugin)
- `@anthropic-ai/sdk` calling the Claude API directly from the browser (structured outputs, prompt caching, adaptive thinking)
- Web Speech API (`speechSynthesis` and `SpeechRecognition`) with optional Google Cloud Text-to-Speech

There is no backend. The only server-side code is the Vite plugin that writes session records to disk during local development.

## Setup

```bash
npm install
cp .env.example .env.local   # then add your keys (optional, see below)
npm run dev                  # http://localhost:5901
npm test                     # run the vitest suite
```

### Providing API keys safely

Both keys are optional. Without them the app runs scripted lessons with browser voices.

- **Anthropic API key** (for the live Claude tutor): put it in `.env.local` as `VITE_ANTHROPIC_API_KEY`, or paste it into the in-app "Add API key" panel, which stores it in your browser's localStorage.
- **Google Cloud TTS key** (for neural voices): `VITE_GOOGLE_TTS_KEY` in `.env.local`, or the in-app Voice panel.

`.env.local` is git-ignored. Never commit it, and never commit `dist/`: Vite embeds `VITE_`-prefixed variables into the client bundle at build time, so a build made with real keys present contains those keys in plain text. For the same reason, the API calls are browser-direct (the SDK's `dangerouslyAllowBrowser` option), which is only appropriate for a personal tool running on your own machine. Do not deploy this app publicly with a key configured.

Speech recognition needs Chrome, Edge, or Safari (Firefox does not ship the Web Speech API's recognition side). Session saving writes `sessions.json` in the project directory and appends to `~/drills/log.txt`; both paths are configurable in `vite-plugin-session-log.js`.

## Screenshot

![Home screen with topic picker and exam countdown](docs/screenshot.png)

*(screenshot placeholder: add `docs/screenshot.png`)*

## Design notes and what I learned

- **Keep the state machine out of React.** The whole session (speaking, awaiting answer, awaiting Claude, done) lives in a pure reducer, with side effects (speech, API calls) driven by effects keyed on IDs so StrictMode double-mounts and replays cannot double-fire a turn. Almost all of the interesting logic ended up unit-testable without a DOM.
- **Structured outputs beat prose parsing.** Each tutor turn is constrained to a JSON schema (speech text, action type, optional question object, progress, concept label). Numeric constraints are not supported in the schema, so the app validates those locally and treats a bad turn as a retryable error with its own error type, alongside auth, rate-limit, and offline errors.
- **Grounding prevents hallucinated exam facts.** The system prompt injects per-topic reference notes and instructs the tutor to teach only from them. That mattered in practice: the exam uses specific current product names, and an ungrounded model drifts into outdated terminology.
- **Browser TTS has sharp edges.** Chrome silently kills utterances longer than about 15 seconds, so text is sanitized (markdown and URLs stripped) and split into per-sentence utterances with explicit pause durations between them. Google TTS needed its own quirks handled, like Chirp voices rejecting the pitch parameter.
- **Voice answers need forgiving matching.** Mapping a transcript to a multiple-choice option goes through tiers: letters ("B"), ordinals ("the second one"), true/false words, then stopword-filtered keyword overlap against the option text, returning null rather than guessing when ambiguous so the UI can re-prompt.
- **File persistence should assume corruption.** The session-log plugin writes JSON atomically (temp file plus rename) and, if the file is ever unreadable, sets it aside under a timestamped name instead of silently discarding history.
