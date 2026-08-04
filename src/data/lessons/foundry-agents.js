// Scripted fallback lesson: Building and testing agents in Microsoft Foundry.
// `script` fields are written for the EAR: plain spoken prose, no markdown,
// no URLs, 60–120 words (~30–60 seconds at normal speech rate).

export default {
  topicId: 'foundry-agents',
  chunks: [
    {
      id: 'fa-1',
      title: 'What an agent really is',
      script: `Welcome to Domain two's favorite topic: AI agents in Microsoft Foundry. Here's the formula the exam wants burned into your memory: an agent is a model, plus instructions, plus tools. The model provides the reasoning power. The instructions define the agent's role, behavior, and constraints. The tools let it take actions and reach knowledge beyond what the model knows. Sound familiar? In your internship you hand-rolled exactly this: a model call for reasoning, prompt scaffolding for behavior, and JSON schemas describing the tools. Foundry simply gives you that agent loop as a managed service, so you configure the pieces instead of coding them. Whenever a question asks what makes up an agent, recite the formula: model, instructions, tools.`,
      check: {
        type: 'mcq',
        stem: 'An agent in Microsoft Foundry is made of which three parts?',
        options: [
          'A model, instructions, and tools',
          'An endpoint, a key, and a region',
          'A dataset, labels, and a pipeline',
        ],
        correctIndex: 0,
        explanation: 'The agent formula is model for reasoning, instructions for behavior, tools for actions and knowledge.',
      },
    },
    {
      id: 'fa-2',
      title: 'Instructions: the behavior definition',
      script: `Let's zoom into instructions, because the exam loves this component. Instructions are the agent's persistent definition of who it is, how it behaves, and what it must never do. Think of them as a system prompt that sticks: written once when you build the agent, applied to every conversation afterward. For example, you are a claims assistant for Contoso Insurance, always answer formally, never give legal advice. The key word is persistent. A user message influences one exchange; instructions shape every exchange. So when a question asks which component holds the agent's behavior definition, or where you would set its role and constraints, the answer is instructions. Not the model, not the conversation, the instructions.`,
      check: {
        type: 'mcq',
        stem: "Which component holds an agent's persistent role and behavior definition?",
        options: ['The deployed model', 'The instructions', 'The conversation thread'],
        correctIndex: 1,
        explanation: 'Instructions are the persistent, system-prompt-like definition of role, behavior, and constraints.',
      },
    },
    {
      id: 'fa-3',
      title: 'Tools: hands and extra knowledge',
      script: `Now tools, the part that turns a chatbot into a doer. Foundry agents support three tool flavors you should recognize. First, grounding with your own files or search, which gives the agent knowledge beyond the model, like your company's policy documents. Second, the code interpreter, which lets the agent write and run code to do calculations and data analysis, perfect for math on an uploaded spreadsheet. Third, custom actions or functions, which call external APIs so the agent can actually change things in other systems. You wrote tool schemas by hand in your internship, so this mapping should feel natural. Exam tip: math on data means code interpreter, company knowledge means grounding, external systems mean custom actions.`,
      check: {
        type: 'mcq',
        stem: 'An agent must calculate totals from an uploaded sales file. Which tool does it need?',
        options: ['A grounding file', 'A custom action', 'The code interpreter'],
        correctIndex: 2,
        explanation: 'The code interpreter runs code, which is how an agent does calculations and data analysis.',
      },
    },
    {
      id: 'fa-4',
      title: 'Agents versus plain chat, and memory',
      script: `So how is an agent different from plain chat with the same model? Autonomy. A chat model answers one prompt at a time and waits. An agent takes a goal, plans the steps itself, and carries them out, calling tools along the way, possibly many times, before reporting back. That multi-step, tool-using loop is the defining difference. The other piece is memory. Each conversation with an agent lives in a thread, which keeps the full message history, so the agent has context across turns. Mention your order number early on, and the agent still knows it five messages later, because the thread carries the history. Threads hold context; instructions hold behavior. Keep those two jobs separate.`,
      check: {
        type: 'tf',
        stem: 'True or false: a conversation thread stores the message history so the agent keeps context across turns.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'True — the thread carries the history, which is how the agent remembers earlier turns.',
      },
    },
    {
      id: 'fa-5',
      title: 'Building and testing in the portal',
      script: `Here's some good news: you can build and test a complete agent in the Microsoft Foundry portal without writing a single line of code. The flow goes like this. Give the agent a name. Pick one of your deployed models to power its reasoning. Write the instructions. Attach whichever tools it needs, like grounding files or the code interpreter. Then open the test pane, sometimes called the playground, and just chat with it. See a bad answer, tweak the instructions, and try again immediately. That tight loop is the whole point. When the exam asks how a non-developer can prototype or try out an agent, the answer is the Foundry portal and its test pane.`,
      check: {
        type: 'mcq',
        stem: 'How can someone with no coding skills test a new agent?',
        options: [
          'Chat with it in the Foundry portal test pane',
          'Write a Python script with the SDK',
          'Submit it for certification review',
        ],
        correctIndex: 0,
        explanation: 'The portal test pane, or playground, lets anyone build and chat with an agent without code.',
      },
    },
    {
      id: 'fa-6',
      title: 'Multi-agent systems and the traps',
      script: `Last idea: multi-agent systems. Complex work can be split across specialized agents, each expert at one job, that hand off tasks to each other. An orchestrating agent sits on top, receives the user's request, decides which specialist handles each part, and combines the results. You literally built this pattern in your internship pipelines, so trust your instincts. Now the traps. Behavior definition lives in instructions. Math on uploaded data needs the code interpreter. Company documents the model never saw need grounding files. Calling an external system needs a custom action, and no, a grounding file describing the API cannot call it. Context across turns comes from the thread. Nail those distinctions and Domain two's agent questions are yours.`,
      check: {
        type: 'mcq',
        stem: 'In a multi-agent system, which agent receives the request and coordinates the specialists?',
        options: ['The code interpreter', 'The orchestrating agent', 'The grounding agent'],
        correctIndex: 1,
        explanation: 'An orchestrating agent routes work to specialized agents and combines their results.',
      },
    },
  ],
}
