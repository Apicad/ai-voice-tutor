// Scripted fallback lesson: Responsible AI principles.
// `script` fields are written for the EAR: plain spoken prose, no markdown,
// no URLs, 60–120 words (~30–60 seconds at normal speech rate).

export default {
  topicId: 'responsible-ai',
  chunks: [
    {
      id: 'rai-1',
      title: 'The big picture',
      script: `Let's start with the topic the exam leans on hardest: Microsoft's six responsible AI principles. Here they are: fairness, reliability and safety, privacy and security, inclusiveness, transparency, and accountability. The exam almost never asks you to just recite them. Instead it gives you a little story, like a company building a loan model, and asks which principle applies. You already have great instincts here from building agent pipelines: think of these as the guardrail requirements someone writes before shipping an LLM feature. Our whole job in this lesson is learning to match a story to the right principle, and to know which Azure feature backs each one up.`,
      check: {
        type: 'mcq',
        stem: 'How does the exam usually test the six principles?',
        options: [
          'By asking you to list all six in order',
          'By giving a scenario and asking which principle applies',
          'By asking which principles are optional',
        ],
        correctIndex: 1,
        explanation: 'It is scenario matching — a short story, and you pick the principle.',
      },
    },
    {
      id: 'rai-2',
      title: 'Fairness',
      script: `First principle: fairness. An AI system should treat similarly situated people the same way, with no group getting systematically worse outcomes. The classic exam story is a loan approval model that approves one demographic group more often than another with the same finances, usually because the training data carried old human bias. That's a fairness problem. In Azure, the supporting feature is the fairness assessment in the Responsible AI dashboard in Azure Machine Learning, which compares model predictions across groups. Here's the trap to watch: fairness is about equal outcomes across groups. It is not about accessibility for people with disabilities — that's a different principle we'll hit in a moment.`,
      check: {
        type: 'mcq',
        stem: 'A hiring model rejects more women than men with identical resumes. Which principle is violated?',
        options: ['Inclusiveness', 'Transparency', 'Fairness'],
        correctIndex: 2,
        explanation: 'Different outcomes for similarly situated groups is the definition of a fairness problem.',
      },
    },
    {
      id: 'rai-3',
      title: 'Reliability and safety',
      script: `Second: reliability and safety. The system should behave consistently and safely, even in unexpected conditions. Think self-driving cars, medical diagnosis, anything where a wrong answer hurts someone. The exam signals this principle with words like rigorous testing, consistent performance, or handling edge cases. On the Azure side, three supports to remember: evaluations in Microsoft Foundry, which test model output quality and safety before you deploy; Azure AI Content Safety, which filters harmful content in prompts and responses; and AI red teaming, where you deliberately attack your own system to find failures first. You did schema validation on agent outputs in your internship — same spirit: never trust the model blindly, verify before it reaches users.`,
      check: {
        type: 'mcq',
        stem: 'Which Azure service detects and filters harmful content in model inputs and outputs?',
        options: ['Azure AI Content Safety', 'Responsible AI dashboard', 'Microsoft Purview'],
        correctIndex: 0,
        explanation: 'Content Safety is the harm filter, and it maps to reliability and safety.',
      },
    },
    {
      id: 'rai-4',
      title: 'Privacy and security',
      script: `Third: privacy and security. AI systems consume a lot of data, and they must protect it — during training and after deployment. Exam stories here involve personal data in the training set, models that might leak private information, or controlling who can access the system. Azure supports this with role based access control to limit who can touch models and data, and encryption for data at rest and in transit. One fact worth keeping handy: when you deploy models through Microsoft Foundry, your prompts and outputs are not used to train the underlying foundation models. If a question stresses protecting data or preventing leaks, this is your principle.`,
      check: {
        type: 'tf',
        stem: 'True or false: prompts you send to models deployed in Microsoft Foundry are used to train the foundation models.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'They are not — that data protection is part of privacy and security.',
      },
    },
    {
      id: 'rai-5',
      title: 'Inclusiveness and transparency',
      script: `Two more. Inclusiveness means AI should empower everyone — including people with disabilities, different languages, different cultures. The exam signal is accessibility: adding captions, speech output, or image descriptions so everyone can use the product. Foundry speech and vision tools often power these features. Transparency means people understand how the system works and its limits: telling users they're talking to an AI, explaining why a decision was made, publishing limitations. In Azure, that's model cards in the Foundry model catalog and Microsoft's transparency notes. Keep these two separate from fairness: inclusiveness is about access for individuals, fairness is about equal outcomes across groups, and transparency is about understanding the system.`,
      check: {
        type: 'mcq',
        stem: 'An app adds spoken image descriptions for blind users. Which principle does this serve?',
        options: ['Fairness', 'Inclusiveness', 'Accountability'],
        correctIndex: 1,
        explanation: 'Access for people with disabilities is inclusiveness, not fairness.',
      },
    },
    {
      id: 'rai-6',
      title: 'Accountability and the traps',
      script: `Last principle: accountability. People, not the AI, are responsible for how the system behaves. The exam signal is human oversight: a person reviews loan denials before they're final, or an organization sets up a governance framework for its AI. Now the two traps that catch everyone. One: explain why the model decided something — that's transparency. A human must approve the decision — that's accountability. Two: works for users with disabilities is inclusiveness, while treats groups equally is fairness. If you can make those two distinctions cold, you'll win nearly every responsible AI question on this exam. Ready to test that with some quiz questions?`,
      check: {
        type: 'mcq',
        stem: 'A bank requires a human officer to approve every AI-recommended loan denial. Which principle?',
        options: ['Transparency', 'Reliability and safety', 'Accountability'],
        correctIndex: 2,
        explanation: 'Human oversight of consequential decisions is accountability.',
      },
    },
  ],
}
