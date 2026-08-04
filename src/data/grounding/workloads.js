// Grounding fact sheet: Identifying AI workloads (AI-901 Domain 1).
// This is the tutor's source of truth for this topic — exam-accurate,
// 2026 naming only (Microsoft Foundry, Content Understanding, Foundry Tools).

export default `
# Identifying AI workloads (Domain 1, heavily tested)

The exam describes what a company wants to build and asks which type of AI
workload the scenario represents. Six workload types to recognize on sight,
plus the current Azure naming for each.

## Generative AI
Creates NEW content — text, images, code, audio — from a prompt. A chatbot
that drafts an email, answers questions in natural language, generates
marketing copy, or produces images from descriptions is generative AI.
Azure naming: models from the Microsoft Foundry model catalog, deployed and
consumed through Microsoft Foundry.
Signal words: "write", "draft", "generate", "create new", "answer questions
in natural language".

## Agentic AI
AI that AUTONOMOUSLY takes multi-step ACTIONS and uses tools to accomplish a
goal — for example an agent that books travel end to end, files support
tickets, or orchestrates other systems. The defining feature is acting, not
just responding: it plans steps, calls tools/services, and completes a task.
Distinguish from plain generative chat: an assistant that ANSWERS questions
is generative AI; one that TAKES ACTIONS toward a goal is agentic AI.
Azure naming: agents built and run in Microsoft Foundry.
Signal words: "autonomously", "multi-step", "books/files/orders/schedules on
the user's behalf", "uses tools".

## Text analysis (natural language processing)
Understands and analyzes EXISTING text. Capabilities:
- Sentiment analysis (positive/negative/neutral opinion).
- Key phrase extraction (main topics in a document).
- Entity recognition (people, places, organizations, dates mentioned).
- Language detection (which language the text is written in).
- Summarization (condense an existing document into a shorter version).
Azure naming: the language capabilities in Foundry Tools.
Signal words: "analyze reviews", "detect sentiment", "extract key phrases",
"identify entities", "summarize this document".

## Speech
Converts between spoken and written language:
- Speech to text (transcription): audio of speech → written words.
- Text to speech (synthesis): written text → natural-sounding audio.
- Speech translation: spoken words in one language → another language, in
  near real time.
Azure naming: the speech capabilities in Foundry Tools.
Signal words: "transcribe", "read aloud", "voice", "captions from audio",
"live spoken translation".

## Computer vision
Interprets images and video:
- Image classification: assign the whole image a category.
- Object detection: locate each object in the image with a bounding box.
- OCR (optical character recognition): read text that appears in an image —
  street signs, photographed pages, labels.
- Facial detection: find human faces in images.
Azure naming: the vision capabilities in Foundry Tools.
Signal words: "photo", "camera", "image", "identify objects", "read text in
a picture", "detect faces".

## Information extraction
Pulls STRUCTURED data out of unstructured documents — forms, invoices,
receipts, contracts. Input: a document (often scanned). Output: named fields
with values, ready for a database — vendor name, invoice date, total amount.
Azure naming: Content Understanding. That is the ONLY correct 2026 name for
this workload's service — never any older service name.
Signal words: "extract fields", "invoices/receipts/forms/contracts", "into a
database", "structured data from documents".

## Disambiguation traps the exam loves
- OCR on a photo (just reading the words in an image) → computer vision.
  Extracting invoice/receipt FIELDS into a database → information extraction
  with Content Understanding. Reading text vs producing structured fields.
- Summarizing an EXISTING document → text analysis. Writing a NEW article or
  email from a prompt → generative AI. Distill vs create.
- An assistant that ANSWERS questions (even grounded in company documents) →
  generative AI. An assistant that TAKES multi-step ACTIONS with tools to
  accomplish a goal (books, files, schedules) → agentic AI.
- Transcribing a call recording → speech (speech to text), NOT text analysis.
  Analyzing the sentiment of the finished transcript → text analysis.
- Live spoken translation of a speaker → speech (speech translation), not
  text analysis language detection. Language detection only identifies which
  language existing text is in.
- Image classification labels the WHOLE image; object detection LOCATES each
  object with a bounding box. "Where is each item" → object detection.
- Running automatically or in real time does not make a system agentic —
  agency means planning and executing multi-step, tool-using actions.
`
