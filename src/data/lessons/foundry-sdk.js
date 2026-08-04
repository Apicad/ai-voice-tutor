// Scripted fallback lesson: Reading Foundry SDK Python code.
// `script` fields are written for the EAR: plain spoken prose, no markdown,
// no URLs, no literal code blocks, 60–120 words (~30–60 seconds).

export default {
  topicId: 'foundry-sdk',
  chunks: [
    {
      id: 'fsdk-1',
      title: 'How the exam tests code',
      script: `Let's talk about reading code, because that's exactly what the exam does with the Foundry SDK. It will never ask you to write Python from scratch. Instead it shows a short snippet and asks what it does. Does it create a client? Send a chat message? Build an agent? Your job is recognition, not authorship. Since you shipped Python in your internship, this is honestly a gift. The typical snippet follows one skeleton: install the SDK packages with pip, create a project client pointed at your Foundry project, authenticate, then call a deployed model or run an agent. Learn that skeleton and every snippet on the exam becomes a fill-in-the-blank you have already solved.`,
      check: {
        type: 'tf',
        stem: 'True or false: the AI-901 exam asks you to write complete Python programs using the Foundry SDK.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'False — it shows short snippets and asks what they do; you read code, you never write it.',
      },
    },
    {
      id: 'fsdk-2',
      title: 'The project client and authentication',
      script: `Every SDK snippet starts the same way: create a project client. The client needs two things. First, the endpoint, which is the web address of your Foundry project, the front door your code knocks on. Second, credentials. Here's the exam's favorite detail: the recommended way to authenticate is Microsoft Entra ID using DefaultAzureCredential. It's keyless, meaning no secret string sits in your code waiting to leak. The alternative is an API key, which works but is less secure and easy to mishandle. So when a snippet shows DefaultAzureCredential, you say Entra ID, keyless, recommended. When it shows a key credential with a string, you say API key authentication. That distinction alone wins you questions.`,
      check: {
        type: 'mcq',
        stem: 'A snippet passes DefaultAzureCredential when creating the client. Which authentication is this?',
        options: ['An API key', 'Microsoft Entra ID, keyless', 'A database password'],
        correctIndex: 1,
        explanation: 'DefaultAzureCredential means keyless Microsoft Entra ID authentication, the recommended approach.',
      },
    },
    {
      id: 'fsdk-3',
      title: 'Deployment name, not model name',
      script: `Here's the trickiest naming trap in this whole domain. When you deploy a model in Foundry, you give the deployment its own name, and that deployment name is what your code references, not the underlying model name. Say your team deploys a GPT model and names the deployment support-chat. Every SDK call then passes support-chat as the model argument. The exam loves showing you a snippet with an unfamiliar name in the model parameter and asking what it is. The answer: it's the deployment name. Think of it like a DNS alias from your internship days: code points at the stable alias, and you can swap the underlying model behind it without touching code.`,
      check: {
        type: 'mcq',
        stem: 'Code passes model equals helpdesk-bot, but the team deployed GPT-4o. What is helpdesk-bot?',
        options: ['The deployment name', 'The underlying model name', 'The resource group'],
        correctIndex: 0,
        explanation: 'Code always references the deployment name, so helpdesk-bot is the name given to the deployment.',
      },
    },
    {
      id: 'fsdk-4',
      title: 'The messages array and roles',
      script: `Chat calls send a messages array, a list where every message has a role and content. Three roles matter. The system role carries persistent behavior, like you are a cheerful cooking assistant, and it steers every reply that follows. The user role carries the human's actual question. The assistant role carries the model's own earlier replies, which you include so the model remembers the conversation so far. The exam will hand you a string and ask which role it belongs in. Behavior and personality, system. A question from a person, user. A previous model answer, assistant. You validated message schemas like this in your internship, so read the string's job, and the role names itself.`,
      check: {
        type: 'mcq',
        stem: 'Where does the string, you are a formal banking assistant, belong?',
        options: ['The user role', 'The assistant role', 'The system role'],
        correctIndex: 2,
        explanation: 'Persistent behavior and personality always go in the system role.',
      },
    },
    {
      id: 'fsdk-5',
      title: 'Parameters and reading the reply',
      script: `Two parameters show up constantly. Temperature controls randomness. Low values near zero make output focused and repeatable, good for factual answers. High values near one make output more varied and creative, good for brainstorming. So if a snippet changes temperature from low to high, the answer is more varied, more creative responses. Max tokens simply caps how long the generated reply can be. Then there's reading the answer. The response object holds a list of choices, and your code reads the first choice, then its message, then the content. So when a snippet prints the first choice's message content, it's simply displaying the model's reply. That's it, parameters in, first choice out.`,
      check: {
        type: 'mcq',
        stem: 'A snippet raises temperature from 0.1 to 0.9. What changes?',
        options: [
          'Responses become longer',
          'Responses become more varied and creative',
          'Responses arrive faster',
        ],
        correctIndex: 1,
        explanation: 'Higher temperature means more randomness, so output gets more varied and creative.',
      },
    },
    {
      id: 'fsdk-6',
      title: 'The agent code shape',
      script: `Finally, agent code, which reads like a little story in five beats. One, create the agent, passing a model deployment, instructions, and any tools. Two, create a conversation thread to hold the chat. Three, add the user's message to the thread. Four, run the agent on that thread, which is when it reasons and uses tools. Five, read the messages back to get the agent's response. That's the whole shape, and you built this exact loop by hand in your internship before Foundry managed it for you. When the exam shows a snippet with create agent, create thread, add message, and run, don't sweat individual lines. Name the beat each line plays, and the question answers itself. You're ready.`,
      check: {
        type: 'mcq',
        stem: 'In agent code, what does creating a thread do?',
        options: [
          'Deploys the model',
          'Creates the conversation that holds the messages',
          'Installs the SDK packages',
        ],
        correctIndex: 1,
        explanation: 'The thread is the conversation container that stores messages so the agent has context.',
      },
    },
  ],
}
