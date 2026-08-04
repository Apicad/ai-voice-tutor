// Grounding fact sheet: Building and testing agents in Microsoft Foundry (AI-901 Domain 2).
// This is the tutor's source of truth for this topic — exam-accurate,
// 2026 naming only (Microsoft Foundry, Foundry Tools).

export default `
# AI agents in Microsoft Foundry (Domain 2, heavily tested)

An AI AGENT in Microsoft Foundry = MODEL + INSTRUCTIONS + TOOLS. The exam
tests (a) knowing which component does which job, (b) picking the right tool
for a scenario, and (c) knowing the no-code build-and-test flow in the
Foundry portal.

## The three components
- MODEL: a deployed generative model that provides the agent's reasoning and
  language ability. The agent references a model DEPLOYMENT in your project.
- INSTRUCTIONS: the agent's persistent, system-prompt-like definition of its
  role, behavior, and constraints ("You are a claims assistant for Contoso;
  answer formally; never give legal advice"). Written once by the builder and
  applied to EVERY conversation. This is where the agent's behavior definition
  lives — the most-asked component question on the exam.
- TOOLS: what lets the agent take actions and access knowledge beyond the
  model. Three kinds to know at fundamentals level:
  1. Grounding with your own files / search — gives the agent KNOWLEDGE beyond
     what the model was trained on (internal policy PDFs, product manuals).
     The agent searches this content when answering.
  2. Code interpreter — the agent writes and RUNS code in a sandbox to do
     CALCULATIONS and DATA ANALYSIS (math on an uploaded spreadsheet,
     generating charts).
  3. Custom actions / functions — call EXTERNAL APIs so the agent can act on
     other systems (create a support ticket, look up an order status).

## Agents vs plain chat
A chat model answers one prompt at a time and waits. An agent takes a GOAL,
autonomously PLANS the steps, and takes MULTI-STEP ACTIONS using tools —
possibly calling several tools over several steps — before reporting back.
Autonomy plus tool use is the defining difference. It is NOT a bigger model,
NOT faster responses, and the same model can power both experiences.

## Building and testing in the Foundry portal (no code)
You can build and test a complete agent in the Microsoft Foundry portal
without writing any code:
1. Give the agent a NAME.
2. Pick one of your DEPLOYED MODELS to power its reasoning.
3. Write the INSTRUCTIONS.
4. Attach TOOLS (grounding files, code interpreter, custom actions).
5. Chat with the agent in the TEST pane (playground) and iterate — see a bad
   answer, tweak instructions or tools, try again immediately.
Exam angle: "how does a non-developer prototype and test an agent?" → build it
in the Foundry portal and chat with it in the test/playground pane.

## Conversation state
Each conversation with an agent is a CONVERSATION (also called a THREAD) that
keeps the full message history, so the agent has CONTEXT ACROSS TURNS — it
still knows the order number from message one when it answers message six.
Threads hold context; instructions hold behavior. Threads do NOT define
behavior, and instructions do NOT store conversation history. No retraining
happens during a conversation.

## Multi-agent systems (fundamentals level)
Complex work can be split across SPECIALIZED agents, each expert at one task,
that HAND OFF work to each other. An ORCHESTRATING agent coordinates: it
receives the user request, routes each part to the right specialist, and
combines the results into one answer.

## Classic exam angles
- Which component holds the agent's behavior definition? → INSTRUCTIONS.
- What do you add so an agent can do math on uploaded data? → CODE INTERPRETER.
- What do grounding files give the agent? → knowledge beyond the model.
- How do you build/test without code? → the Foundry portal test/playground pane.
- What keeps context across turns? → the conversation/thread.
- What coordinates multiple specialized agents? → an orchestrating agent.

## Disambiguation traps the exam loves
- "Define the agent's role, tone, or constraints" → INSTRUCTIONS (not the
  model, not the thread).
- "Do calculations / analyze an uploaded file / make a chart" → CODE
  INTERPRETER (not grounding — grounding is knowledge, not execution).
- "Answer from company documents the model never saw" → GROUNDING FILES (not
  the code interpreter, not a higher temperature).
- "Call an external system's API / take action outside the chat" → CUSTOM
  ACTION / FUNCTION. A grounding file containing API documentation can
  DESCRIBE an API but cannot CALL it.
- "Remembers what the user said earlier in the conversation" → the THREAD's
  stored message history (not instructions, not retraining).
- "Make a behavior change stick for all future conversations and users" →
  edit the INSTRUCTIONS (a user message only influences its own conversation).
- Agent vs chat → autonomy and multi-step tool use toward a goal (same model
  can power both; it is not about model size or speed).
`
