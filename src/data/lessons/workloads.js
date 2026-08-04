// Scripted fallback lesson: Identifying AI workloads.
// `script` fields are written for the EAR: plain spoken prose, no markdown,
// no URLs, 60–120 words (~30–60 seconds at normal speech rate).

export default {
  topicId: 'workloads',
  chunks: [
    {
      id: 'wl-1',
      title: 'The six workloads',
      script: `The other big skill in domain one is workload identification. The exam describes what a company wants to build and asks which type of AI workload it is. There are six to recognize on sight. Generative AI creates new content. Agentic AI takes actions to accomplish goals. Text analysis understands existing text. Speech converts between spoken and written language. Computer vision interprets images. And information extraction pulls structured data out of documents. Here's the encouraging part: you've already built two of these in your internship, generative and agentic systems, so a lot of this lesson is just putting official exam names on things you have personally shipped.`,
      check: {
        type: 'mcq',
        stem: 'Which workload creates brand-new content like text or images from a prompt?',
        options: ['Text analysis', 'Generative AI', 'Computer vision'],
        correctIndex: 1,
        explanation: 'Creating new content from a prompt is the definition of generative AI.',
      },
    },
    {
      id: 'wl-2',
      title: 'Generative vs agentic',
      script: `Generative AI creates brand-new content from a prompt: text, images, code, audio. A chatbot that drafts an email or answers a question is generative AI. Agentic AI goes further. An agent takes a goal and autonomously carries out multiple steps, calling tools and services along the way, like booking travel or filing a support ticket. You know this distinction in your bones from building multi-agent pipelines: a model that responds is generative, while a system that acts is agentic. That is exactly where the exam draws the line. An assistant that answers questions about your travel policy is generative AI. An assistant that actually books the trip for you is agentic AI.`,
      check: {
        type: 'mcq',
        stem: 'An AI assistant that autonomously books your flights and files the expense report is best described as what?',
        options: ['Generative AI', 'Text analysis', 'Agentic AI'],
        correctIndex: 2,
        explanation: 'Taking multi-step actions with tools toward a goal is agentic AI, not just generating responses.',
      },
    },
    {
      id: 'wl-3',
      title: 'Text analysis',
      script: `Text analysis, also called natural language processing, understands text that already exists. The capabilities to memorize: sentiment analysis, which decides whether text is positive or negative. Key phrase extraction, which pulls out the main topics. Entity recognition, which finds names of people, places, and organizations. Language detection. And summarization, which condenses a long document into a short one. In Azure these live in the language capabilities of Foundry Tools. Now the trap: summarizing an existing document is text analysis, because you are distilling what is already there. Writing a brand-new article from scratch is generative AI. Existing text in, understanding out: that is text analysis.`,
      check: {
        type: 'tf',
        stem: 'True or false: producing a short summary of an existing document is a text analysis workload.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'Summarization distills existing text, so the exam counts it as text analysis, not generative AI.',
      },
    },
    {
      id: 'wl-4',
      title: 'Speech',
      script: `The speech workload converts between spoken and written language, in three flavors. Speech to text, also called transcription, turns audio of someone talking into written words, like transcribing call center recordings. Text to speech, also called synthesis, goes the other way, turning written text into a natural sounding voice, which powers voice assistants and accessibility features. And speech translation converts spoken words in one language into another language in near real time, like live translating a conference presenter. The exam signal is simple: if audio or a voice sits on either end of the task, think speech workload, powered by the speech capabilities in Foundry Tools.`,
      check: {
        type: 'mcq',
        stem: 'Converting a recorded podcast episode into a written transcript is which capability?',
        options: ['Speech to text', 'Text to speech', 'Speech translation'],
        correctIndex: 0,
        explanation: 'Audio in, written words out is speech to text, also called transcription.',
      },
    },
    {
      id: 'wl-5',
      title: 'Computer vision',
      script: `Computer vision interprets images and video, and there are four capabilities to know. Image classification assigns the whole image a category, like healthy leaf or diseased leaf. Object detection goes further and locates each object with a bounding box, like marking every defective item on a conveyor belt. Optical character recognition, or OCR, reads text that appears in an image, like a street sign or a photographed page. And facial detection finds human faces in images. The trap to hold onto: OCR on a photo is computer vision. But if the goal is pulling specific fields out of a document into something structured, that is a different workload, and it is up next.`,
      check: {
        type: 'mcq',
        stem: 'An app reads the words printed on a street sign in a photo. Which workload is that?',
        options: ['Information extraction', 'Text analysis', 'Computer vision'],
        correctIndex: 2,
        explanation: 'Reading text in an image is OCR, which belongs to computer vision.',
      },
    },
    {
      id: 'wl-6',
      title: 'Information extraction and the traps',
      script: `Information extraction pulls structured data out of unstructured documents: invoices, receipts, forms, contracts. Picture a company feeding in thousands of scanned invoices and getting back vendor name, date, and total for each, ready to load into a database. In Azure this workload is handled by Content Understanding, and that is the only name you should use on this exam. So here is the full disambiguation set. Reading words in a photo is computer vision. Turning a document into named database fields is information extraction. Summarizing a document is text analysis. Writing a new document is generative AI. Answering questions is generative, taking actions is agentic. Nail those distinctions and this domain is yours.`,
      check: {
        type: 'mcq',
        stem: 'A company extracts vendor names and totals from scanned invoices into a database. Which workload is this?',
        options: ['Computer vision using OCR', 'Information extraction using Content Understanding', 'Generative AI'],
        correctIndex: 1,
        explanation: 'Producing structured fields from documents is information extraction, handled by Content Understanding.',
      },
    },
  ],
}
