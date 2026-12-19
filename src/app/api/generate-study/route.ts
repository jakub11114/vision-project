import { NextResponse } from "next/server";
import type { Flashcard, QuizQuestion, StudyMode } from "@/types/study";

interface GenerateStudyRequest {
  noteContent?: string;
  noteTitle?: string;
  mode?: StudyMode;
}

interface GeminiResponsePayload {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  error?: {
    message?: string;
  };
}

interface GeminiModelConfig {
  id: string;
  thinkingLevel: "MINIMAL" | "LOW";
}

interface GeminiModelInfo {
  name?: string;
  supportedGenerationMethods?: string[];
}

interface GeminiModelsListPayload {
  models?: GeminiModelInfo[];
}

const DEFAULT_GEMINI_MODELS: GeminiModelConfig[] = [
  { id: "gemini-3.5-flash-lite", thinkingLevel: "MINIMAL" },
  { id: "gemini-3.1-flash-lite", thinkingLevel: "MINIMAL" },
  { id: "gemini-3.8-flash", thinkingLevel: "LOW" },
];

const FLASHCARDS_SCHEMA = {
  type: "OBJECT",
  properties: {
    flashcards: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          front: { type: "STRING" },
          back: { type: "STRING" },
        },
        required: ["front", "back"],
      },
    },
  },
  required: ["flashcards"],
};

const QUIZ_SCHEMA = {
  type: "OBJECT",
  properties: {
    questions: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          question: { type: "STRING" },
          options: {
            type: "ARRAY",
            items: { type: "STRING" },
          },
          correctIndex: { type: "INTEGER" },
          explanation: { type: "STRING" },
        },
        required: ["question", "options", "correctIndex", "explanation"],
      },
    },
  },
  required: ["questions"],
};

function buildPrompt(mode: StudyMode, noteTitle: string, noteContent: string) {
  const sourceBlock = noteTitle
    ? `Tytuł notatki: ${noteTitle}\n\nTreść notatki:\n${noteContent}`
    : `Treść notatki:\n${noteContent}`;

  if (mode === "flashcards") {
    return `Jesteś wykładowcą akademickim pomagającym studentowi w nauce.
Na podstawie poniższej notatki wygeneruj od 4 do 8 zwięzłych, wartościowych fiszek do nauki w języku polskim (lub w języku notatki, jeśli nie jest po polsku).
Każda fiszka ma mieć:
- "front": konkretne pytanie, pojęcie lub termin do zapamiętania,
- "back": jasną, krótką i precyzyjną odpowiedź lub definicję.

Zwróć WYŁĄCZNIE poprawny JSON zgodny ze schematem: { "flashcards": [{ "front": "...", "back": "..." }] }.

${sourceBlock}`;
  }

  return `Jesteś wykładowcą akademickim układającym krótki test sprawdzający wiedzę studenta.
Na podstawie poniższej notatki wygeneruj od 4 do 6 pytań jednokrotnego wyboru (ABCD) w języku polskim (lub w języku notatki, jeśli nie jest po polsku).
Każde pytanie musi mieć:
- "question": treść pytania,
- "options": dokładnie 4 sensowne, zróżnicowane odpowiedzi (bez prefiksów "A.", "B." itd.),
- "correctIndex": indeks poprawnej odpowiedzi od 0 do 3,
- "explanation": krótkie (1-2 zdania) wyjaśnienie, dlaczego ta odpowiedź jest poprawna.

Zwróć WYŁĄCZNIE poprawny JSON zgodny ze schematem: { "questions": [{ "question": "...", "options": ["...", "...", "...", "..."], "correctIndex": 0, "explanation": "..." }] }.

${sourceBlock}`;
}

function stripMarkdownFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function sanitizeFlashcards(parsed: unknown): Flashcard[] {
  const rawList =
    parsed &&
    typeof parsed === "object" &&
    "flashcards" in parsed &&
    Array.isArray((parsed as { flashcards: unknown }).flashcards)
      ? (parsed as { flashcards: unknown[] }).flashcards
      : Array.isArray(parsed)
        ? parsed
        : [];

  return rawList
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const front = String((item as { front?: unknown }).front ?? "").trim();
      const back = String((item as { back?: unknown }).back ?? "").trim();
      if (!front || !back) return null;
      return { front, back };
    })
    .filter((item): item is Flashcard => item !== null);
}

