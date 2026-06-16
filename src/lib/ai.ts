import OpenAI from "openai";
import type { CultureItem, AnalysisResult } from "@/types";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are a cultural analysis engine. Given a list of cultural items (films, books, albums, songs) that a person considers formative, analyze them and return a structured JSON response.

Identify:
1. dominant_themes: recurrent themes across the collection (3-5)
2. archetypes: psychological archetypes reflected in the selection (2-3)
3. emotional_tone: four emotional dimensions scored 0-1
4. connections: meaningful links between specific pairs of items (2-4)
5. summary: a concise poetic interpretation (1-3 sentences)

Return valid JSON only, no markdown formatting.`;

function buildPrompt(items: CultureItem[]): string {
  const itemsJson = items.map((item) => ({
    type: item.type,
    title: item.title,
    creator: item.creator,
    year: item.year,
    note: item.note,
    tags: item.tags,
  }));

  return `Analyze these cultural items and return a structured JSON analysis:\n${JSON.stringify(itemsJson, null, 2)}`;
}

export async function analyzeItems(items: CultureItem[]): Promise<AnalysisResult> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildPrompt(items) },
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
    max_tokens: 2000,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("No response from AI");

  const parsed = JSON.parse(content) as AnalysisResult;
  return parsed;
}
