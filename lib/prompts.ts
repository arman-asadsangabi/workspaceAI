// Centralized prompts. Keep one place to tune wording.
// System prompts demand strict JSON, no prose, no fences.

export const JSON_SYSTEM =
  "You generate study material as strict JSON only. No prose, no markdown fences, no comments. Output must parse with JSON.parse and match the schema you are given exactly.";

export function topicSplitUserPrompt(rawText: string) {
  return `Split the following course material into 4–8 coherent topics. For each topic, return its name and the verbatim slice of source text that covers it.

Return JSON exactly matching:
{ "topics": [ { "name": string, "sourceText": string } ] }

Rules:
- 4 to 8 topics.
- Each "sourceText" must be drawn from the input, not paraphrased.
- "name" must be a short noun phrase (max 8 words).
- Cover the whole document; do not skip large sections.

Course material:
"""
${rawText}
"""`;
}

export function flashcardsUserPrompt(topicName: string, sourceText: string) {
  return `Topic: ${topicName}

Generate 8–15 flashcards covering the topic's key facts and concepts. Output JSON exactly matching:
{ "cards": [ { "id": string, "front": string, "back": string } ] }

Rules:
- IDs are short unique strings like "c1", "c2", ...
- Fronts are questions or prompts, NOT statements. Backs are concise answers.
- Avoid duplicates and trivia. Each card teaches one idea.

Source text:
"""
${sourceText}
"""`;
}

export function quizUserPrompt(topicName: string, sourceText: string) {
  return `Topic: ${topicName}

Generate a 5–8 question multiple-choice quiz. Output JSON exactly matching:
{ "questions": [ { "id": string, "prompt": string, "choices": [string,string,string,string], "correctIndex": number, "explanation": string } ] }

Rules:
- Exactly 4 choices per question.
- "correctIndex" is the 0-based index of the right answer.
- Distractors must be plausible but clearly wrong on close reading.
- "explanation" justifies the answer in 1–2 sentences.
- IDs: "q1", "q2", ...

Source text:
"""
${sourceText}
"""`;
}

export function studyGuideUserPrompt(topicName: string, sourceText: string) {
  return `Topic: ${topicName}

Write a study guide with 3–6 sections. Output JSON exactly matching:
{ "sections": [ { "heading": string, "body": string } ] }

Rules:
- "body" is markdown text (paragraphs, bullets allowed).
- Each section is a coherent sub-topic.
- Total length 400–800 words.

Source text:
"""
${sourceText}
"""`;
}

export function summaryUserPrompt(topicName: string, sourceText: string) {
  return `Topic: ${topicName}

Write a one-paragraph TL;DR plus 4–8 key bullet points. Output JSON exactly matching:
{ "tldr": string, "keyPoints": [string, ...] }

Rules:
- "tldr" is one paragraph, 2–4 sentences.
- "keyPoints" are short, scannable statements (max 20 words each).

Source text:
"""
${sourceText}
"""`;
}

export function insightUserPrompt(courseTitle: string, statsJson: string) {
  return `You are an assistant to a college professor reviewing class-wide study analytics for "${courseTitle}".

Below is a compact JSON summary of class behavior and per-topic performance. Identify ONE notable observation and ONE concrete suggested action. Output JSON exactly matching:
{ "observation": string, "suggestedAction": string }

Rules:
- Observation: one sentence, neutral, evidence-based. Reference specific topics or numbers.
- Action: one sentence, concrete, something the professor can do this week.
- Never speculate beyond what the stats show.

Stats:
${statsJson}`;
}
