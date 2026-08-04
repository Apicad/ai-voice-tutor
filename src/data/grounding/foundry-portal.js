// Grounding fact sheet: Microsoft Foundry portal and model deployment
// (AI-901 Domain 2). This is the tutor's source of truth for this topic —
// exam-accurate, 2026 naming only ("Microsoft Foundry", never older names).

export default `
# Microsoft Foundry portal and model deployment (Domain 2, heavily tested)

Microsoft Foundry is Microsoft's UNIFIED PLATFORM for building generative AI
applications — a web portal plus a model catalog, deployments, and a
playground. The exam uses the name "Microsoft Foundry" (2026 naming); older
study material may use other names, but the exam does not.

## The exam-tested flow (memorize the order)
1. Browse the MODEL CATALOG and pick a model.
2. DEPLOY the model (this creates the endpoint).
3. Test and iterate in the PLAYGROUND (no code).
4. CONSUME from your app via the endpoint.

## Model catalog
- Thousands of models from many providers: Microsoft, OpenAI, Meta, Mistral,
  and others, browsable in one place.
- Every model has a MODEL CARD documenting its capabilities, limitations, and
  intended uses — the thing to review BEFORE choosing/deploying a model.
- A catalog model is NOT callable: browsing or selecting it gives you no
  endpoint. You must deploy it first. ("Why deploy before use?" — because
  deployment is what creates a hosted, callable instance.)

## Deployments
- Deploying a model creates a hosted instance and gives you an ENDPOINT (the
  URL requests go to) and a KEY (authenticates requests).
- You choose a DEPLOYMENT NAME — this name is what your code calls, NOT the
  catalog's model name. The same model can be deployed multiple times under
  different names and configurations.
- To call a deployed model from code you need exactly THREE things:
  the endpoint, the key, and the deployment name.
- CONTENT FILTERS can be configured on a deployment to block harmful content
  in both prompts and completions (categories like hate, violence, sexual,
  self-harm).

## Playground
- The answer to "where do you test a model WITHOUT writing code" — chat
  interactively with a DEPLOYED model.
- Adjust parameters live: TEMPERATURE (randomness) and MAX TOKENS (response
  length cap).
- Iterate on the SYSTEM PROMPT / SYSTEM MESSAGE: the instructions that set
  the assistant's persistent behavior, tone, and constraints for the whole
  conversation. The USER message is the per-turn question.
- Typical loop: tweak system message → send test user messages → observe →
  adjust → repeat, then wire the winning configuration into your app.

## Projects and hubs (organization and governance)
- PROJECTS organize work: a team's deployed models, data, and agents live
  together in a project — the day-to-day workspace for building an app.
- HUBS / resource-level management sit above projects: centralized SECURITY
  and GOVERNANCE — access control, shared settings, compliance — applied
  across many projects at once. Builders work in projects; administrators
  govern at the hub/resource level.

## Grounding: "add your data"
- "Add your data" connects a deployed model to YOUR OWN documents so it
  answers from them — the exam's go-to feature for reducing HALLUCINATION
  and keeping answers consistent with company content.

## Disambiguation traps the exam loves
- Test/experiment WITHOUT writing code → the playground (not the catalog,
  not an SDK).
- Understand capabilities/limitations BEFORE deploying → the model card in
  the catalog (not evaluations, not the endpoint).
- Call a deployed model from code → endpoint + key + DEPLOYMENT name (code
  references the deployment name, not the catalog model name).
- "The code fails / the model can't be called" after only browsing the
  catalog → the model was never DEPLOYED; deployment creates the endpoint.
- Persistent behavior, tone, constraints → SYSTEM message. The per-turn
  question → USER message.
- Block harmful content on a deployment → CONTENT FILTERS (not the system
  prompt alone, and not temperature).
- Responses cut off mid-sentence → MAX TOKENS too low (not temperature).
- Answer from your own documents / reduce hallucination → ADD YOUR DATA.
- One team workspace holding models, data, and agents → a PROJECT.
- Central security/governance across many projects → HUB / resource-level
  management.
`
