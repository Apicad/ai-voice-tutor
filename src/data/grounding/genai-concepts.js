// Grounding fact sheet: Generative AI concepts (AI-901 Domain 1).
// This is the tutor's source of truth for this topic — exam-accurate,
// 2026 naming only (Microsoft Foundry, Content Understanding, Foundry Tools).

export default `
# Generative AI concepts (Domain 1, heavily tested)

The learner already knows this material deeply from hands-on LLM engineering.
The job here is mapping that experience onto MICROSOFT'S EXAM VOCABULARY —
the exam rewards recognizing its specific phrasings, not raw expertise.

## Large language models (LLMs)
A large language model is trained on massive amounts of text data (huge text
corpora) and generates language by repeatedly PREDICTING THE NEXT TOKEN based
on statistical patterns it learned during training. It does not look up
answers in a database of facts — which is exactly why it can hallucinate.
Exam phrasing to recognize: "a model trained on large volumes of text to
understand and generate natural language."

## Tokens
- Tokens are the units of text a model reads and generates — whole words or
  word-pieces. One word can split into several tokens; long or unusual words
  usually cost more tokens.
- The CONTEXT WINDOW is the maximum total amount of text (input plus output)
  a model can handle in one exchange — measured in TOKENS.
- PRICING/usage is measured in tokens too: you are billed for input tokens
  AND output tokens.
- The max tokens parameter caps response length; hitting the cap truncates
  the response mid-sentence.

## Prompts and completions
- A PROMPT is the input that instructs the model. The model's output is the
  COMPLETION (also called the response) — the model "completes" your text.
- SYSTEM PROMPT (system message): sets the assistant's PERSISTENT behavior,
  tone, personality, and constraints for the whole conversation.
- USER PROMPT: the per-turn message — the actual question or request each turn.
- PROMPT ENGINEERING: improving output quality by writing better input —
  clear instructions, examples of the desired output (few-shot examples), and
  relevant grounding data. It changes the PROMPT, not the model. Improving
  results "without retraining" → prompt engineering, not fine-tuning.

## Temperature
Controls the RANDOMNESS of token selection.
- LOW temperature → focused, consistent, near-deterministic, repeatable
  output. Use for factual tasks: extraction, summarization, support answers.
- HIGH temperature → varied, creative, surprising output. Use for creative
  tasks: brainstorming, slogans, stories.
Temperature does NOT control length (that is max tokens) and does NOT make
output more truthful — low temperature makes wrong answers consistently wrong.

## Hallucination
Fluent, confident output that is factually wrong or entirely fabricated —
e.g., citing sources, cases, or product specs that do not exist. Root cause:
the model predicts plausible next tokens; it does not consult verified facts.
Primary mitigation the exam wants: GROUND the model in your own trusted data
(retrieval over your documents — "add your data" in Microsoft Foundry) so
answers come from real content. Human review helps for consequential output.
Lowering temperature improves consistency but does NOT fix hallucination.

## Multimodal models
A multimodal model works with MORE THAN ONE TYPE of data — most commonly text
plus images: give it a photo and ask questions about it, or generate images
from text. Exam signal: "a photo plus a question about it." Do not confuse
with MULTILINGUAL (many human languages, still text-only).

## Disambiguation traps the exam loves
- Instructions that apply to EVERY turn, no matter what the user types →
  system prompt. The per-turn question → user prompt.
- Temperature controls RANDOMNESS, not length. Responses cut off mid-sentence
  → max tokens, not temperature.
- Lowering temperature makes output REPEATABLE, not CORRECT. Reducing
  hallucination → grounding in your own data.
- Tokens are not words: one word can be several tokens. Billing and context
  windows count TOKENS.
- The context window limits input AND output combined, in tokens.
- Fabricated-but-fluent output → hallucination (a truthfulness problem), not
  a content-safety/toxicity problem (that is content filtering).
- Improve output WITHOUT retraining → prompt engineering. Retraining the
  model on new data → fine-tuning.
- Photo + question in one model → multimodal, NOT multilingual.
`
