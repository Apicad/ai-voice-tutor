// Grounding fact sheet: Foundry Tools for vision, speech, language, and
// Content Understanding (AI-901 Domain 2 — the biggest service-matching area).
// This is the tutor's source of truth for this topic — exam-accurate,
// 2026 naming only (Microsoft Foundry, Foundry Tools, Content Understanding).

export default `
# Foundry Tools: vision, speech, language, Content Understanding (Domain 2, heavily tested)

Foundry Tools are Microsoft Foundry's PREBUILT AI services: you call them
through APIs and get results immediately — no data collection, no model
training. The exam's favorite question form here is pure matching: a short
business scenario, and you pick the ONE tool or capability that fits. Four
families to master: vision, speech, language, and Content Understanding.

## Vision
Prebuilt image analysis capabilities:
- **Tags**: labels for objects and concepts found in an image ("dog",
  "outdoor", "vehicle").
- **Captions / descriptions**: a natural-language sentence describing the
  whole scene. Classic scenario: describing images for accessibility, often
  paired with text to speech to read the description aloud.
- **Object detection**: finds EACH object AND its location as a bounding box
  (coordinates). Classification says WHAT is in an image; detection also says
  WHERE, and handles multiple objects per image.
- **OCR (optical character recognition)**: reads printed or handwritten text
  in images — scanned pages, photos of signs, receipts. Output is the raw
  text (plus locations), NOT structured fields.
- **Face detection**: finds human faces and returns bounding boxes and
  attributes.

Custom vision — for when prebuilt models don't know your domain:
- Train **image classification** (assign your own categories to whole images)
  or **object detection** (locate your own object types) using YOUR OWN
  labeled images — e.g., your product SKUs, or defect types on an assembly
  line. Signal words: "their own labeled images", "categories the prebuilt
  service does not recognize".

## Speech
- **Speech to text**: audio in → written transcript out. Real-time (live
  captions, dictation) or batch (transcribe thousands of recordings, e.g.
  call-center calls overnight). Signal words: transcribe, transcription,
  meeting notes from audio, searchable text from calls.
- **Text to speech**: text in → natural-sounding spoken audio out, with
  selectable neural voices. Signal words: read aloud, spoken announcements,
  voice output, audio narration.
- **Speech translation**: SPOKEN input translated into other languages as it
  happens — real-time translated subtitles, or translated speech output.
- **Speaker recognition** (know it at a high level): identifying or verifying
  WHO is speaking from voice characteristics.

Direction is everything in this family: speech to text = audio→text; text to
speech = text→audio. The exam swaps them constantly.

## Language
Text analysis capabilities:
- **Sentiment analysis**: positive / negative / neutral with confidence
  scores. Classic: product reviews, support tickets, social media posts.
- **Key phrase extraction**: pulls the main terms and topics out of a
  document.
- **Named entity recognition (NER)**: finds typed entities in text — people,
  places, organizations, dates, quantities.
- **Language detection**: identifies WHICH language a text is written in.
- **Summarization**: condenses EXISTING text into a shorter version — it does
  not invent new content.
- **PII detection**: finds (and can redact or mask) personal information —
  names, phone numbers, emails, ID numbers.
- **Translator**: translates WRITTEN text across many languages (text→text).

Conversational capabilities:
- **Conversational language understanding (CLU)**: from a user utterance,
  returns the INTENT (what the user wants, e.g. BookFlight) plus ENTITIES
  (the parameters, e.g. "Denver", "Friday"). Signal: "identify what the user
  is asking the bot to do."
- **Question answering**: you build a knowledge base from existing content
  (FAQ pages, product docs), and the service matches a user's question to the
  best stored answer. Signal: "answer questions from an FAQ."

## Content Understanding
Extracts STRUCTURED information from UNSTRUCTURED, multimodal content:
documents, forms, invoices, receipts, images, audio, and video.
- Invoice PDF in → named FIELDS out: vendor, date, total — ready to load
  into a database.
- You process content with **analyzers**: prebuilt ones (e.g. invoices,
  receipts) or custom ones where you define a schema of the fields you want
  extracted.
- 2026 NAMING: this capability is called Content Understanding. Older
  service names for form and document processing are retired — if a study
  source uses a different name for "extract fields from documents", the
  current exam answer is Content Understanding.

## Classic scenario → answer pairs (memorize these)
- Transcribe call-center recordings → speech to text (batch).
- Read text from a scanned photo or sign → OCR (vision).
- Pull totals from thousands of invoices into a database → Content
  Understanding.
- Detect whether product reviews are positive → sentiment analysis (language).
- Real-time subtitles in another language → speech translation.
- Identify the intent "book a flight" from a chat message → conversational
  language understanding.
- Describe images for accessibility → vision captioning (plus text to speech
  to speak it).
- Answer customer questions from an FAQ page → question answering.
- Translate written product docs into 20 languages → Translator.
- Find and mask phone numbers in chat logs → PII detection.
- Recognize your company's own products in photos → custom vision, trained
  on your own labeled images.

## Disambiguation traps the exam loves
- OCR vs Content Understanding: OCR just READS the text; Content
  Understanding extracts structured FIELDS with meaning (it knows which
  number is the total). "Into a database" / "specific fields" → Content
  Understanding.
- Summarization vs generative AI: summarization (language) condenses
  EXISTING text; generative AI WRITES NEW text. "Shorten this document" →
  summarization.
- Speech to text vs text to speech: check the direction. Audio→text = speech
  to text; text→audio = text to speech.
- Speech translation vs Translator: SPOKEN input → speech translation;
  WRITTEN text → Translator.
- CLU vs question answering: "what does the user want the bot to DO"
  (intent + entities) → CLU; "match a question to a stored FAQ answer" →
  question answering.
- Object detection vs image classification: classification labels the WHOLE
  image with a category; detection locates EACH object with a bounding box.
- Prebuilt image analysis vs custom vision: your OWN categories or objects
  and your OWN labeled training images → custom vision.
- Key phrase extraction vs NER: key phrases = main topics; NER = specific
  typed entities (person, place, organization, date).
- Language detection vs Translator: detection tells you WHICH language it
  is; Translator converts it into another one.
`
