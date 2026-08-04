// Scripted fallback lesson: Generative AI concepts.
// `script` fields are written for the EAR: plain spoken prose, no markdown,
// no URLs, 60–120 words (~30–60 seconds at normal speech rate).

export default {
  topicId: 'genai-concepts',
  chunks: [
    {
      id: 'gen-1',
      title: 'You already know this',
      script: `Here's some good news: this topic is one you already live in. You spent six months building LLM automations and multi-agent pipelines, so today is not about learning generative AI. It's about mapping what you already know onto Microsoft's exam vocabulary, because the exam cares about specific phrasings. When it says a large language model, it means a model trained on massive amounts of text that generates language by predicting the next token, over and over. That's it. Every fancy behavior you've seen, tool calls, reasoning, chat, rides on that one loop. Our job in this lesson is to attach Microsoft's official words to the instincts you already have, so the questions read as easy.`,
      check: {
        type: 'mcq',
        stem: "According to the exam's definition, what does a large language model do at its core?",
        options: [
          'Stores facts in a database and retrieves them on demand',
          'Predicts the next token based on patterns learned from massive text data',
          'Follows hand-written grammar rules to assemble sentences',
        ],
        correctIndex: 1,
        explanation: 'An LLM is trained on huge text corpora and generates by predicting the next token repeatedly — no fact database involved.',
      },
    },
    {
      id: 'gen-2',
      title: 'Tokens',
      script: `Let's talk tokens, because the exam loves them. A token is the unit of text a model actually reads and writes. Sometimes a token is a whole word, and sometimes it's a piece of a word, so a long or unusual word may cost several tokens. Two things are measured in tokens, and both get tested. First, the context window, which is the total amount of input and output the model can handle in one exchange. Second, pricing, because you're billed for input tokens and output tokens. You've watched token counts climb in real API bills, so this will feel familiar. If a question mentions text limits or usage costs, think tokens, not words or characters.`,
      check: {
        type: 'tf',
        stem: 'True or false: one word in a prompt always equals exactly one token.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'Words can split into multiple tokens, which is why limits and bills count tokens, not words.',
      },
    },
    {
      id: 'gen-3',
      title: 'System prompts and user prompts',
      script: `Now prompts. A prompt is simply the input you send to instruct the model, and the exam splits it into two kinds. The system prompt, also called the system message, sets persistent behavior for the whole conversation: the assistant's personality, tone, and rules. The user prompt is the per-turn message, the actual question or request. You wired system prompts into every agent you built, so here's the exam angle: if instructions must apply no matter what the user types, that's the system prompt. Prompt engineering is Microsoft's term for improving results by writing better input: clear instructions, examples of the output you want, and relevant grounding data. Crucially, it changes the prompt, not the model itself.`,
      check: {
        type: 'mcq',
        stem: 'A chatbot must stay polite and refuse to give legal advice in every single conversation. Where do those instructions belong?',
        options: [
          'In the system prompt',
          'In each user prompt',
          'In the temperature setting',
        ],
        correctIndex: 0,
        explanation: 'Persistent behavior and constraints that apply to every turn live in the system prompt.',
      },
    },
    {
      id: 'gen-4',
      title: 'Temperature',
      script: `Temperature is the dial the exam tests most. It controls how random the model's token choices are. Turn it low and the output becomes focused, consistent, and close to deterministic, so the same prompt gives you nearly the same answer every time. Turn it high and the output becomes varied and creative, with more surprising word choices. The exam pattern is simple: factual tasks like extraction, summarization, or customer support want low temperature. Creative tasks like brainstorming slogans or writing stories want higher temperature. One warning, because it's a favorite trap: temperature controls randomness, not truthfulness and not length. Lowering it makes answers repeatable, but a confidently wrong model stays wrong, just consistently wrong.`,
      check: {
        type: 'mcq',
        stem: 'A team wants the model to return nearly identical output every time it processes the same invoice. What should they do?',
        options: [
          'Raise the temperature',
          'Increase max tokens',
          'Lower the temperature',
        ],
        correctIndex: 2,
        explanation: 'Low temperature makes token selection focused and near-deterministic, so repeated runs match.',
      },
    },
    {
      id: 'gen-5',
      title: 'Completions and hallucination',
      script: `Two more vocabulary items. The model's output is called a completion, or simply a response, because the model is completing the text you started. And then there's the big one: hallucination. That's when a model produces fluent, confident text that is factually wrong or entirely made up, like citing a source that doesn't exist. It happens because the model is predicting plausible next tokens, not consulting a database of facts. You saw this in your internship, which is exactly why you validated agent outputs against schemas. The exam's favorite mitigation is grounding: giving the model your own trusted data to answer from, so responses come from real documents instead of pure prediction. Grounding is the answer they want.`,
      check: {
        type: 'mcq',
        stem: 'A model confidently cites a research paper that was never published. What is this behavior called?',
        options: [
          'Overfitting',
          'Grounding',
          'Hallucination',
        ],
        correctIndex: 2,
        explanation: 'Fluent but fabricated output is hallucination, and grounding in your own data is the main fix.',
      },
    },
    {
      id: 'gen-6',
      title: 'Multimodal models and the traps',
      script: `Last piece: multimodal models. A multimodal model works with more than one type of data, most commonly text plus images, so you can hand it a photo and ask questions about it. Don't confuse that with multilingual, which is just many languages in text form. Now let's lock in the traps. Randomness and creativity, that's temperature. Response length limits, that's max tokens. Text units for billing and context windows, tokens. Persistent instructions, system prompt. Per-turn request, user prompt. Fluent but fabricated output, hallucination, and the fix the exam wants is grounding the model in your own data. If you can recite those pairings, this domain is basically free points for you. Let's prove it with a check.`,
      check: {
        type: 'mcq',
        stem: 'An app lets users upload a photo of a product and ask questions about it in chat. What kind of model does this require?',
        options: [
          'A multilingual model',
          'A multimodal model',
          'A low-temperature model',
        ],
        correctIndex: 1,
        explanation: 'Handling images plus text in one model is multimodal — multilingual just means many languages in text.',
      },
    },
  ],
}
