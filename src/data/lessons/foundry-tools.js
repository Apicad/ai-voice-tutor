// Scripted fallback lesson: Foundry Tools (vision, speech, language,
// Content Understanding). `script` fields are written for the EAR: plain
// spoken prose, no markdown, no URLs, 60–120 words (~30–60 seconds).

export default {
  topicId: 'foundry-tools',
  chunks: [
    {
      id: 'ft-1',
      title: 'The big picture',
      script: `Let's set the stage for the biggest matching game on this exam. Foundry Tools are Microsoft Foundry's prebuilt AI services. Instead of collecting data and training a model yourself, you call a ready-made service through an API and get results back in seconds. Think of how you called LLM APIs in your internship rather than training your own model — same idea, but for vision, speech, language, and Content Understanding. Those are the four families you need. The exam gives you a business scenario, like reading text from receipts or transcribing calls, and asks which tool fits. Our whole job in this lesson is making those matches automatic.`,
      check: {
        type: 'mcq',
        stem: 'What are Foundry Tools?',
        options: [
          'Prebuilt AI services you call through APIs',
          'Frameworks for training your own models from scratch',
          'Specialized hardware for running AI workloads',
        ],
        correctIndex: 0,
        explanation: 'They are ready-made services — you call them via an API instead of training anything yourself.',
      },
    },
    {
      id: 'ft-2',
      title: 'Vision',
      script: `First family: vision. The core service is image analysis. Give it a photo and it returns tags like dog or car, a natural language caption describing the whole scene, and object detection, which finds each object and draws a bounding box around its location. Captioning is the classic accessibility answer, describing images aloud for blind users. Vision also includes OCR, optical character recognition, which reads printed or handwritten text out of images, like a scanned sign or a photo of a receipt. And there's face detection, which finds human faces. When the prebuilt models don't know your objects, custom vision lets you train image classification or object detection using your own labeled images, like photos of your company's products.`,
      check: {
        type: 'mcq',
        stem: 'Which vision capability finds each object in an image and returns its location as a bounding box?',
        options: ['Image classification', 'Object detection', 'OCR'],
        correctIndex: 1,
        explanation: 'Detection finds each object and where it is — classification only labels the whole image.',
      },
    },
    {
      id: 'ft-3',
      title: 'Speech',
      script: `Next family: speech, and here the exam loves direction traps, so let's anchor this. Speech to text takes audio in and gives you a written transcript out. That's transcription, real time or in batches, and it's the answer whenever a scenario mentions transcribing calls, meetings, or voicemails. Text to speech goes the opposite way: it takes written text and produces natural sounding spoken audio, using neural voices you can choose from. Speech translation takes spoken input and translates it into other languages as it happens, which is how live translated subtitles work. And speaker recognition identifies who is speaking from their voice. Before you answer any speech question, ask yourself one thing: what goes in, and what comes out?`,
      check: {
        type: 'tf',
        stem: 'True or false: text to speech converts spoken audio into a written transcript.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'That direction is speech to text — text to speech turns written text into spoken audio.',
      },
    },
    {
      id: 'ft-4',
      title: 'Language: text analysis',
      script: `The language family is the biggest, so we'll take it in two passes. Pass one: text analysis. Sentiment analysis reads text and scores it positive, negative, or neutral, perfect for product reviews. Key phrase extraction pulls out the main terms from a document. Named entity recognition finds people, places, organizations, and dates. Language detection tells you what language a text is written in. Summarization condenses a long document that already exists into a short one. PII detection finds and can mask personal information like phone numbers. And the Translator service converts written text between many languages. You validated structured outputs from LLMs in your internship — these services return exactly that kind of clean structured result, one job each.`,
      check: {
        type: 'mcq',
        stem: 'A company wants to find every person and organization mentioned in news articles. Which language capability does that?',
        options: ['Key phrase extraction', 'Sentiment analysis', 'Named entity recognition'],
        correctIndex: 2,
        explanation: 'Named entity recognition finds typed entities like people, places, organizations, and dates.',
      },
    },
    {
      id: 'ft-5',
      title: 'Language: conversations',
      script: `Pass two covers the conversational side of language. Conversational language understanding, or CLU, figures out what a user wants from an utterance. Say someone types book me a flight to Denver on Friday. CLU returns the intent, which is booking a flight, plus the entities, Denver and Friday. Intent plus entities — that's the fingerprint for CLU on the exam. Question answering is different: you build a knowledge base from existing content like FAQ pages, and the service matches a user's question to the best stored answer. So if the scenario says understand what the user is asking the bot to do, that's CLU. If it says answer questions from an FAQ document, that's question answering.`,
      check: {
        type: 'mcq',
        stem: 'A chatbot must work out that the message "cancel my order" is a cancellation request. Which capability?',
        options: ['Conversational language understanding', 'Question answering', 'Text summarization'],
        correctIndex: 0,
        explanation: 'Identifying the intent behind a user utterance is conversational language understanding.',
      },
    },
    {
      id: 'ft-6',
      title: 'Content Understanding and the traps',
      script: `Last family: Content Understanding. It extracts structured information from unstructured, multimodal content — documents, forms, invoices, receipts, images, audio, and video. Feed it an invoice PDF and it returns named fields like vendor, date, and total, ready to load into a database. You process content with an analyzer, either a prebuilt one or one where you define a schema of the fields you want — very close to the schema validation you did on agent outputs. Now lock in the traps. OCR just reads text; Content Understanding knows which words are the total. Summarization shortens existing text; generative AI writes new text. Speech to text turns audio into text; text to speech is the reverse.`,
      check: {
        type: 'mcq',
        stem: 'A company must pull the vendor, date, and total from a million scanned invoices into a database. Which tool?',
        options: ['OCR', 'Text summarization', 'Content Understanding'],
        correctIndex: 2,
        explanation: 'Extracting structured fields with meaning from documents is Content Understanding — OCR would only read the raw text.',
      },
    },
  ],
}
