// Grounding fact sheet: Reading Foundry SDK Python code (AI-901 Domain 2).
// This is the tutor's source of truth for this topic — exam-accurate,
// 2026 naming only (Microsoft Foundry). The exam shows short Python snippets
// and asks what they DO — it never asks the learner to write code.

export default `
# Reading Foundry SDK Python code (Domain 2)

The exam shows a SHORT Python snippet and asks what it does: creates a
client? sends a chat? creates an agent? The skill is RECOGNITION, not
authorship.

## Anatomy of Foundry SDK chat code
1. INSTALL: SDK packages are installed with pip (the azure-ai-projects
   package, plus an identity package for authentication). A pip line only
   installs packages on the developer's machine — it touches nothing in Azure.
2. PROJECT CLIENT: code creates a project client (AIProjectClient) pointing
   at the Foundry project ENDPOINT — the project's URL. Creating the client
   alone sends no chat and deploys no model; it just connects to the project.
3. AUTHENTICATION, two options:
   - Microsoft Entra ID via DefaultAzureCredential — KEYLESS and RECOMMENDED.
     No secret string appears in code.
   - API key — a key credential constructed with a secret string. It works,
     but it is less secure because the secret can leak.
   Snippet cue: DefaultAzureCredential → Entra ID keyless; a long secret
   string in a key credential → API key auth.
4. CALLING THE MODEL: code gets a chat client and calls a deployed model BY
   ITS DEPLOYMENT NAME — NOT the underlying model name. If GPT-4o is deployed
   under the name "support-chat", code passes model="support-chat". When a
   snippet shows an unfamiliar name in the model parameter, it is the
   deployment name.
5. MESSAGES ARRAY: a list of messages, each with a ROLE and content:
   - "system" → persistent behavior/personality ("You are a helpful tutor").
   - "user" → the human's question.
   - "assistant" → the model's PRIOR replies, sent back so the model has
     conversation context in multi-turn chat.
6. PARAMETERS:
   - temperature: randomness. Low (near 0) → focused, repeatable, factual.
     High (near 1) → more varied and creative. Changing 0.1 → 0.9 makes
     output more varied/creative — NOT longer, NOT faster.
   - max_tokens: caps the LENGTH of the generated response (not the input
     size, not the number of turns).
7. READING THE REPLY: the response holds a list of choices; code reads the
   FIRST choice → its message → its content. Printing the first choice's
   message content = displaying the model's reply.

A typical chat snippet, annotated:

    project = AIProjectClient(endpoint, DefaultAzureCredential())  # client + keyless Entra ID auth
    chat = project.get_chat_completions_client()                   # chat client
    response = chat.complete(
        model="support-chat",             # DEPLOYMENT name, not model name
        messages=[
            {"role": "system", "content": "You are a support agent."},
            {"role": "user", "content": "Where is my order?"},
        ],
        temperature=0.2,                  # low = focused, repeatable
        max_tokens=200,                   # caps reply length
    )
    print(response.choices[0].message.content)  # the first choice's reply

## Anatomy of agent code (five beats)
1. CREATE the AGENT: pass a model deployment, instructions, and tools.
2. CREATE a CONVERSATION / THREAD to hold the messages.
3. ADD a message with role "user" to the thread.
4. RUN the agent on the thread — this is when it reasons and uses tools.
5. READ the thread's messages to get the agent's response.
A snippet doing create-agent → create-thread → add-message → run → read
messages is "building and running a Foundry agent for a conversation turn".

## Disambiguation traps the exam loves
- Unfamiliar name in the model parameter → it is the DEPLOYMENT NAME (code
  references deployments, never the underlying model name directly).
- DefaultAzureCredential → Microsoft Entra ID, keyless, recommended. A key
  credential with a secret string → API key auth, less secure.
- A "You are a ..." behavior string → role "system" (not user, not assistant).
- Prior model replies in the messages array → role "assistant" (included for
  conversation context, NOT behavior definition).
- Raising temperature → more varied/creative output (not longer — length is
  max_tokens; not faster).
- max_tokens → caps output length (not input size, not conversation turns).
- The reply lives in the response's FIRST CHOICE's message content (not in
  the request's messages array).
- Creating AIProjectClient alone → connects to the project; it does not send
  a chat, deploy a model, or create an agent.
- pip install lines → install SDK packages locally; they change nothing in
  the Foundry project.
`
