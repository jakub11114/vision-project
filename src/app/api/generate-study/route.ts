import { NextResponse } from "next/server";
import type { Flashcard, QuizQuestion, StudyMode } from "@/types/study";

export const maxDuration = 60;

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

interface GeminiModelInfo {
  name?: string;
  supportedGenerationMethods?: string[];
}

interface GeminiModelsListPayload {
  models?: GeminiModelInfo[];
}

const DEFAULT_GEMINI_MODELS = [
  "gemini-3.8-flash",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
] as const;

const MAX_NOTE_CHARS = 24000;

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

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildPrompt(mode: StudyMode, noteTitle: string, noteContent: string) {
  const trimmedContent =
    noteContent.length > MAX_NOTE_CHARS
      ? `${noteContent.slice(0, MAX_NOTE_CHARS)}\n\n[...dalsza część notatki skrócona automatycznie...]`
      : noteContent;

  const isLongNote = trimmedContent.length > 1800;

  const sourceBlock = noteTitle
    ? `Tytuł notatki: ${noteTitle}\n\nTreść notatki:\n${trimmedContent}`
    : `Treść notatki:\n${trimmedContent}`;

  if (mode === "flashcards") {
    const countRange = isLongNote ? "od 8 do 12" : "od 4 do 8";
    return `Jesteś wykładowcą akademickim pomagającym studentowi w nauce.
Na podstawie poniższej notatki wygeneruj ${countRange} zwięzłych, najważniejszych fiszek do nauki w języku polskim (lub w języku notatki, jeśli nie jest po polsku).
Jeśli notatka zawiera listę pojęć, definicji lub paremii, wybierz najbardziej kluczowe z różnych jej części.
Każda fiszka ma mieć:
- "front": konkretne pytanie, pojęcie, paremię lub termin do zapamiętania,
- "back": jasną, krótką i precyzyjną odpowiedź, tłumaczenie lub definicję.

Zwróć WYŁĄCZNIE poprawny JSON zgodny ze schematem: { "flashcards": [{ "front": "...", "back": "..." }] }.

${sourceBlock}`;
  }

  const quizRange = isLongNote ? "od 6 do 8" : "od 4 do 6";
  return `Jesteś wykładowcą akademickim układającym test sprawdzający wiedzę studenta.
Na podstawie poniższej notatki wygeneruj ${quizRange} pytań jednokrotnego wyboru (ABCD) w języku polskim (lub w języku notatki, jeśli nie jest po polsku), przekrojowo z całej notatki.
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

async function discoverFallbackFlashModels(
  apiKey: string,
  alreadyTried: Set<string>
): Promise<string[]> {
  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models",
      {
        headers: { "x-goog-api-key": apiKey },
      }
    );
    if (!res.ok) return [];

    const payload = (await res.json().catch(() => ({}))) as GeminiModelsListPayload;
    return (payload.models ?? [])
      .filter(
        (m) =>
          m.name &&
          m.supportedGenerationMethods?.includes("generateContent") &&
          /models\/gemini-[\d.]+-flash/i.test(m.name) &&
          !/audio|image|tts|robotics|computer-use|embedding/i.test(m.name)
      )
      .map((m) => m.name!.replace(/^models\//, ""))
      .filter((name) => !alreadyTried.has(name))
      .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
      .slice(0, 4);
  } catch {
    return [];
  }
}

async function requestModel(
  apiKey: string,
  model: string,
  prompt: string,
  responseSchema: object
): Promise<
  | { ok: true; text: string }
  | {
      ok: false;
      error: string;
      status: number;
      isTransient: boolean;
      retryAnotherModel: boolean;
    }
> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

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
        maxOutputTokens: 4096,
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
      isTransient: true,
      retryAnotherModel: true,
    };
  }

  const message =
    data.error?.message ?? `Błąd Gemini API (HTTP ${response.status}).`;

  const isTransient =
    response.status === 503 ||
    response.status === 429 ||
    response.status === 500 ||
    /high demand|overloaded|unavailable|try again|resource exhausted|quota/i.test(
      message
    );

  const isModelUnavailable =
    response.status === 404 ||
    /no longer available|not found|deprecated|not supported/i.test(message);

  return {
    ok: false,
    error: message,
    status: response.status,
    isTransient,
    retryAnotherModel: isModelUnavailable || isTransient,
  };
}

function formatFriendlyError(rawError: string, status: number): string {
  if (
    status === 503 ||
    /high demand|overloaded|unavailable/i.test(rawError)
  ) {
    return "Serwery Gemini są chwilowo mocno obciążone (wypróbowaliśmy też modele zapasowe). Odczekaj kilka sekund i kliknij „Spróbuj ponownie”.";
  }
  if (status === 429 || /quota|resource exhausted|rate/i.test(rawError)) {
    return "Przekroczono chwilowy limit zapytań darmowego planu Gemini API. Odczekaj ok. 30 sekund i spróbuj ponownie.";
  }
  return rawError;
}

async function callGemini(
  apiKey: string,
  mode: StudyMode,
  prompt: string
): Promise<{ text: string } | { error: string; status: number }> {
  const responseSchema =
    mode === "flashcards" ? FLASHCARDS_SCHEMA : QUIZ_SCHEMA;

  const customModel = process.env.GEMINI_MODEL?.trim();
  const initialModels = customModel
    ? [customModel, ...DEFAULT_GEMINI_MODELS]
    : [...DEFAULT_GEMINI_MODELS];

  const tried = new Set<string>();
  let lastError = "Nie udało się połączyć z Gemini API.";
  let lastStatus = 502;
  let canFallback = false;

  for (let i = 0; i < initialModels.length; i++) {
    const model = initialModels[i];
    if (tried.has(model)) continue;
    tried.add(model);

    let result = await requestModel(apiKey, model, prompt, responseSchema);
    if (result.ok) {
      return { text: result.text };
    }

    // Jeśli pierwszy model zgłosił chwilowe 503, spróbuj go szybko jeszcze raz po krótkiej pauzie
    if (i === 0 && result.isTransient) {
      await sleep(750);
      result = await requestModel(apiKey, model, prompt, responseSchema);
      if (result.ok) {
        return { text: result.text };
      }
    }

    lastError = result.error;
    lastStatus = result.status;
    if (!result.retryAnotherModel) {
      return { error: lastError, status: lastStatus };
    }
    canFallback = true;
  }

  // Dynamiczne odkrycie i próba innych dostępnych modeli flash / flash-lite
  if (canFallback) {
    const discoveredModels = await discoverFallbackFlashModels(apiKey, tried);
    for (const model of discoveredModels) {
      tried.add(model);
      const result = await requestModel(apiKey, model, prompt, responseSchema);
      if (result.ok) {
        return { text: result.text };
      }
      lastError = result.error;
      lastStatus = result.status;
      if (!result.retryAnotherModel) {
        break;
      }
    }
  }

  return {
    error: formatFriendlyError(lastError, lastStatus),
    status: lastStatus,
  };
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
