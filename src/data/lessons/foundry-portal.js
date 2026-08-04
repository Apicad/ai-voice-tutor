// Scripted fallback lesson: Microsoft Foundry portal and deployment.
// `script` fields are written for the EAR: plain spoken prose, no markdown,
// no URLs, 60–120 words (~30–60 seconds at normal speech rate).

export default {
  topicId: 'foundry-portal',
  chunks: [
    {
      id: 'fp-1',
      title: 'The Foundry flow',
      script: `Let's move from concepts to the place where you actually build: Microsoft Foundry. Foundry is Microsoft's unified platform for generative AI applications, and it centers on a web portal. Inside the portal you'll find a model catalog, deployments, and a playground. The exam loves one particular story, so memorize the flow: browse the catalog to pick a model, deploy it, test it in the playground, then call it from your app through an endpoint. Catalog, deploy, playground, consume. Think of it like your internship workflow: you chose a model, wired up credentials, poked at it manually, then automated it in code. Same rhythm, Microsoft names. Every screen in this lesson hangs off one of those four steps.`,
      check: {
        type: 'mcq',
        stem: "What is the exam's expected order of steps for building with Microsoft Foundry?",
        options: [
          'Playground, catalog, deploy, consume',
          'Catalog, deploy, playground, consume',
          'Deploy, catalog, consume, playground',
        ],
        correctIndex: 1,
        explanation: 'Browse the catalog first, deploy to get an endpoint, test in the playground, then consume from your app.',
      },
    },
    {
      id: 'fp-2',
      title: 'The model catalog',
      script: `Step one, the model catalog. It offers thousands of models from many providers: Microsoft's own models, OpenAI models, and open models from Meta, Mistral, and more. Every model in the catalog comes with a model card, which is the document describing what the model can do, what it can't, and what it's intended for. The exam tests model cards as the place you check capabilities and limitations before you commit to deploying. Here's the catch the exam loves: finding a model in the catalog doesn't mean you can call it. The catalog is a showroom. Nothing has an endpoint yet. To actually use a model in your app, you first have to deploy it, which is our next step.`,
      check: {
        type: 'mcq',
        stem: "Before deploying, where does a team read about a model's capabilities and limitations?",
        options: [
          'The model card in the catalog',
          'The deployment key',
          'The playground chat history',
        ],
        correctIndex: 0,
        explanation: 'Model cards document capabilities, limitations, and intended uses right in the catalog.',
      },
    },
    {
      id: 'fp-3',
      title: 'Deployments',
      script: `Deployment is where a model becomes usable. When you deploy a model from the catalog, Foundry creates a hosted instance and hands you two credentials: an endpoint, which is the URL your requests go to, and a key that authenticates them. You also choose a deployment name, and that name is what your code actually calls, not the catalog's model name. So the exam checklist for calling a deployed model from code is three items: endpoint, key, and deployment name. You've juggled exactly these in environment variables in your JavaScript and Python projects. One more deployment-level feature: content filters. You can configure them on a deployment to block harmful content in both prompts and completions, before anything reaches your users.`,
      check: {
        type: 'mcq',
        stem: 'Which three things does your code need to call a model deployed in Foundry?',
        options: [
          'Model card, project name, and hub name',
          'Endpoint, key, and deployment name',
          'Playground URL, temperature, and max tokens',
        ],
        correctIndex: 1,
        explanation: 'The endpoint is where requests go, the key authenticates them, and the deployment name says which deployment to use.',
      },
    },
    {
      id: 'fp-4',
      title: 'The playground',
      script: `Now the playground, the answer to one of the most common exam questions: where do you test a model without writing any code? After deploying, you open the playground and chat with your model. You can adjust parameters like temperature and max tokens with sliders and watch the behavior change immediately. Most importantly, the playground is where you iterate on the system message, the instructions that set the assistant's persistent behavior, tone, and constraints. Tweak the system message, send a few user messages, see if the personality holds, adjust, repeat. It's the same prompt-tweaking loop you ran while building agents, just with a visual interface. When a question says test, experiment, or try without code, the answer is the playground.`,
      check: {
        type: 'tf',
        stem: 'True or false: you must write code before you can test a deployed model in Microsoft Foundry.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'The playground lets you chat with a deployed model and tune parameters with no code at all.',
      },
    },
    {
      id: 'fp-5',
      title: 'Projects and hubs',
      script: `Let's talk organization, because the exam checks whether you know where things live. In Microsoft Foundry, your work happens inside a project. Models you've deployed, data you've added, and agents you've built all live together in a project, so a team's whole application stays in one workspace. Above projects sits resource-level management, often described as hubs, and that's where IT handles security and governance: who can access what, shared settings, and compliance rules applied across many projects at once. The split matters for questions: builders work in projects, administrators govern at the hub or resource level. If a scenario mentions a team organizing models, data, and agents for an app, the answer is a project.`,
      check: {
        type: 'mcq',
        stem: 'A team needs one workspace holding their deployed models, their data, and their agents. What is this in Foundry?',
        options: [
          'A hub',
          'A model card',
          'A project',
        ],
        correctIndex: 2,
        explanation: 'Projects are the workspace where a team’s models, data, and agents live; hubs handle security and governance above them.',
      },
    },
    {
      id: 'fp-6',
      title: 'Grounding and the classic questions',
      script: `One last feature, then the recap. Grounding, called add your data in the portal, connects a deployed model to your own documents so it answers from them, which cuts down hallucination dramatically. HR bots answering from the actual handbook, that kind of thing. Now, the four classic questions. What sets the assistant's persistent behavior? The system message; user prompts are just each turn's question. Where do you test without writing code? The playground. What does code need to call a deployed model? Endpoint, key, and deployment name. And why deploy at all? Because a catalog model has no endpoint until you deploy it. Nail those four and the Foundry questions on this exam are yours.`,
      check: {
        type: 'mcq',
        stem: 'A company wants its deployed model to answer from internal policy documents to reduce hallucination. Which Foundry feature does this?',
        options: [
          'Content filters',
          'Add your data',
          'Max tokens',
        ],
        correctIndex: 1,
        explanation: 'Add your data grounds the model in your own documents so answers come from real content.',
      },
    },
  ],
}
