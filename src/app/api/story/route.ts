import { NextResponse } from "next/server";
import { fallbackStory, normalizeStory, sanitizeStoryRequest, type StoryBook, type StoryRequest } from "@/lib/story";

export const runtime = "nodejs";

const GEMINI_MODEL = process.env.VERTEX_AI_MODEL ?? "gemini-2.5-flash";
const GENERATE_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

export async function POST(request: Request) {
  let body: Partial<StoryRequest> = {};

  try {
    body = (await request.json()) as Partial<StoryRequest>;
  } catch {
    return NextResponse.json({ error: "Please send story details as JSON." }, { status: 400 });
  }

  const storyRequest = sanitizeStoryRequest(body);
  const apiKey = process.env.VERTEX_AI_API_KEY ?? process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      story: fallbackStory(storyRequest),
      source: "local-demo",
      note: "Set VERTEX_AI_API_KEY in .env.local to generate fresh stories with Google Vertex AI / Gemini.",
    });
  }

  try {
    const generated = await generateWithGemini(apiKey, storyRequest);
    return NextResponse.json({ story: generated, source: "vertex-ai" });
  } catch (error) {
    console.error("Story generation failed", error);
    return NextResponse.json(
      {
        story: fallbackStory(storyRequest),
        source: "local-demo",
        note: "Vertex AI generation failed, so a safe local demo story was returned.",
      },
      { status: 200 },
    );
  }
}

async function generateWithGemini(apiKey: string, storyRequest: StoryRequest): Promise<StoryBook> {
  const prompt = `Create a gentle, age-appropriate interactive picture storybook for a child.

Return ONLY valid JSON with this exact shape:
{
  "title": "string",
  "ageRange": "string",
  "readingTime": "string",
  "moral": "string",
  "pages": [
    {
      "text": "1-3 short, warm sentences for a child",
      "choiceA": "short action choice",
      "choiceB": "short action choice",
      "illustrationPrompt": "visual prompt for an illustrated children's book image",
      "scene": "forest|space|ocean|castle|garden|mountain",
      "palette": "sunrise|moonlight|candy|meadow|ocean"
    }
  ]
}

Rules:
- Write exactly 4 pages.
- Keep language simple for age ${storyRequest.age}.
- No scary danger, violence, shame, romance, medical advice, or unsafe behavior.
- The hero is ${storyRequest.heroName}.
- Setting/theme: ${storyRequest.theme}.
- Companion/friend: ${storyRequest.friend}.
- Lesson/moral: ${storyRequest.lesson}.
- Choices should feel interactive and positive, but the story should be complete.
- The illustrationPrompt should describe one bright picture for each page.`;

  const response = await fetch(`${GENERATE_URL}?key=${encodeURIComponent(apiKey)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.85,
        topP: 0.95,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Gemini API ${response.status}: ${text.slice(0, 300)}`);
  }

  const payload = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = payload.candidates?.[0]?.content?.parts?.find((part) => typeof part.text === "string")?.text;

  if (!text) {
    throw new Error("Gemini returned no text content");
  }

  return normalizeStory(JSON.parse(stripCodeFence(text)), storyRequest);
}

function stripCodeFence(text: string) {
  return text
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();
}
