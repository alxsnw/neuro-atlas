import { NextRequest, NextResponse } from "next/server";
import type { CultureItem, AnalysisResult } from "@/types";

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

export async function POST(request: NextRequest) {
  try {
    const { items } = await request.json() as { items: CultureItem[] };

    if (!items || items.length < 3) {
      return NextResponse.json(
        { error: "At least 3 items are required" },
        { status: 400 },
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key is not configured" },
        { status: 500 },
      );
    }

    const { default: OpenAI } = await import("openai");
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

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
    if (!content) {
      return NextResponse.json(
        { error: "No response from AI" },
        { status: 500 },
      );
    }

    const analysis = JSON.parse(content) as AnalysisResult;
    return NextResponse.json(analysis);
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: "Analysis failed" },
      { status: 500 },
    );
  }
}