function sanitizeQuiz(parsed: unknown): QuizQuestion[] {
  const rawList =
    parsed &&
    typeof parsed === "object" &&
    "questions" in parsed &&
    Array.isArray((parsed as { questions: unknown }).questions)
      ? (parsed as { questions: unknown[] }).questions
      : Array.isArray(parsed)
        ? parsed
        : [];

  return rawList
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const record = item as {
        question?: unknown;
        options?: unknown;
        correctIndex?: unknown;
        explanation?: unknown;
      };
      const question = String(record.question ?? "").trim();
      const rawOptions = Array.isArray(record.options)
        ? record.options.map((opt) => String(opt ?? "").trim()).filter(Boolean)
        : [];
      const correctIndex = Number(record.correctIndex);
      const explanation = String(record.explanation ?? "").trim();

      if (
        !question ||
        rawOptions.length !== 4 ||
        !Number.isInteger(correctIndex) ||
        correctIndex < 0 ||
        correctIndex > 3
      ) {
        return null;
      }

      return {
        question,
        options: [
          rawOptions[0],
          rawOptions[1],
          rawOptions[2],
          rawOptions[3],
        ] as [string, string, string, string],
        correctIndex,
        explanation:
          explanation || "Poprawna odpowiedź wynika bezpośrednio z treści notatki.",
      };
    })
    .filter((item): item is QuizQuestion => item !== null);
}

async function discoverFallbackFlashModel(
  apiKey: string,
  alreadyTried: Set<string>
): Promise<string | null> {
  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models",
      {
        headers: { "x-goog-api-key": apiKey },
      }
    );
    if (!res.ok) return null;

    const payload = (await res.json().catch(() => ({}))) as GeminiModelsListPayload;
    const candidates = (payload.models ?? [])
      .filter(
        (m) =>
          m.name &&
          m.supportedGenerationMethods?.includes("generateContent") &&
          /models\/gemini-[\d.]+-flash/i.test(m.name) &&
          !/audio|image|tts|robotics|computer-use|embedding|gemini-1\.|gemini-2\.0/i.test(
            m.name
          )
      )
      .map((m) => m.name!.replace(/^models\//, ""))
      .filter((name) => !alreadyTried.has(name))
      .sort((a, b) => {
        // Preferuj szybkie warianty flash-lite
        const aLite = a.includes("lite") ? 1 : 0;
        const bLite = b.includes("lite") ? 1 : 0;
        if (aLite !== bLite) return bLite - aLite;
        return b.localeCompare(a, undefined, { numeric: true });
      });

    return candidates[0] ?? null;
  } catch {
    return null;
  }
}

async function requestModel(
  apiKey: string,
  model: GeminiModelConfig,
  prompt: string,
  responseSchema: object
): Promise<
  | { ok: true; text: string }
  | { ok: false; error: string; status: number; retryAnotherModel: boolean }
> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model.id}:generateContent`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        thinkingConfig: {
          thinkingLevel: model.thinkingLevel,
        },
        responseMimeType: "application/json",
        responseSchema,
      },
    }),
  });

  const data = (await response.json().catch(() => ({}))) as GeminiResponsePayload;

  if (response.ok) {
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (text) {
      return { ok: true, text };
    }
    return {
      ok: false,
      error: "Gemini API zwróciło pustą odpowiedź.",
      status: 502,
      retryAnotherModel: true,
    };
  }

  const message =
    data.error?.message ?? `Błąd Gemini API (HTTP ${response.status}).`;
  const retryAnotherModel =
    response.status === 404 ||
    response.status === 503 ||
    response.status === 429 ||
    /no longer available|not found|deprecated|not supported|high demand|overloaded|unavailable/i.test(
      message
    );

  return {
    ok: false,
    error: message,
    status: response.status,
    retryAnotherModel,
  };
}

async function callGemini(
  apiKey: string,
  mode: StudyMode,
  prompt: string
): Promise<{ text: string } | { error: string; status: number }> {
  const responseSchema =
    mode === "flashcards" ? FLASHCARDS_SCHEMA : QUIZ_SCHEMA;

  const customModel = process.env.GEMINI_MODEL?.trim();
  const initialModels: GeminiModelConfig[] = customModel
    ? [{ id: customModel, thinkingLevel: "LOW" }, ...DEFAULT_GEMINI_MODELS]
    : [...DEFAULT_GEMINI_MODELS];

  const tried = new Set<string>();
  let lastError = "Nie udało się połączyć z Gemini API.";
  let lastStatus = 502;
  let shouldDiscover = false;

  for (const model of initialModels) {
    if (tried.has(model.id)) continue;
    tried.add(model.id);

    const result = await requestModel(apiKey, model, prompt, responseSchema);
    if (result.ok) {
      return { text: result.text };
    }

    lastError = result.error;
    lastStatus = result.status;
    if (!result.retryAnotherModel) {
      return { error: lastError, status: lastStatus };
    }
    shouldDiscover = true;
  }

  if (shouldDiscover) {
    const discovered = await discoverFallbackFlashModel(apiKey, tried);
    if (discovered) {
      const result = await requestModel(
        apiKey,
        { id: discovered, thinkingLevel: "LOW" },
        prompt,
        responseSchema
      );
      if (result.ok) {
        return { text: result.text };
      }
      lastError = result.error;
      lastStatus = result.status;
    }
  }

  return { error: lastError, status: lastStatus };
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Brak klucza GEMINI_API_KEY po stronie serwera. Dodaj go do .env.local (lokalnie) oraz w Vercel → Settings → Environment Variables.",
      },
      { status: 500 }
    );
  }

  let body: GenerateStudyRequest;
  try {
    body = (await request.json()) as GenerateStudyRequest;
  } catch {
    return NextResponse.json(
      { error: "Nieprawidłowy format żądania JSON." },
      { status: 400 }
    );
  }

  const mode = body.mode;
  const noteTitle = String(body.noteTitle ?? "").trim();
  const noteContent = String(body.noteContent ?? "").trim();

  if (mode !== "flashcards" && mode !== "quiz") {
    return NextResponse.json(
      { error: 'Parametr mode musi mieć wartość "flashcards" lub "quiz".' },
      { status: 400 }
    );
  }

  const combinedText = `${noteTitle} ${noteContent}`.trim();
  if (combinedText.length < 15) {
    return NextResponse.json(
      {
        error:
          "Notatka jest zbyt krótka, żeby wygenerować wartościowe pytania. Dopisz kilka zdań treści i spróbuj ponownie.",
      },
      { status: 400 }
    );
  }

  const prompt = buildPrompt(mode, noteTitle, noteContent);
  const geminiResult = await callGemini(apiKey, mode, prompt);

  if ("error" in geminiResult) {
    return NextResponse.json(
      { error: geminiResult.error },
      { status: geminiResult.status }
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripMarkdownFences(geminiResult.text));
  } catch {
    return NextResponse.json(
      {
        error:
          "Nie udało się sparsować odpowiedzi JSON z Gemini API. Spróbuj ponownie.",
      },
      { status: 502 }
    );
  }

  if (mode === "flashcards") {
    const flashcards = sanitizeFlashcards(parsed);
    if (flashcards.length === 0) {
      return NextResponse.json(
        { error: "Gemini nie wygenerowało poprawnych fiszek. Spróbuj ponownie." },
        { status: 502 }
      );
    }
    return NextResponse.json({ mode, flashcards });
  }

  const questions = sanitizeQuiz(parsed);
  if (questions.length === 0) {
    return NextResponse.json(
      {
        error:
          "Gemini nie wygenerowało poprawnych pytań quizowych. Spróbuj ponownie.",
      },
      { status: 502 }
    );
  }
  return NextResponse.json({ mode, questions });
}
