// Grounding fact sheet: Responsible AI principles (AI-901 Domain 1).
// This is the tutor's source of truth for this topic — exam-accurate,
// 2026 naming only (Microsoft Foundry, Content Understanding).

export default `
# Responsible AI principles (Domain 1, heavily tested)

Microsoft defines SIX responsible AI principles. The exam tests (a) matching a
scenario to the right principle and (b) knowing which Azure/Foundry feature
supports each principle.

## 1. Fairness
AI systems should treat all people equitably and avoid affecting similarly
situated groups differently. Classic exam scenarios: a loan-approval model that
disadvantages one demographic; a hiring model trained on biased historical data.
Azure support: fairness assessment in the Responsible AI dashboard in Azure
Machine Learning (measures how predictions differ across groups); evaluating
training data for bias and representativeness before training.

## 2. Reliability and safety
AI systems should perform reliably, safely, and consistently — under normal AND
unexpected conditions. Classic scenarios: an autonomous vehicle model; a
health-diagnosis model; rigorous testing before release; knowing the model's
error rate and behaving predictably when confidence is low.
Azure support: evaluations in Microsoft Foundry (test model outputs for quality
and safety before deployment); Azure AI Content Safety (detects and filters
harmful content in inputs and outputs); AI red teaming — deliberately attacking
the system to find failure modes before users do.

## 3. Privacy and security
AI systems should be secure, and respect data privacy — during training AND
after deployment. Classic scenarios: personal data used for training must be
protected; a model must not leak private information it was trained on.
Azure support: role-based access control (RBAC) limiting who can access models
and data; encryption of data at rest and in transit; when you use models
deployed in Microsoft Foundry, your prompts and outputs are not used to train
the underlying foundation models.

## 4. Inclusiveness
AI should empower everyone and engage all people, regardless of ability,
culture, gender, ethnicity, or other factors. Classic scenarios: adding
captions/speech output so users with hearing or vision impairments can use the
product; supporting many languages.
Azure support: Foundry Tools for speech (speech to text, text to speech) and
vision (image descriptions) commonly power accessibility features; designing
and testing with diverse user groups.

## 5. Transparency
People should UNDERSTAND how the AI system works, what it can and cannot do,
and how decisions are made. Classic scenarios: telling users they are
interacting with an AI; explaining why a model denied a loan; publishing a
model's limitations.
Azure support: model cards in the Microsoft Foundry model catalog (document
capabilities, limitations, intended uses); Microsoft transparency notes;
interpretability/feature-importance views in the Responsible AI dashboard;
citing sources when a generative answer is grounded in documents.

## 6. Accountability
PEOPLE — the ones who design, deploy, and operate AI — are accountable for how
it behaves. AI decisions that significantly affect people should have human
oversight. Classic scenarios: a human reviews the model's loan denials before
they are final; an organization defines a governance framework and review
process for its AI systems.
Azure support: governance processes built on Microsoft's Responsible AI
Standard; human-in-the-loop review steps; audit logging of AI system decisions.

## Disambiguation traps the exam loves
- "Explain WHY the model made this decision" → Transparency (not accountability).
- "A HUMAN must approve the model's decision" → Accountability (not transparency).
- "Works for users with disabilities" → Inclusiveness (not fairness).
- "Treats demographic groups the same" → Fairness (not inclusiveness).
- "Performs consistently in edge cases / rigorous testing" → Reliability and safety.
- "Training data is protected / not leaked" → Privacy and security.
- Content Safety filters harmful output → primarily Reliability and safety.
- Fairness is about outcomes across GROUPS; inclusiveness is about ACCESS for all.
`
